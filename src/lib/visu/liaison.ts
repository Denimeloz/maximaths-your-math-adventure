// MaxiVisu : la liaison entre l'ordinateur du professeur et le téléphone.
// Le canal temps réel de Supabase sert seulement à « présenter » les deux appareils (messages de connexion, rien de
// sauvegardé) ; ensuite les photos et la vidéo passent directement de l'un à l'autre (WebRTC), sans serveur.
import type { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { assembler, decouper } from "./outils";

const ICE: RTCConfiguration = { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] };

type Qui = "prof" | "tel";
interface Signal {
  de: Qui;
  type: "hello" | "offer" | "answer" | "ice";
  data?: unknown;
}

export type EtatLiaison = "attente" | "connexion" | "connecte" | "perdu";

class Canal {
  private canal: RealtimeChannel;
  constructor(code: string, private moi: Qui, surSignal: (s: Signal) => void) {
    this.canal = supabase.channel(`visu:${code}`, { config: { broadcast: { self: false } } });
    this.canal.on("broadcast", { event: "sig" }, ({ payload }) => {
      const s = payload as Signal;
      if (s && s.de !== this.moi) surSignal(s);
    });
  }
  ouvrir(): Promise<void> {
    return new Promise((ok, ko) => {
      this.canal.subscribe((statut) => {
        if (statut === "SUBSCRIBED") ok();
        else if (statut === "CHANNEL_ERROR" || statut === "TIMED_OUT") ko(new Error("Connexion impossible : vérifie ta connexion Internet."));
      });
    });
  }
  envoyer(type: Signal["type"], data?: unknown) {
    void this.canal.send({ type: "broadcast", event: "sig", payload: { de: this.moi, type, data } satisfies Signal });
  }
  fermer() {
    void supabase.removeChannel(this.canal);
  }
}

/** Une commande envoyée au téléphone. */
export interface Commande {
  torche?: boolean;
}

// ---------------------------------------------------------------- côté professeur

export interface RappelsProf {
  onEtat: (e: EtatLiaison) => void;
  onPhoto: (jpeg: Blob) => void;
  /** Le direct du téléphone (null quand il est coupé). */
  onFlux: (flux: MediaStream | null) => void;
  /** Le téléphone dit s'il a une torche. */
  onTorche: (disponible: boolean) => void;
  /** Le téléphone zoome ou se déplace sur l'image (zoom numérique : zoom, et centre x, y en fraction de l'image). */
  onVue: (vue: { zoom: number; x: number; y: number }) => void;
}

export class Professeur {
  private canal: Canal;
  private pc: RTCPeerConnection | null = null;
  private donnees: RTCDataChannel | null = null;
  private candidats: RTCIceCandidateInit[] = [];
  private reception: { morceaux: Uint8Array[] } | null = null;

  constructor(code: string, private rappels: RappelsProf) {
    this.canal = new Canal(code, "prof", (s) => void this.recevoir(s));
  }

  async demarrer() {
    await this.canal.ouvrir();
    this.rappels.onEtat("attente");
  }

  private async recevoir(s: Signal) {
    if (s.type === "hello") {
      // un seul téléphone à la fois : un second « hello » n'écrase pas une liaison qui marche
      if (this.pc && this.pc.connectionState !== "failed" && this.pc.connectionState !== "closed" && this.pc.connectionState !== "disconnected") return;
      await this.proposer();
    } else if (s.type === "answer" && this.pc) {
      await this.pc.setRemoteDescription(s.data as RTCSessionDescriptionInit);
      for (const c of this.candidats.splice(0)) await this.pc.addIceCandidate(c);
    } else if (s.type === "ice" && this.pc) {
      if (this.pc.remoteDescription) await this.pc.addIceCandidate(s.data as RTCIceCandidateInit);
      else this.candidats.push(s.data as RTCIceCandidateInit);
    }
  }

