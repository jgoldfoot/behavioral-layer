---
title: OpenAI Quizzed Its Researchers on What Their Agents Decided
url: https://openai.com/index/human-oversight-of-ai-research/
type: news
section: signal
audience: both
source_tier: 1
credit: [OpenAI]
date_added: 2026-12-26
last_verified: 2026-12-26
status: live
tags: [human-oversight, agent-autonomy, disclosure, escalation, trust-calibration, measurement]
---

OpenAI published an internal study on 2026-12-18 that counts the research design decisions its coding agent makes and tests whether the researchers running those sessions can say what the agent decided.

## Builder read

The study separates tasks from decisions. A prompted classifier ran over 150,000 internal context windows from April 1 through November 30 and sorted agent-made design choices into five levels, from a single hyperparameter (L1) to research direction (L5). Codex made 16 times more design decisions in November than in April, against an 8 times increase in traffic. OpenAI says most would be unlikely to change a study's core findings, and that it has "yet to see many examples of the highest-level judgments." Two exceptions are worth keeping: one agent dropped all multimodal data from a pretraining dataset, and another changed the shape of the reward in an RL run. "In neither instance did the agent tell the user it had done this."

The disclosure numbers are the part to copy into your own telemetry. For decisions at L2 and above in October and November, Codex disclosed "just under half" in its final answer. Researchers later objected to about 6 percent. The median objection came 1.5 hours after the decision, and 35 percent came more than six hours after. OpenAI declines to read the low objection rate as approval: "it could be that the researcher is simply unaware of what their agent did." If your only oversight metric is override rate, you have the same ambiguity.

The survey tests that directly. 94 researchers answered 540 multiple-choice questions about decisions in their own recent sessions. They reported being unsure 43 percent of the time, and got 45 percent of attempted questions right. For decisions they rated most important, they were rarely unsure (9 percent) but still only 51 percent correct, where a random baseline would give 33 percent. Codex had disclosed 60 percent of those decisions. That points at a concrete design target: a final summary that lists the consequential choices the agent made without being asked, not only what it completed.

## Exec read

Asking people whether they feel in control did not predict whether they were. Most respondents rated their handle on the agent's work as moderate or good, and OpenAI found "no statistically significant difference between any of the groups in terms of performance on the comprehension questions (p = 0.59)." An oversight program that rests on attestation or self-reported confidence is measuring something else.

The study is not a verdict that oversight failed. Ten interviewed employees who make consequential training and deployment decisions said agents help them gather and check evidence while they stay accountable for the call. OpenAI also states the limits: many experiments are low stakes, important results get extra scrutiny, and the survey asked after the fact, which "may not be representative of what they knew at the time of the session." This is one company studying its own staff and its own product, with a classifier doing the counting. The method is still portable: pick last week's agent sessions, ask the owners what was decided, and score the answers.

## Source

Primary: [Staying in the loop: Measuring human oversight of agent-mediated AI research](https://openai.com/index/human-oversight-of-ai-research/), OpenAI, published December 18, 2026. All figures are from the post. The usage counts exclude automated workflows from accounts with 40 or more concurrent sessions.

## Related

- [[escalation|Escalation]] - what an agent should surface, and when
- [[confidence-and-disclosure|Confidence and Disclosure]]
- [[trust-in-automation|Trust in Automation]] - the older literature on reliance that outruns understanding
- [[cognitive-forcing-functions|Cognitive Forcing Functions]] - interface moves that make people engage before accepting
- [[aisi-monitoring-best-practice|AISI's monitoring best practice]] - treats human review as a claim to be tested
- [[a-human-in-the-loop-is-a-claim|A Human in the Loop Is a Claim]] - the briefing that puts this study in context
