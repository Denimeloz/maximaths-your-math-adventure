import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { registerServiceWorker } from "./lib/push";
import { listenForInstallPrompt } from "./lib/install";
import { initNatif } from "./lib/natif";

// Après une mise en ligne, un onglet resté ouvert peut réclamer un fichier qui n'existe plus : au lieu d'une page
// blanche, on recharge une seule fois (le drapeau évite toute boucle si le problème venait d'ailleurs).
window.addEventListener("vite:preloadError", () => {
  try {
    if (sessionStorage.getItem("maximaths-rechargement-fichier") === "1") return;
    sessionStorage.setItem("maximaths-rechargement-fichier", "1");
  } catch {
    return;
  }
  window.location.reload();
});

initNatif();
listenForInstallPrompt();
createRoot(document.getElementById("root")!).render(<App />);

registerServiceWorker();
