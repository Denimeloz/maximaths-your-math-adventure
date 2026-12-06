// node --test "tests/quiz/*.test.ts"
import { test } from "node:test";
import assert from "node:assert/strict";
import { CEINTURES, valide } from "../../src/lib/quiz/ceintures.ts";
import { CEINTURES as CEINTURES_SERVEUR } from "../../supabase/functions/_shared/quiz/service.ts";

test("une ceinture se valide avec 10 questions ou plus et 90 % de réussite", () => {
  assert.equal(valide(9, 10), true);
  assert.equal(valide(10, 10), true);
  assert.equal(valide(8, 10), false);
  assert.equal(valide(18, 20), true);
  assert.equal(valide(17, 20), false);
  assert.equal(valide(5, 5), false, "5 questions ne suffisent pas");
});

test("le site et le serveur connaissent les mêmes ceintures, dans le même ordre", () => {
  assert.deepEqual([...CEINTURES], [...CEINTURES_SERVEUR]);
});
