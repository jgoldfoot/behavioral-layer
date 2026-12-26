import test, { describe } from "node:test"
import assert from "node:assert"
import { createSearch, excerpt, mark, SearchDoc } from "./notesearch"

const doc = (title: string, more: Partial<SearchDoc> = {}): SearchDoc => ({
  title,
  credit: "",
  tags: [],
  kind: "",
  text: "",
  links: 0,
  ...more,
})
const docs = [
  doc("Guardrails", { credit: "Joel Goldfoot", kind: "Behavior concept", text: "The rails hold." }),
  doc("Sycophancy", { credit: "Sharma et al. (Anthropic)", text: "Tells you what you want." }),
  doc("Llama Guard", { credit: "Meta", text: "One guardrail among several guardrails.", links: 9 }),
  doc("tau-bench", { credit: "Yao et al.", tags: ["benchmark"], text: "Policies under pressure." }),
  doc("About", { text: "Curated by José Núñez and Joel Goldfoot." }),
]
const { search } = createSearch(docs)
const titles = (q: string) => search(q).hits.map((i) => docs[i].title)

describe("galaxy search", () => {
  test("finds a person by credit, and ranks that above a mention in the text", () => {
    assert.deepStrictEqual(titles("joel goldfoot"), ["Guardrails", "About"])
    assert.deepStrictEqual(titles("Goldf"), ["Guardrails", "About"])
  })
  test("puts the note with that title first", () => {
    assert.strictEqual(titles("guardrails")[0], "Guardrails")
  })
  test("matches singular, plural, accents and hyphens", () => {
    assert.ok(titles("policy").includes("tau-bench"))
    assert.deepStrictEqual(titles("jose nunez"), ["About"])
    assert.deepStrictEqual(titles("tau bench"), ["tau-bench"])
  })
  test("requires every word when some note has them all", () => {
    assert.deepStrictEqual(titles("anthropic sycophancy"), ["Sycophancy"])
  })
  test("falls back to the closest notes when none has every word", () => {
    assert.deepStrictEqual(titles("sycophancy zebra"), ["Sycophancy"])
  })
  test("ignores filler words", () => {
    assert.deepStrictEqual(titles("what is sycophancy"), ["Sycophancy"])
  })
  test("tolerates a misspelling and says so", () => {
    assert.deepStrictEqual(titles("sycophansy"), ["Sycophancy"])
    assert.strictEqual(search("sycophansy").guessed, true)
    assert.strictEqual(search("sycophancy").guessed, false)
  })
  test("honors quoted phrases", () => {
    assert.deepStrictEqual(titles('"rails hold"'), ["Guardrails"])
    assert.deepStrictEqual(titles('"hold rails"'), [])
  })
  test("returns nothing for nonsense or an empty query", () => {
    assert.deepStrictEqual(titles("qqqqzz"), [])
    assert.deepStrictEqual(titles("  "), [])
  })
})

describe("highlighting", () => {
  test("marks whole words and keeps the text intact", () => {
    const pieces = mark("José met Joel.", new Set(["jose"]))
    assert.deepStrictEqual(pieces, [
      ["José", true],
      [" met Joel.", false],
    ])
  })
  test("excerpts around the match, or the opening when there is none", () => {
    const text = `${"filler ".repeat(40)}needle ${"after ".repeat(40)}`
    const join = (m: [string, boolean][]) => m.map(([t]) => t).join("")
    assert.match(join(excerpt(text, new Set(["needle"]))), /^… .*needle.* …$/)
    assert.match(join(excerpt(text, new Set())), /^filler/)
  })
})