  private async proposer() {
    this.oublier(false);
    this.rappels.onEtat("connexion");
    const pc = new RTCPeerConnection(ICE);
    this.pc = pc;
    pc.addTransceiver("video", { direction: "recvonly" });
    const donnees = pc.createDataChannel("visu");
    donnees.binaryType = "arraybuffer";
    donnees.onmessage = (e) => this.surMessage(e.data);
    this.donnees = donnees;
    pc.onicecandidate = (e) => e.candidate && this.canal.envoyer("ice", e.candidate.toJSON());
    pc.ontrack = (e) => {
      const flux = e.streams[0] ?? new MediaStream([e.track]);
      e.track.onmute = () => this.rappels.onFlux(null);
      e.track.onunmute = () => this.rappels.onFlux(flux);
      if (!e.track.muted) this.rappels.onFlux(flux);
    };
    pc.onconnectionstatechange = () => {
      if (pc !== this.pc) return;
      if (pc.connectionState === "connected") this.rappels.onEtat("connecte");
      else if (pc.connectionState === "failed" || pc.connectionState === "disconnected") this.rappels.onEtat("perdu");
    };
    await pc.setLocalDescription(await pc.createOffer());
    this.canal.envoyer("offer", pc.localDescription?.toJSON());
  }

  private surMessage(m: unknown) {
    if (typeof m === "string") {
      const o = JSON.parse(m) as { t: string; torche?: boolean; zoom?: number; x?: number; y?: number };
      if (o.t === "vue" && typeof o.zoom === "number") this.rappels.onVue({ zoom: o.zoom, x: Number(o.x) || 0, y: Number(o.y) || 0 });
      else if (o.t === "photo") this.reception = { morceaux: [] };
      else if (o.t === "fin" && this.reception) {
        const octets = assembler(this.reception.morceaux);
        this.reception = null;
        this.rappels.onPhoto(new Blob([octets as BlobPart], { type: "image/jpeg" }));
      } else if (o.t === "torche") this.rappels.onTorche(!!o.torche);
    } else if (m instanceof ArrayBuffer && this.reception) {
      this.reception.morceaux.push(new Uint8Array(m));
    }
  }

  commande(c: Commande) {
    if (this.donnees?.readyState === "open") this.donnees.send(JSON.stringify({ t: "commande", ...c }));
  }

  /** Libère le téléphone actuel pour en accepter un autre. */
  oublier(prevenir = true) {
    this.donnees?.close();
    this.pc?.close();
    this.pc = null;
    this.donnees = null;
    this.candidats = [];
    this.reception = null;
    this.rappels.onFlux(null);
    if (prevenir) this.rappels.onEtat("attente");
  }

  arreter() {
    this.oublier(false);
    this.canal.fermer();
  }
}

// ---------------------------------------------------------------- côté téléphone

export interface RappelsTel {
  onEtat: (e: EtatLiaison) => void;
  /** Le professeur demande la torche. */
  onTorche: (allumee: boolean) => void;
}

export class Telephone {
  private canal: Canal;
  private pc: RTCPeerConnection | null = null;
  private donnees: RTCDataChannel | null = null;
  private candidats: RTCIceCandidateInit[] = [];
  private piste: MediaStreamTrack | null = null;
  private emetteur: RTCRtpSender | null = null;
  private direct = false;

  constructor(code: string, private rappels: RappelsTel) {
    this.canal = new Canal(code, "tel", (s) => void this.recevoir(s));
  }

  /** `flux` : la caméra, déjà ouverte ; elle n'est envoyée en direct que sur demande. */
  async demarrer(flux: MediaStream) {
    this.piste = flux.getVideoTracks()[0] ?? null;
    await this.canal.ouvrir();
    this.rappels.onEtat("connexion");
    this.canal.envoyer("hello");
  }

