import { PushNotifications } from '@capacitor/push-notifications';
import { supabase } from '@/integrations/supabase/client';
import type { PushState } from '@/lib/push';

// Notifications de l'application iPhone (APNs). Chargé seulement dans l'application (import dynamique dans push.ts).
// Le jeton de l'appareil est enregistré dans Supabase (table push_appareils_natifs) ; la fonction
// send-push-notifications l'utilise en plus des abonnements web.

const CLE_JETON = 'maximaths-jeton-notifications';

// Le jeton d'un iPhone : demandé à iOS, qui le donne par un événement
const demanderJeton = () =>
  new Promise<string>((resolve, reject) => {
    const ecoutes: Promise<{ remove: () => Promise<void> }>[] = [];
    const finir = () => ecoutes.forEach((e) => void e.then((h) => h.remove()));
    ecoutes.push(PushNotifications.addListener('registration', ({ value }) => { finir(); resolve(value); }));
    ecoutes.push(PushNotifications.addListener('registrationError', ({ error }) => { finir(); reject(new Error(error)); }));
    void PushNotifications.register();
  });

const enregistrer = async (jeton: string, level?: string | null) => {
  const { error } = await supabase.rpc('enregistrer_appareil_natif' as never, {
    p_jeton: jeton, p_plateforme: 'ios', p_level: level ?? null,
  } as never);
  if (error) throw error;
  localStorage.setItem(CLE_JETON, jeton);
};

export const etatNatif = async (): Promise<PushState> => {
  const { receive } = await PushNotifications.checkPermissions();
  if (receive === 'denied') return 'denied';
  if (receive !== 'granted') return 'off';
  return localStorage.getItem(CLE_JETON) ? 'on' : 'off';
};

export const activerNatif = async (level?: string | null): Promise<PushState> => {
  let { receive } = await PushNotifications.checkPermissions();
  if (receive !== 'granted' && receive !== 'denied') ({ receive } = await PushNotifications.requestPermissions());
  if (receive === 'denied') return 'denied';
  if (receive !== 'granted') return 'off';
  await enregistrer(await demanderJeton(), level);
  return 'on';
};

export const couperNatif = async (): Promise<PushState> => {
  const jeton = localStorage.getItem(CLE_JETON);
  if (jeton) await supabase.rpc('supprimer_appareil_natif' as never, { p_jeton: jeton } as never);
  localStorage.removeItem(CLE_JETON);
  await PushNotifications.unregister();
  return 'off';
};

// Au lancement : un toucher sur une notification ouvre sa page (« Quoi de neuf ») ;
// un appareil déjà abonné renouvelle son jeton, qu'iOS peut changer.
export const initNotificationsNatives = () => {
  void PushNotifications.addListener('pushNotificationActionPerformed', ({ notification }) => {
    const adresse = (notification.data as { url?: unknown } | undefined)?.url;
    if (typeof adresse !== 'string' || !adresse.startsWith('/')) return;
    window.history.pushState({}, '', adresse);
    window.dispatchEvent(new PopStateEvent('popstate'));
  });
  void (async () => {
    if (!localStorage.getItem(CLE_JETON)) return;
    const { receive } = await PushNotifications.checkPermissions();
    if (receive !== 'granted') return;
    const jeton = await demanderJeton();
    if (jeton !== localStorage.getItem(CLE_JETON)) await enregistrer(jeton);
  })().catch(() => undefined);
};
