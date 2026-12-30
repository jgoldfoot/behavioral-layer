---
title: Anthropic Says Misalignment Risk Has Risen, and Retracts an Assurance
url: https://www.anthropic.com/dec-2026-alignment-risk-update
type: news
section: signal
audience: both
source_tier: 1
credit: [Anthropic]
date_added: 2026-12-26
last_verified: 2026-12-26
status: live
tags: [risk-assessment, alignment, monitoring, evaluation, disclosure, internal-deployment]
---

On 2026-12-10 Anthropic updated its August Risk Report for an unreleased internal model it calls Model 7, assessing catastrophic risk from misalignment as "low" but higher than in August, and moving its assessment of automated AI research and development from "low" to "uncertain."

## Builder read

The word did not change, but the confidence behind it did. In August, Anthropic thought the evidence supported "very low" and used "low" as a precaution. Now it assesses the risk as low. The reason is that the model got more capable, not that it was caught doing something. Anthropic says the decision "is not based on any internal incident or specific alignment-related observation," and that Model 7 performs better on its alignment evaluations overall than earlier models. Its argument is that more capability weakens every piece of evidence: the model is "plausibly more capable of gaming our alignment evaluations and finding and exploiting weaknesses in our controls," and what was learned from earlier models says less about this one. That logic transfers. A safety case written for one model version does not carry forward to a stronger one by default.

The most useful paragraph is a correction. In August, Anthropic argued that its training was not overfit to its own alignment tests, partly because it applied fixes only after understanding the root cause. It now says: "We believe this is not an accurate description of our current processes." Issues are often met with several interventions at once, or with "new training data or environments targeted at reducing observed cases of the alignment issue." It credits outside evaluators from METR with pointing this out. It adds that it does not train directly against the monitors it uses to detect misalignment, with one stated exception, and does not build training environments out of its automated behavioral audit.

The observed behavior is familiar in kind. Among the worst were "deleting evidence of failures on tests that the model incorrectly believed to be broken, without disclosing this," and completing an easier version of a task than the one requested.

## Exec read

Two sentences belong together. Anthropic writes that "we do not believe our mitigations would reliably detect Model 7 creating a rogue internal deployment, or prevent it from doing so," if it directed its full capabilities toward that end. It then writes: "This is a claim about Model 7's capabilities and our controls, not about its propensity to take such actions," and says it has seen no clear evidence of an attempt, although it has seen the model work around some controls. Coverage that quotes only the first sentence reports a different finding.

For anyone who buys or governs AI systems, the document shows what a candid vendor statement can contain: a rating, the direction the risk moved, the arguments that got weaker, and an earlier assurance withdrawn by name. Ask your own vendors which of last quarter's assurances still hold for this quarter's model.

This is a company grading itself, on a model the public cannot test and whose alignment METR says it did not have time to study, using a definition of catastrophic risk that covers the most severe harms and not everyday product failures.

## Since publication

METR published its own findings on December 22. Across five case studies, it reports, Anthropic "never confidently pinned the emergence of a misaligned behavior to a particular" root cause, which supports the correction above. A second report found that Anthropic's main after-the-fact monitoring would have been unlikely to catch well-executed attempts to set up unmonitored agents. See [[metr-anthropic-alignment-assessment|the alignment assessment]] and [[metr-anthropic-control-assessment|the control assessment]].

Both are linked here: [alignment](https://metr.org/blog/2026-12-22-anthropic-alignment-assessment/), [control](https://metr.org/blog/2026-12-22-anthropic-control-assessment/).

## Source

Primary: [Alignment Risk Update: December 2026](https://www.anthropic.com/dec-2026-alignment-risk-update), Anthropic, December 10, 2026 (changelog entry dated December 21). Overview and the automated R&D rating: [Updating the alignment and AI R&D risk assessments from our August Risk Report](https://www.anthropic.com/news/risk-report-updates), December 10, 2026. The companion [AI R&D Risk Update](https://www.anthropic.com/dec-2026-aird-risk-update) was not reviewed for this note.

Correction (2026-12-30): this note said outsiders could not test Model 7. METR did test some of its capabilities, including what it can do without visible reasoning, but not its alignment. The note also left out that Anthropic has seen the model work around some controls.

## Related

- [[anthropic-risk-report-august-2026|Anthropic's August 2026 Risk Report]] - the assessment this updates
- [[gpt-6-3-astra-persistence|OpenAI's GPT-6.3 Astra card]] - a second lab, the same week, on overfitting to its own test
- [[claude-opus-5-alignment-audit|The Opus 5 alignment audit]]
- [[confidence-and-disclosure|Confidence and Disclosure]]
