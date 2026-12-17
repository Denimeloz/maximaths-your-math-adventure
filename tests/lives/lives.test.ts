// node --test tests/lives/*.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { dateLongue, depuisSaisie, dureeCourte, lienValide, ranger, rejoignable, statutLive, versSaisie, type Live } from "../../src/lib/lives/lives.ts";

const live = (starts_at: string, duration_minutes = 60, id = starts_at): Live => ({
  id, level: "3eme", title: "Revoir les équations", description: null, starts_at, duration_minutes, link: "https://meet.example.org/abc", is_published: true,
});

test("le statut d'un live selon l'heure", () => {
  const l = live("2026-12-23T15:00:00Z", 60);
  assert.equal(statutLive(l, new Date("2026-12-23T14:00:00Z")), "a-venir");
  assert.equal(statutLive(l, new Date("2026-12-23T14:44:59Z")), "a-venir");
  assert.equal(statutLive(l, new Date("2026-12-23T14:45:00Z")), "bientot");
  assert.equal(statutLive(l, new Date("2026-12-23T15:00:00Z")), "en-cours");
  assert.equal(statutLive(l, new Date("2026-12-23T15:59:59Z")), "en-cours");
  assert.equal(statutLive(l, new Date("2026-12-23T16:00:00Z")), "termine");
  assert.equal(rejoignable("a-venir"), false);
  assert.equal(rejoignable("bientot"), true);
  assert.equal(rejoignable("en-cours"), true);
  assert.equal(rejoignable("termine"), false);
});

test("seuls les liens en https sont acceptés", () => {
  assert.equal(lienValide("https://meet.google.com/abc-defg-hij"), true);
  assert.equal(lienValide("  https://youtube.com/live/xyz  "), true);
  assert.equal(lienValide("http://meet.example.org/a"), false);
  assert.equal(lienValide("javascript:alert(1)"), false);
  assert.equal(lienValide("https://"), false);
  assert.equal(lienValide("https://localhost/a"), false);
  assert.equal(lienValide("meet.google.com/abc"), false);
  assert.equal(lienValide("https://a.com/ b"), false);
  assert.equal(lienValide(""), false);
});

test("les prochains lives d'abord, les passés ensuite du plus récent au plus ancien", () => {
  const maintenant = new Date("2026-12-23T15:30:00Z");
  const a = live("2026-12-20T10:00:00Z");
  const b = live("2026-12-23T15:00:00Z"); // en cours
  const c = live("2026-12-30T10:00:00Z");
  const d = live("2026-12-26T10:00:00Z");
  const { prochains, passes } = ranger([c, a, d, b], maintenant);
  assert.deepEqual(prochains.map((l) => l.id), [b.id, d.id, c.id]);
  assert.deepEqual(passes.map((l) => l.id), [a.id]);
});

test("les dates sont celles d'Abidjan", () => {
  assert.equal(dateLongue("2026-12-23T15:00:00Z"), "mercredi 23 décembre, 15 h 00");
  assert.equal(dateLongue("2026-12-23T07:05:00Z"), "mercredi 23 décembre, 07 h 05");
});

test("durées", () => {
  assert.equal(dureeCourte(45), "45 min");
  assert.equal(dureeCourte(60), "1 h");
  assert.equal(dureeCourte(90), "1 h 30");
});

test("le champ date et heure aller-retour", () => {
  assert.equal(depuisSaisie("2026-12-23T15:00"), "2026-12-23T15:00:00.000Z");
  assert.equal(versSaisie("2026-12-23T15:00:00.000Z"), "2026-12-23T15:00");
  assert.equal(depuisSaisie(""), null);
  assert.equal(depuisSaisie("23/12/2026 15:00"), null);
  assert.equal(depuisSaisie("2026-13-45T99:00"), null);
});

test("le replay n'est proposé qu'une fois le live terminé, et seulement avec un lien https valide", async () => {
  const { replayDisponible } = await import("../../src/lib/lives/lives.ts");
  const l = { ...live("2026-12-23T15:00:00Z", 60), replay_link: "https://youtube.com/watch?v=abc" };
  assert.equal(replayDisponible(l, new Date("2026-12-23T15:30:00Z")), null);
  assert.equal(replayDisponible(l, new Date("2026-12-23T16:00:01Z")), "https://youtube.com/watch?v=abc");
  assert.equal(replayDisponible({ ...l, replay_link: null }, new Date("2026-12-24T10:00:00Z")), null);
  assert.equal(replayDisponible({ ...l, replay_link: undefined }, new Date("2026-12-24T10:00:00Z")), null);
  assert.equal(replayDisponible({ ...l, replay_link: "javascript:alert(1)" }, new Date("2026-12-24T10:00:00Z")), null);
  assert.equal(replayDisponible({ ...l, replay_link: "http://exemple.org/x" }, new Date("2026-12-24T10:00:00Z")), null);
});
