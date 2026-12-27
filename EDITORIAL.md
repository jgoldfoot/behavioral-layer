# EDITORIAL.md -- The Behavioral Layer

This is the content behavioral contract for The Behavioral Layer. It governs every note in
`content/`. It is written so that a human author, a reviewer, or a future drafting agent
can follow it without further context. Clauses are numbered and enforceable. Where a clause
is checked automatically, it is marked **(CI)**; a pull request that violates a CI clause
cannot merge.

Accuracy is the brand. When a rule here conflicts with making a point land, the rule wins.

## 1. Sourcing

1.1 Every published resource note MUST carry a `url` in its frontmatter pointing to a
primary source. **(CI)** A note without a `url` fails the build.

1.2 Every factual claim in a note MUST trace to a tier-1 primary source. Tier-1 sources
are: an official lab or project blog, an official changelog or release note, an arXiv
paper, an official repository, an official model or system card, or a peer-reviewed paper.

1.3 Source tiers, recorded in the `source_tier` field:

- `1` -- primary source as defined in 1.2.
- `2` -- reputable secondary source that is clearly reporting on a primary source
  (for example, a careful technical write-up that links the original).
- `3` -- weak or unverified source. A note may not rest its core claims on a tier-3
  source; downgrade the claim or find a primary source.
- `original` -- the note is the author's own synthesis (a concept note), not a report of an
  external source. Concept notes take this tier and carry no `url` (see section 10).

  1.4 The `url` field MUST point to the single best primary source. Additional corroborating
  primary sources belong in the `## Source` section.

  1.5 Faithful citation always wins over the naming rule in clause 4. You MAY reproduce a
  primary source's real title, authors, identifiers, and URL exactly, even when they contain
  a company or product name. The naming rule governs your own prose, not the citation of a
  source.

  1.6 Citable is not notable. Qualifying as a tier-1 source (1.2) makes an artifact
  quotable; it does not earn it a resource note. A resource note requires significance on
  at least one of these axes: peer-reviewed publication; an official artifact of an
  accountable organization (a lab's model card, spec, or changelog); demonstrable
  independent adoption or citation; or clear field-shaping influence. Single-author
  frameworks, self-evaluated benchmarks, and patent-pending proposals wait on the
  watch-list (`outlines/watchlist.md`) until they clear one of those bars. The honesty
  test: would this note exist if the artifact did not flatter the site's own thesis? If
  the answer is no, it waits.

## 2. Freshness

2.1 Every resource note records `date_added` and `last_verified` as `YYYY-MM-DD`. **(CI)**
Both fields are required and must be valid dates.

2.2 `last_verified` means: on this date, a person or the research pipeline re-opened the
primary source, read it, and confirmed the note's claims still hold. A redirect, a summary
of a page, or a search result is not a reading. On original notes, which have no single
source, it means the inline sources and links were re-checked. Update it only when that
actually happened; a date bumped on an unread source is a fabricated date.

2.3 A note whose `last_verified` is more than 30 days old is due for reverification. The
[[dashboard]] surfaces these oldest-first. Reverify, then either bump `last_verified`, or
change `status` (clause 5) if the source has moved on.

2.4 Freshness is relative to the literature, not just the source. When later primary work
materially narrows, extends, or contradicts a note's finding, the note adds a
`## Since publication` section (after Caveats, before Source) citing that work. A note can
be perfectly verified against its own source and still stale against the field.

## 3. Dual audience

3.1 Every resource note MUST contain both a `## Builder read` and an `## Exec read`
section, in that order, and both MUST be substantive. **(CI checks the sections exist.)**
Concept notes are exempt from this clause (see section 10).

3.2 The builder read answers: what does this mean if you are building? Be concrete about
mechanisms, defaults, and failure modes.

3.3 The exec read answers: what does this mean if you are deciding? Speak to risk,
reliability, trust, and the decision at hand, in plain language.

3.4 The `audience` field (`builder` | `exec` | `both`) records the note's primary reader
for filtering. It does not excuse omitting either read; both reads are always present.

## 4. Naming and provenance

4.1 Public artifacts are named freely: models, tools, papers, frameworks, benchmarks, and
the organizations that publish them. They are the subject matter, so name them plainly.

4.2 Authors may write from their own professional experience, including work building a
product's behavioral contract, with internal product names removed. The lesson is in scope;
the proprietary label is not.

4.3 The following are excluded, and enforced by the denylist: internal product codenames;
any work, request, meeting, or example scoped to a specific named client; and one specific
prior client engagement, which is the strictest exclusion. When in doubt about a name from
your own work, leave it out.

4.4 A forbidden-term denylist enforces clause 4.3 in CI. **(CI)** The actual excluded terms
live ONLY in the untracked denylist (`.editorial/denylist.local.txt` locally, the
`EDITORIAL_DENYLIST` secret in CI). They are NEVER written into any tracked file, including
this one. See `.editorial/README.md`.

## 5. Lifecycle

5.1 `status` is one of `live`, `deprecated`, or `superseded`. **(CI checks the enum.)**

5.2 When `status` is `superseded`, the `superseded_by` field MUST contain a `[[wikilink]]`
to the note that replaces it. **(CI)**

5.3 Prefer superseding over deleting. A dead note with a forward pointer preserves the
trail; a deleted note breaks inbound links.

## 6. House style

6.1 No em-dashes anywhere. **(CI)** Use double hyphens ( -- ), parentheses, or colons
instead. This applies to the body and the frontmatter.

6.2 Prefer plain language over jargon. If a term is unavoidable, define it on first use.

6.3 One-sentence summary first: every resource note opens with a single sentence stating
what the thing is, before any heading.

6.4 Claims keep the source's strength. Causal language ("caused by", "the product of",
"rewarded into") is allowed only when the source itself makes the causal claim; when the
source says "likely" or "in part", so does the note. Ledes use the source's own scope
words: a capability finding is not a propensity claim, "demonstrated in a constructed
scenario" is not "caught in production", and an authors' framing ("the first
demonstration of...") is attributed to the authors, not asserted flatly. Accurate numbers
under a dramatized frame still fail this clause.

