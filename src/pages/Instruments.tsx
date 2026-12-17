// Les instruments de géométrie virtuels : règle, équerre, rapporteur et compas, pour s'entraîner aux tracés
// à l'écran, ou pour montrer une construction à toute la classe (plein écran, vidéoprojecteur).
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageTheme from "@/components/PageTheme";
import Planche from "@/components/instruments/Planche";

const Instruments = () => (
  <PageTheme>
    <Header />
    <main className="container mx-auto max-w-6xl px-4 pb-14 pt-24">
      <h1 className="mb-1 font-display text-3xl font-semibold">Les instruments de géométrie</h1>
      <p className="mb-5 text-muted-foreground">
        Une règle, une équerre, un rapporteur et un compas à manipuler du bout du doigt ou à la souris. Trace des droites parallèles et perpendiculaires, mesure un angle, construis un triangle : le crayon suit le bord des instruments.
      </p>
      <Planche />
    </main>
    <Footer />
  </PageTheme>
);

export default Instruments;
