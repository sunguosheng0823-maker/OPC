const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../app/engine");
const fixture = require("../examples/quotes.json");
function run(p) {
  for (let i = 0; i < 20 && !p.paused && p.stage < 4; i++) E.advance(p);
  return p;
}
test("monthly fees and eligibility match the documented quote fixture", () => {
  const p = run(E.create()),
    v = p.versions[0];
  assert.deepEqual(
    Object.fromEntries(v.rows.map((r) => [r.id, r.cost])),
    fixture.expected.monthly_fen,
  );
  assert.equal(v.best, "A-01");
  assert.equal(p.spent, 220);
  assert.equal(p.ready, 3);
});
test("missing reviewer blocks all work, then pricing error triggers independent rework", () => {
  const p = run(E.create({ missing: true, error: true }));
  assert.equal(p.ready, 2);
  E.advance(p);
  assert.equal(p.spent, 0);
  E.resume(p);
  run(p);
  assert.equal(p.retries, 1);
  assert.equal(p.versions[0].rows[1].cost, 54000);
  assert.equal(p.spent, 380);
});
test("insufficient budget and cancellation", () => {
  const p = run(E.create({ budget: 100 }));
  assert.equal(p.spent, 60);
  assert.throws(() => E.resume(p, 120));
  E.resume(p, 220);
  run(p);
  assert.equal(p.stage, 4);
  E.cancel(p);
  assert.equal(p.closed.version, null);
  assert.equal(p.ready, 0);
});
test("persisted rework, stale approval, duplicate approval and terminal freeze", () => {
  let p = run(E.create());
  E.review(p, 1, "预算余量");
  assert.equal(p.ready, 3);
  p = run(JSON.parse(JSON.stringify(p)));
  assert.equal(p.versions[1].note, "预算余量");
  assert.throws(() => E.review(p, 1));
  const receipt = E.review(p, 2);
  assert.equal(receipt.grants, 0);
  const before = JSON.stringify(p);
  assert.equal(receipt, E.review(p, 2));
  E.advance(p);
  E.cancel(p);
  assert.equal(JSON.stringify(p), before);
});
test("rework cap requires intervention", () => {
  const p = run(E.create({ budget: 5000 }));
  for (let i = 1; i <= 4; i++) {
    E.review(p, i, "复查");
    run(p);
  }
  assert.equal(p.paused, "返工达到上限");
  E.resume(p);
  run(p);
  assert.equal(p.stage, 4);
});
test("seat caps, no eligible plan and optional export", () => {
  const best = (options) => run(E.create(options)).versions[0].best;
  assert.equal(best({ need: false }), "C-01");
  assert.equal(best({ seats: 6, need: false }), "A-01");
  assert.equal(best({ limit: 100 }), "");
  assert.equal(best({ seats: 3, error: true }), "A-01");
  assert.throws(() => E.create({ seats: -1 }));
});
test("report download distinguishes versions and approval", () => {
  const p = run(E.create());
  E.review(p, 1, "补充预算余量");
  run(p);
  E.review(p, 2);
  assert.match(E.reportText(p, 1), /未获最终验收/);
  assert.match(E.reportText(p, 2), /预算余量 ¥100.00/);
  assert.match(E.reportText(p, 2), /老板已验收/);
});