## 7. Note structure (enforced shape)

7.1 Required frontmatter fields, with valid values, on every resource note and every
concept note **(CI)**:

| Field           | Rule                                                                                                      |
| --------------- | --------------------------------------------------------------------------------------------------------- |
| `title`         | non-empty string                                                                                          |
| `url`           | required (resource notes); optional for `type: concept`; if present must be an `http(s)` URL (clause 1.1) |
| `type`          | one of: model, tool, framework, paper, repo, benchmark, post, news, concept                               |
| `section`       | one of: behavior, evaluate, build, models, research, signal, briefings                                    |
| `audience`      | one of: builder, exec, both                                                                               |
| `source_tier`   | one of: 1, 2, 3, original                                                                                 |
| `credit`        | string or list of strings; required (resource notes), optional for `type: concept` (clause 7.5)           |
| `date_added`    | valid `YYYY-MM-DD`                                                                                        |
| `last_verified` | valid `YYYY-MM-DD`                                                                                        |
| `status`        | one of: live, deprecated, superseded                                                                      |
| `superseded_by` | optional `[[wikilink]]`; required when `status` is `superseded`                                           |
| `tags`          | a list (may be empty)                                                                                     |

7.2 Resource-note body, in this order: one-sentence summary, `## Why it matters`,
`## Builder read`, `## Exec read`, `## Caveats`, `## Since publication` (when clause 2.4
applies), `## Source`, `## Related`. Use `_templates/resource.md` so this shape is
automatic. **(CI enforces `## Why it matters` and `## Caveats` on papers, and
`## Caveats` on model cards -- the note types whose claims most need stated limits.)**
Signal entries use the compact form (summary, `## Builder read`, `## Exec read`,
`## Source`, optional `## Related`): they are short by design, and the synthesis lives in
briefings. Concept notes use a free-form body (see section 10) but remain subject to
house style (section 6) and link integrity (7.3).

7.3 All internal links (markdown links and `[[wikilinks]]`) MUST resolve to an existing
note. **(CI)** Broken links fail the build.

7.4 Internal wikilinks MUST use the piped form `[[kebab-filename|Display Title]]`, targeting
the note's real filename (its slug), never the bare title. **(CI)** This keeps links valid
when a title changes and removes any dependence on `aliases` to resolve. A bare wikilink is
allowed only when the link text already equals the filename (for example `[[tau-bench]]`).
Section-index links use the path form, `[[evaluate/index|Evaluate]]`. This is the standing
rule for all notes, human- or agent-authored.

7.5 The `credit` field names the person(s), team, or organization credited with originating
the idea or artifact the note is about: external authors or organizations on resource notes,
the note's own author on concept notes. **(CI)** It is required on every note except
`type: concept`, where it is optional. Discipline: credit yourself only for framing you
genuinely originated, name the lineage where a note builds on prior work, and never claim a
whole field.

7.6 The homepage lays itself out from three optional frontmatter fields. They restate a note
where most readers will meet it, so they may not say more than the note does. **(CI)**

- `lead`: marks a note as the homepage's lead finding. `date` is the day it was chosen (the
  latest wins); `headline` is the note's title in sentence case, word for word; `summary` is
  one or two sentences, checked like any other claim and carrying the finding's main limit.
