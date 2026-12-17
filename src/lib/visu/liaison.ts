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
  /** Le zoom de l'objectif (matériel : l'image reste nette). */
  zoom?: number;
  /** La compensation d'exposition : positive pour éclaircir. */
  exposition?: number;
  /** Refaire la mise au point, au point touché (fractions de l'image) ou au centre. */
  focus?: { x: number; y: number };
  /** Prendre et envoyer une photo (le professeur déclenche à distance, sans toucher le téléphone). */
  photo?: boolean;
  /** Avec `photo` : l'image entière du direct, pour y reporter exactement ce qui a été dessiné dessus. */
  plein?: boolean;
}

/** Ce que l'objectif du téléphone sait faire (rien de tout cela n'existe sur tous les téléphones). */
export interface Capacites {
  torche: boolean;
  zoom?: { min: number; max: number; valeur: number };
  exposition?: { min: number; max: number; pas: number; valeur: number };
  focus: boolean;
}

export function capacitesDe(piste: MediaStreamTrack | null): Capacites {
  const cap = (piste?.getCapabilities?.() ?? {}) as MediaTrackCapabilities & {
    torch?: boolean;
    zoom?: { min: number; max: number };
    exposureCompensation?: { min: number; max: number; step: number };
    focusMode?: string[];
  };
  const reglages = (piste?.getSettings?.() ?? {}) as MediaTrackSettings & { zoom?: number; exposureCompensation?: number };
  const zoom = cap.zoom && cap.zoom.max > cap.zoom.min ? { min: cap.zoom.min, max: cap.zoom.max, valeur: reglages.zoom ?? cap.zoom.min } : undefined;
  const ec = cap.exposureCompensation;
  const exposition = ec && ec.max > ec.min ? { min: ec.min, max: ec.max, pas: ec.step || 0.1, valeur: reglages.exposureCompensation ?? 0 } : undefined;
  return { torche: !!cap.torch, zoom, exposition, focus: !!cap.focusMode?.includes("single-shot") };
}

/** Applique une commande à l'objectif ; ce qui n'est pas permis par le navigateur est ignoré sans bruit. */
export async function appliquerCommande(piste: MediaStreamTrack | null, c: Commande): Promise<void> {
  if (!piste) return;
  const avance: Record<string, unknown>[] = [];
  if (c.torche !== undefined) avance.push({ torch: c.torche });
  if (c.zoom !== undefined) avance.push({ zoom: c.zoom });
  if (c.exposition !== undefined) avance.push({ exposureCompensation: c.exposition });
  if (avance.length) await piste.applyConstraints({ advanced: avance as MediaTrackConstraintSet[] }).catch(() => undefined);
  if (c.focus) {
    // la mise au point se refait en demandant « une fois », puis on rend la main à la mise au point continue
    await piste.applyConstraints({ advanced: [{ focusMode: "single-shot", pointsOfInterest: [{ x: c.focus.x, y: c.focus.y }] } as unknown as MediaTrackConstraintSet] }).catch(() => undefined);
    window.setTimeout(() => void piste.applyConstraints({ advanced: [{ focusMode: "continuous" } as unknown as MediaTrackConstraintSet] }).catch(() => undefined), 1500);
  }
}

// ---------------------------------------------------------------- côté professeur

export interface RappelsProf {
  onEtat: (e: EtatLiaison) => void;
  onPhoto: (jpeg: Blob) => void;
  /** Le direct du téléphone (null quand il est coupé). */
  onFlux: (flux: MediaStream | null) => void;
  /** Le téléphone dit ce que son objectif sait faire (torche, zoom, exposition, mise au point). */
  onCapacites: (c: Capacites) => void;
  /** Le téléphone zoome ou se déplace sur l'image (zoom numérique : zoom, et centre x, y en fraction de l'image ; `materiel` : le zoom de l'objectif, s'il l'a changé). */
  onVue: (vue: { zoom: number; x: number; y: number; materiel?: number }) => void;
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
      const o = JSON.parse(m) as { t: string; zoom?: number; x?: number; y?: number; materiel?: number; capacites?: Capacites };
      if (o.t === "vue" && typeof o.zoom === "number") this.rappels.onVue({ zoom: o.zoom, x: Number(o.x) || 0, y: Number(o.y) || 0, materiel: typeof o.materiel === "number" ? o.materiel : undefined });
      else if (o.t === "photo") this.reception = { morceaux: [] };
      else if (o.t === "fin" && this.reception) {
        const octets = assembler(this.reception.morceaux);
        this.reception = null;
        this.rappels.onPhoto(new Blob([octets as BlobPart], { type: "image/jpeg" }));
      } else if (o.t === "capacites" && o.capacites) this.rappels.onCapacites(o.capacites);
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
  /** Le professeur commande l'objectif (torche, zoom, exposition, mise au point). */
  onCommande: (c: Commande) => void;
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
            const o = JSON.parse(String(m.data)) as { t: string } & Commande;
            if (o.t === "commande") this.rappels.onCommande(o);
          } catch {
            // message illisible : ignoré
          }
        };
        e.channel.onopen = () => {
          e.channel.send(JSON.stringify({ t: "capacites", capacites: capacitesDe(this.piste) }));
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
  envoyerVue(vue: { zoom: number; x: number; y: number; materiel?: number }) {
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
