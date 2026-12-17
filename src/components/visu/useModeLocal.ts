// MaxiVisu : quand l'admin ouvre la page sur son téléphone, la caméra de ce téléphone suffit, sans QR code ni second appareil.
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";

const estUnTelephone = () =>
  typeof window !== "undefined" && !!window.matchMedia?.("(pointer: coarse)").matches && !!navigator.mediaDevices?.getUserMedia;

export function useModeLocal() {
  const { isAdmin, isLoading } = useAuth();
  const [telephone] = useState(estUnTelephone);
  const [parQr, setParQr] = useState(false);
  const peutChoisir = isAdmin && telephone;
  return {
    /** Faux tant que la connexion n'est pas connue : on n'ouvre ni la caméra ni le QR code à tort. */
    pret: !isLoading,
    local: peutChoisir && !parQr,
    peutChoisir,
    basculer: () => setParQr((q) => !q),
    parQr,
  };
}