  private async recevoir(s: Signal) {
    if (s.type === "offer") {
      this.pc?.close();
      const pc = new RTCPeerConnection(ICE);
      this.pc = pc;
      this.candidats = [];
      pc.onicecandidate = (e) => e.candidate && this.canal.envoyer("ice", e.candidate.toJSON());
      pc.ondatachannel = (e) => {
        this.donnees = e.channel;
        e.channel.onmessage = (m) => {
          try {
            const o = JSON.parse(String(m.data)) as { t: string; torche?: boolean };
            if (o.t === "commande" && o.torche !== undefined) this.rappels.onTorche(o.torche);
          } catch {
            // message illisible : ignoré
          }
        };
        e.channel.onopen = () => {
          const torche = !!(this.piste?.getCapabilities?.() as { torch?: boolean } | undefined)?.torch;
          e.channel.send(JSON.stringify({ t: "torche", torche }));
        };
      };
      pc.onconnectionstatechange = () => {
        if (pc !== this.pc) return;
        if (pc.connectionState === "connected") this.rappels.onEtat("connecte");
        else if (pc.connectionState === "failed" || pc.connectionState === "disconnected") this.rappels.onEtat("perdu");
      };
      await pc.setRemoteDescription(s.data as RTCSessionDescriptionInit);
      for (const c of this.candidats.splice(0)) await pc.addIceCandidate(c);
      const video = pc.getTransceivers().find((t) => t.receiver.track.kind === "video");
      if (video) {
        video.direction = "sendonly";
        this.emetteur = video.sender;
        await video.sender.replaceTrack(this.direct ? this.piste : null);
      }
      await pc.setLocalDescription(await pc.createAnswer());
      this.canal.envoyer("answer", pc.localDescription?.toJSON());
    } else if (s.type === "ice" && this.pc) {
      if (this.pc.remoteDescription) await this.pc.addIceCandidate(s.data as RTCIceCandidateInit);
      else this.candidats.push(s.data as RTCIceCandidateInit);
    }
  }

  /** Montre (ou cache) la caméra en continu à l'ordinateur. */
  async passerEnDirect(actif: boolean) {
    this.direct = actif;
    await this.emetteur?.replaceTrack(actif ? this.piste : null);
    if (actif) await this.ameliorerQualite();
  }

  /** Pour lire une copie au tableau : on garde la netteté plutôt que la fluidité, avec un débit plus généreux. */
  private async ameliorerQualite() {
    const e = this.emetteur;
    if (!e) return;
    try {
      const p = e.getParameters();
      if (!p.encodings?.length) p.encodings = [{}];
      p.encodings[0].maxBitrate = 5_000_000;
      (p as RTCRtpSendParameters & { degradationPreference?: string }).degradationPreference = "maintain-resolution";
      await e.setParameters(p);
    } catch {
      // le navigateur refuse : la qualité par défaut reste
    }
  }

  /** Dit à l'ordinateur où le téléphone regarde (zoom numérique), pour que l'image y suive. */
  envoyerVue(vue: { zoom: number; x: number; y: number }) {
    if (this.donnees?.readyState === "open") this.donnees.send(JSON.stringify({ t: "vue", ...vue }));
  }

  get connecte() {
    return this.donnees?.readyState === "open";
  }

  async envoyerPhoto(jpeg: Blob) {
    const d = this.donnees;
    if (!d || d.readyState !== "open") throw new Error("Pas connecté à l'ordinateur.");
    const octets = new Uint8Array(await jpeg.arrayBuffer());
    d.bufferedAmountLowThreshold = 256_000;
    d.send(JSON.stringify({ t: "photo", taille: octets.length }));
    for (const m of decouper(octets)) {
      if (d.bufferedAmount > 1_000_000) await new Promise<void>((ok) => { d.onbufferedamountlow = () => { d.onbufferedamountlow = null; ok(); }; });
      d.send(m as unknown as ArrayBuffer);
    }
    d.send(JSON.stringify({ t: "fin" }));
  }

  arreter() {
    this.donnees?.close();
    this.pc?.close();
    this.canal.fermer();
  }
}
