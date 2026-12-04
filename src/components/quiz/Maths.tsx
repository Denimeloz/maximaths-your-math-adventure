import katex from "katex";
import "katex/dist/katex.min.css";

function formule(latex: string) {
  // virgule décimale à la française : sans espace après
  const html = katex.renderToString(latex.replace(/(\d),(\d)/g, "$1{,}$2"), { throwOnError: false });
  return { __html: html };
}

/** Un texte dont les passages entre $...$ sont des formules. */
const Maths = ({ texte, className }: { texte: string; className?: string }) => (
  <span className={className}>
    {texte.split(/\$([^$]+)\$/).map((morceau, i) =>
      i % 2 ? <span key={i} dangerouslySetInnerHTML={formule(morceau)} /> : <span key={i}>{morceau}</span>,
    )}
  </span>
);

export default Maths;
