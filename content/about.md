---
title: About
noteType: structural
tags:
  - about
  - colophon
---

This page records who maintains The Behavioral Layer and how its notes are made. Attribution here is provenance, not promotion.

## Steward

The Behavioral Layer is curated by Joel Goldfoot, a product design and research executive. He is the author of *How to Lead Design in the AI Era* (2025) and the creator of the BiModal Design framework.

An interest worth declaring: he builds systems of this kind professionally, and this site argues that building them is a discipline the industry needs. That overlap is the source of whatever practitioner grounding the notes have, and it is also a reason to read the original arguments here with the author's stake in mind. Specifics of that work, including the employer, the systems, and any customer, are withheld under confidentiality and never appear on this site.

- [goldfoot.com/writing](https://goldfoot.com/writing/)
- [bimodal.design](https://bimodal.design)
- [linkedin.com/in/goldfoot](https://www.linkedin.com/in/goldfoot)
- [How to Lead Design in the AI Era](https://www.amazon.com/dp/B0FQ33T8P3)
- [ORCID 0009-0007-1843-2089](https://orcid.org/0009-0007-1843-2089)

## How this site is made

The notes on this site are produced by a defined process, described here so that any claim can be traced and audited.

Research agents discover primary sources and draft resource notes. Each note must trace its claims to a primary source that was fetched and read. A note that cannot cite a primary source is not published.

"Checked against the original source" at the top of a note means the note rests on the primary artifact itself (the paper, model card, changelog, or repository) rather than secondhand coverage, and gives the day it was last compared. It describes provenance, not endorsement: it is not a peer-review judgment, and preprints are labeled the same way as published work when they are the artifact under discussion.

The standards are written down. A public editorial contract, [EDITORIAL.md](https://github.com/jgoldfoot/behavioral-layer/blob/main/EDITORIAL.md) in the repository, defines what a note must contain and how it must read. Continuous integration enforces that contract mechanically on every proposed change: it checks that each resource note cites a source, that internal links resolve, that frontmatter is valid, that freshness dates are present, and that no term on a confidentiality denylist appears.

The site publishes itself. On a weekly schedule, research agents find events, read the primary sources, write the notes and the briefing, re-check older notes against their sources, and publish. No person reviews an entry before it appears. What stands in for that review is mechanical and written down: every quotation is matched against the full text of its source, a second pass re-reads each claim against a fresh copy, the checks above must pass, and anything that cannot be verified is left out. Errors found later are fixed with a dated correction in the note.

That includes the briefings. They are written by the pipeline in the editor's voice, they say so at the end, and they make no claims about his experience. The concept notes under [[behavior/index|Behavior]] are Joel Goldfoot's own arguments; the pipeline keeps their facts and links current and does not change what they argue.

This arrangement began on 2026-12-26. Before that, every entry was merged by hand. From August a tier system let some entries publish automatically in principle, but in practice the site waited on its editor, published nothing between September 23 and December 26, 2026, and nobody was alerted. The current design, including an independent alarm for silence, is the correction.

Changes are made as pull requests. That has not been universally true: a number of commits early in the site's history, and one Signal batch on 2026-07-28, went directly to the main branch. Every change by either route is in the public git history at [github.com/jgoldfoot/behavioral-layer](https://github.com/jgoldfoot/behavioral-layer), so the provenance of any sentence is inspectable. If you find an error, open an issue there.

## The site as its own subject

This site is an instance of its own subject. It is maintained by AI research agents operating under a written behavioral contract, with mechanical enforcement and public provenance, and with a person who sets the contract and can reverse anything done under it. That arrangement, an autonomous system governed by a specified contract, is the thesis of The Behavioral Layer applied to the site that documents it. It is also a test of the thesis, and the public history shows where it has failed so far.
