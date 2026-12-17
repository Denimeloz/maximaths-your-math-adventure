// MaxiVisu : le bandeau qui permet à l'admin de changer d'appareil photo (ce téléphone ou un autre, par QR code).
import { QrCode, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";

const ChoixAppareil = ({ parQr, onBasculer }: { parQr: boolean; onBasculer: () => void }) => (
  <div className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-border bg-card p-2 text-sm">
    <Smartphone className="h-4 w-4 text-primary" aria-hidden="true" />
    <span className="min-w-0 flex-1">{parQr ? "Un autre téléphone sert de caméra (QR code)." : "La caméra de ce téléphone est utilisée directement."}</span>
    <Button type="button" variant="outline" size="sm" className="gap-1.5" onClick={onBasculer}>
      {parQr ? <Smartphone className="h-4 w-4" aria-hidden="true" /> : <QrCode className="h-4 w-4" aria-hidden="true" />}
      {parQr ? "Utiliser ce téléphone" : "Utiliser un autre téléphone"}
    </Button>
  </div>
);

export default ChoixAppareil;
