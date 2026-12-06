// node --test tests/themes.test.ts
// Les thèmes de couleur doivent rester lisibles : contrastes WCAG AA vérifiés pour chaque thème.
import { test } from "node:test";
import assert from "node:assert/strict";
import { THEMES, THEME_ALEATOIRE, themeDeDepart, tirerTheme, trouverTheme } from "../src/lib/themes.ts";

const BLANC = "0 0% 100%";
const ENCRE = "218 75% 18%"; // --foreground
const TEXTE_DISCRET = "218 20% 40%"; // --muted-foreground

function rgb(hsl: string): [number, number, number] {
  const [h, s, l] = hsl.replace(/%/g, "").split(/\s+/).map(Number);
  const S = s / 100;
  const L = l / 100;
  const a = S * Math.min(L, 1 - L);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return L - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [f(0), f(8), f(4)];
}
const luminance = (hsl: string) => {
  const [r, g, b] = rgb(hsl).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contraste = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

// les valeurs du thème d'origine, pour les variables qu'un thème ne change pas
const ORIGINE: Record<string, string> = {
  "--primary": "218 81% 23%",
  "--secondary": "44 100% 48%",
  "--secondary-foreground": "218 81% 18%",
  "--accent-ink": "36 100% 30%",
  "--rainbow-purple": "218 70% 35%",
  "--rainbow-blue": "218 81% 23%",
  "--rainbow-pink": "218 81% 23%",
  "--rainbow-green": "218 50% 40%",
  "--muted": "210 25% 94%",
  "--theme-from": "210 30% 98%",
  "--theme-to": "210 25% 95%",
};
const v = (t: { vars: Record<string, string> }, nom: string) => t.vars[nom] ?? ORIGINE[nom];

test("chaque thème a un identifiant unique et un nom", () => {
  assert.equal(new Set(THEMES.map((t) => t.id)).size, THEMES.length);
  assert.ok(THEMES.length >= 6);
  for (const t of THEMES) assert.ok(t.nom.length > 2 && t.apercu.length === 2);
  assert.equal(THEMES[0].id, "jules-verne", "le thème d'origine reste le premier");
  assert.deepEqual(THEMES[0].vars, {}, "le thème d'origine ne change rien");
});

test("boutons et onglets : texte blanc sur la couleur principale, lisible", () => {
  for (const t of THEMES) assert.ok(contraste(v(t, "--primary"), BLANC) >= 4.5, `${t.id} : primary ${contraste(v(t, "--primary"), BLANC).toFixed(2)}`);
});

test("couleur secondaire : son texte est lisible dessus", () => {
  for (const t of THEMES) {
    const c = contraste(v(t, "--secondary"), v(t, "--secondary-foreground"));
    assert.ok(c >= 4.5, `${t.id} : secondary ${c.toFixed(2)}`);
  }
});

test("titres et icônes colorés : lisibles sur une carte blanche et sur le fond de la page", () => {
  for (const t of THEMES) {
    for (const nom of ["--rainbow-purple", "--rainbow-blue", "--rainbow-pink", "--rainbow-green", "--accent-ink"]) {
      assert.ok(contraste(v(t, nom), BLANC) >= 4.5, `${t.id} ${nom} sur blanc ${contraste(v(t, nom), BLANC).toFixed(2)}`);
      assert.ok(contraste(v(t, nom), v(t, "--theme-to")) >= 4.5, `${t.id} ${nom} sur le fond ${contraste(v(t, nom), v(t, "--theme-to")).toFixed(2)}`);
    }
  }
});

test("texte courant et texte discret : lisibles sur le fond de la page", () => {
  for (const t of THEMES) {
    for (const fond of [v(t, "--theme-from"), v(t, "--theme-to"), v(t, "--muted")]) {
      assert.ok(contraste(ENCRE, fond) >= 7, `${t.id} encre sur ${fond}`);
      assert.ok(contraste(TEXTE_DISCRET, fond) >= 4.5, `${t.id} texte discret sur ${fond} : ${contraste(TEXTE_DISCRET, fond).toFixed(2)}`);
    }
  }
});

test("le tirage au hasard ne répète jamais le thème précédent et atteint tous les thèmes", () => {
  const vus = new Set<string>();
  let precedent: string | null = null;
  let graine = 7;
  const hasard = () => ((graine = (graine * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < 400; i++) {
    const t = tirerTheme(hasard, precedent);
    assert.notEqual(t.id, precedent);
    vus.add(t.id);
    precedent = t.id;
  }
  assert.equal(vus.size, THEMES.length);
  // valeurs extrêmes du hasard
  assert.ok(tirerTheme(() => 0.9999999, null));
  assert.ok(tirerTheme(() => 0, THEMES[0].id));
});

test("un thème choisi reste fixe, « au hasard » tire un thème connu", () => {
  assert.equal(themeDeDepart("ocean").id, "ocean");
  assert.ok(trouverTheme(themeDeDepart(THEME_ALEATOIRE).id));
  assert.equal(trouverTheme("inconnu"), undefined);
});
