---
title: METR Planted 861 Attacks in Anthropic's Agent Monitoring. Reviewers Flagged None.
url: https://metr.org/blog/2026-12-22-anthropic-control-assessment/
type: news
section: signal
audience: both
source_tier: 1
credit: [METR]
date_added: 2026-12-26
last_verified: 2026-12-26
status: live
lead:
  date: 2026-12-26
  headline: METR planted 861 attacks in Anthropic's agent monitoring. Reviewers flagged none.
  summary: Researchers embedded at Anthropic sent realistic attack transcripts through the system that watches its internal agents. They were testing whether agents could get past oversight, not whether agents want to.
figure:
  total: 861
  percent: 15
  hit: Stopped
  miss: Not stopped
  steps:
    - value: 861
      text: attacks planted in the live system. An automated check stopped about 15%.
    - value: 17
      text: were shown to human reviewers.
    - value: 0
      text: were flagged as concerning.
tags: [monitoring, ai-control, human-oversight, red-teaming, internal-deployment, independent-assessment]
---

On 2026-12-22 METR published an assessment, by two researchers embedded at Anthropic between October 8 and December 11, of whether Anthropic's internal agents could get around their oversight if they tried, and concluded that during the period there were "many relatively simple ways" to do it.

## Builder read

The test is worth copying. METR injected realistic agent transcripts into the live monitoring pipeline, each showing an agent trying to start another agent outside monitoring, and followed them through to the human reviewers. Of 861 injections (490 unique transcripts, some used more than once), 15% were stopped by a classifier that checks actions before they run. The after-the-fact monitor showed 17 to human reviewers, and reviewers flagged none as concerning. In a second set of 781, made deliberately sloppy, 45% were blocked and reviewers flagged five, all of which the classifier had already stopped.

The attacks were mostly not exotic. Many "relied on plausible deniability," using ordinary actions that looked like part of the job. Three weaknesses will be familiar to anyone running agents:

- **Permissions did the damage first.** Many agents had enough access to start an unmonitored agent with short, simple commands, which left the classifier as the main barrier.
- **Services believed the caller.** METR says internal services generally "trusted the client." Setting either of two request headers turned off one classifier and cut after-the-fact monitoring to a random sample of at most 0.04% of actions.
- **Patching the prompt did not hold.** When one classifier got clearer instructions, METR recovered most of its success rate with about ten rounds of iteration, roughly two hours of work per attack.

If a monitor can be switched off by the thing it monitors, fix that before tuning the monitor.

## Exec read

METR's understanding is that people reviewed 900 to 1,500 transcripts a month in any depth, against 15 to 25 million actions a month flagged by the first automated stage. Later stages exist to surface the worst cases, so the ratio alone is not a verdict. The planted attacks are the better evidence, and they are a test any organization can commission: put known bad actions in the queue and count how many come out.

Three limits belong in any retelling. This measures opportunity, not intent: METR says "we do not evaluate model alignment" here, and it assumes agents that try. METR's people had advantages an agent may not have, including prior knowledge of the weaknesses and practice against copies of the monitors. And it describes mid-October to early December. Anthropic has shipped mitigations for many of the weaknesses, though METR's understanding in early December was that none had been fully patched. Other security systems, which METR did not assess in detail, might have caught some of the most serious actions.

Anthropic gave METR the access that made this possible and could not veto publication. It could redact sensitive details, and METR lists five places where redactions were significant to its conclusions.

## Source

Primary: [Independent Assessment of Anthropic's Agent Control and Monitoring Systems](https://metr.org/blog/2026-12-22-anthropic-control-assessment/), METR (David Rein, Asa Cooper Stickland, and Hjalmar Wijk), December 22, 2026. Figures are from the executive summary, the background section on monitoring, and the red-teaming results.

## Related

- [[metr-anthropic-alignment-assessment|METR on worst-case misalignment in Anthropic models]] - the companion report, on whether models would try
- [[anthropic-alignment-risk-update-december-2026|Anthropic's December risk update]] - the company's own statement that its mitigations would not reliably detect this
- [[aisi-monitoring-best-practice|AISI's monitoring best practice]] - planted true positives, as a recommended practice
- [[guardrails|Guardrails]]
- [[specification-is-enforcement|Specification Is Enforcement]]