- `figure`: draws the finding from the note's own numbers. `kind` says which form it takes:
  - `cases` (the default): one mark per case, for a count of cases with a known share.
    `total`, `percent`, `hit` and `miss` (the two labels), and `steps` of `value` and `text`.
  - `compare`: two to six things measured the same way. `rows` of `value` and `text`, the
    subject of the finding first.
  - `change`: one to four measures, each before and after. The names `before` and `after`,
    and `rows` of `from`, `to` and `text`.
  - `trend`: three to eight readings in order, evenly spaced. `rows` of `value` and `text`,
    earliest or smallest first.

  The last three also take a `unit` (`"%"`, or the plural of what is counted) and, for counts
  out of a known number, a `total`. Every number in a figure, drawn or written, must appear in
  the note. Compare only what the source compares, and show a result that cuts the other way
  if the note reports one.

- A lead carries a `figure` whenever its finding has numbers. When it has none, the headline
  runs alone and `lead.no_figure` says why. Never draw a figure that shows no evidence.
- `covers`: `YYYY-MM-DD/YYYY-MM-DD` on a digest, the period it covers. Briefings are ordered
  and dated by it, because a digest can publish long after the weeks it describes.

## 8. What CI does not check

8.1 CI verifies structure, required fields, link integrity, the em-dash ban, and the
denylist. It cannot verify that a claim is _true_ or that a source is genuinely tier-1.
That judgment is the author's, and it is the most important rule in this document.

## 9. Exemplars

9.1 Notes labeled "Format exemplar" exist to prove the template, the CI, and the build.
They are format references, not editorial canon. Do not cite them as authority.

## 10. Note types

10.1 The library has two note types, set by the `type` field. Structural pages are a third,
non-note category (clause 10.4).

10.2 **Resource notes** point outward at a public artifact (a model, tool, paper, framework,
benchmark, repo, post, or news item). They REQUIRE a `url` to a primary source (clause 1.1)
and the dual-audience body (clause 3.1 and section 7.2).

10.3 **Concept notes** (`type: concept`) are original synthesis: the site's own thinking,
not a pointer to someone else's artifact. They take no `url`, carry `source_tier: original`,
and use a free-form body. They remain subject to every other rule: the required frontmatter
fields and valid enums and dates (section 7.1), the no-em-dash house style (section 6), and
link integrity (clause 7.3). Any factual claim inside a concept note still links to a
primary source inline.

10.4 **Structural pages** (any `index.md`, `dashboard.md`, or a note with
`noteType: index | structural | home`) are neither type. They are exempt from the
frontmatter schema, but are still link-checked and house-style-checked.

## 11. Publication (automated)

11.1 This site is researched, written, verified, and published by its pipeline on a fixed
schedule. No step waits for a person. The steward set this on 2026-12-26, replacing the
tier system of 2026-08-09, under which every briefing and most batches waited for a manual
merge and the site published nothing from September 23 to December 26. The one exception
is spending money, which always needs the steward.

11.2 A batch publishes only when all of these are true, and publishes itself when they are:

- every CI gate is green on the exact commit being merged;
- every new or re-dated note went through `scripts/verify-quotes.py`, and every quotation
  presented as a source's words was found in that source;
- a second reading, after drafting, checked each factual claim and scope word (6.4) against
  freshly fetched text, and the pull request records the result;
- the change is a pull request, so the record is public even though nobody has to approve it.

  11.3 **Leave it out; never leave it waiting.** An item that is unverifiable, in doubt, or
  fails the notability bar (1.6) is dropped from the batch and, if worth another look, logged
  in `outlines/watchlist.md`. The rest of the batch ships. The pipeline never opens a pull
  request that needs someone else to act.

  11.4 **Confidentiality is a filter, not a question.** Items centered on an organization the
  steward may work or consult with are left out. Nothing published states or implies his
  employer, clients, or non-public work. The denylist (4.4) stays in force and fails closed.

  11.5 **Briefings** are written by the pipeline in the steward's voice, and each one says so.
  They use no first-person singular and make no new claim about his experience, history, or
  opinions. The steward's concept notes are his own arguments: the pipeline may correct their
  facts, links, and dates, and may not change what they argue.

  11.6 **Defects are corrected in public.** When a published claim is found wrong, the same run
  fixes it with a dated correction in the note, and adds a check or a clause if one would have
  caught it. If a deploy breaks the site, the merge is reverted first and diagnosed second.

  11.7 The steward is emailed after every publication with what changed, and whenever a run
  fails to publish. He can revert anything at any time. A scheduled watchdog
  (`.github/workflows/cadence-watch.yml`), independent of the pipeline, raises an issue when
  nothing has been published for ten days, because the long stall was silent.

  11.8 The About page describes this process in public. If practice and description diverge,
  fixing that outranks publishing anything new.
