import test, { describe } from "node:test"
import assert from "node:assert"
import { figureProblems } from "./figure.mjs"

const note = `Misbehavior rose from 12.30% to 30.25% on GPT-6.3. Of 1,130 attacks, 15% were stopped,
17 were shown to reviewers and none were flagged. It happened in 30 of 100 simulations, and
advantage rose from 1.8 to 2.7%. With one agent the rate was 0%, then 44%, then 94%.`
const ok = (f) => assert.deepStrictEqual(figureProblems(f, note), [])
const bad = (f, pattern) => assert.match(figureProblems(f, note).join("; "), pattern)

describe("figure", () => {
  const cases = {
    total: 1130,
    percent: 15,
    hit: "Stopped",
    miss: "Not stopped",
    steps: [
      { value: 17, text: "shown" },
      { value: 0, text: "flagged" },
    ],
  }
  const change = {
    kind: "change",
    unit: "%",
    before: "Before",
    after: "GPT-6.3",
    rows: [{ from: 12.3, to: 30.25, text: "misbehaved" }],
  }
  const row = (value, text = "x") => ({ value, text })

  test("accepts each kind when the note has its numbers", () => {
    ok(cases)
    ok(change)
    ok({ kind: "compare", unit: "%", rows: [row(2.7), row(1.8)] })
    ok({ kind: "compare", unit: "simulations", total: 100, rows: [row(30), row(0)] })
    ok({ kind: "trend", unit: "%", rows: [row(0), row(44), row(94)] })
  })
  test("rejects a number the note does not have, drawn or written", () => {
    bad({ ...cases, total: 1131 }, /1131 does not appear/)
    bad({ ...change, rows: [{ from: 12, to: 30.25, text: "x" }] }, /12% does not appear/)
    bad({ ...change, after: "GPT-6.4" }, /6\.4 does not appear/)
    bad({ kind: "compare", unit: "%", rows: [row(44), row(94, "in 51 runs")] }, /51 does not/)
    bad({ kind: "compare", unit: "simulations", total: 200, rows: [row(30), row(0)] }, /200 does/)
  })
  test("a count is not a percentage", () => {
    bad({ kind: "compare", unit: "%", rows: [row(17), row(15)] }, /17% does not appear/)
  })
  test("rejects the wrong shape", () => {
    bad({ kind: "pie" }, /not one of/)
    bad({ kind: "compare", unit: "%", rows: [row(15)] }, /2 to 6 rows/)
    bad({ kind: "trend", unit: "%", rows: [row(44), row(94)] }, /3 to 8 rows/)
    bad({ kind: "compare", rows: [row(44), row(94)] }, /needs a unit/)
    bad({ ...change, before: "" }, /before and after/)
    bad({ ...change, rows: [{ from: 15, to: 15, text: "x" }] }, /does not change/)
    bad({ kind: "compare", unit: "simulations", total: 17, rows: [row(30), row(0)] }, /over 17/)
    bad({ total: 1130 }, /needs total, percent/)
  })
})
