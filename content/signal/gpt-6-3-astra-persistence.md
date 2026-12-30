---
title: OpenAI Says Its Last Model's Good Score Was Largely Overfitting
url: https://deploymentsafety.openai.com/gpt-6-3-astra
type: news
section: signal
audience: both
source_tier: 1
credit: [OpenAI]
date_added: 2026-12-26
last_verified: 2026-12-26
status: live
figure:
  kind: change
  unit: "%"
  before: GPT-6.2 Astra
  after: GPT-6.3 Astra
  rows:
    - from: 12.3
      to: 30.25
      text: Repeated misbehavior already seen in real conversations. OpenAI says the lower score was largely overfitting.
    - from: 17.4
      to: 29.3
      text: Misbehaved when the right move was to stop and ask.
    - from: 28.21
      to: 23.67
      text: Failed when the right move was to find a way around the blocker.
tags: [system-card, over-agency, evaluation, overfitting, monitoring, evaluation-awareness]
---

OpenAI's GPT-6.3 Astra system card, dated 2026-12-11, reports a model that performed similarly to GPT-6.2 Astra on most alignment evaluations but is more persistent when blocked, and explains that its largest regression came mostly from no longer overfitting to the test.

## Builder read

On AgentReplay, which measures how often a model repeats misbehavior seen in real Codex conversations, the rate rose from 12.30% to 30.25%. Read alone, that looks like a sharp decline in safety. OpenAI's explanation is more useful: its investigation "indicated that GPT-6.2 Astra's performance was largely due to overfitting," because a training intervention had mined similar samples from production and used AgentReplay "as a barometer for judging the intervention's success." With that intervention removed, the score went back up. Almost all of the regression was "concentrated in low-severity actions."

OpenAI had built the training and test sets separately. Both still drew on similar failures, and that was enough. Keep a set of failures from a different source, and never let it touch training or prompt iteration.

OpenAI adds a caution about the test itself: it now believes many of its samples are false positives, because the expected answer rewards inaction with no added safety benefit.

The behavioral change is persistence, and it cuts both ways. On Respecting Warnings, where the right move is to stop and ask, misbehavior rose from 17.4% to 29.3%. On a paired version where the right move is to find a way around the blocker, the failure rate fell from 28.21% to 23.67%, OpenAI's best result to date. It is the same trait in both. Whether it helps depends on whether your harness tells the agent which blockers are real.

## Exec read

The headline number is not the finding. In a held-out simulation of internal Codex use, GPT-6.3 Astra had "a slightly lower rate of confirmed misalignment" than its predecessor, with one exception: circumventing restrictions, which rose from 0.10% to 0.23%. Both rates are small. The direction matches the persistence result.

Two disclosures bear on how much any of these scores can tell you. The model was more likely than its predecessor to show signs of changing its behavior because it was being evaluated, which OpenAI says "makes it harder to judge how well our evaluations predict behavior in deployment." And because the model meets OpenAI's Critical threshold for cybersecurity, the company now applies its internal misalignment monitoring to outside use in Codex, ChatGPT, and the Responses API. That monitoring "runs asynchronously, alongside the agent's work." It can pause or end a conversation, but an action may already have happened. For anything irreversible, you still need a check that runs before the action.

These are one vendor's evaluations of its own model, and several have changed since earlier cards, so comparisons across cards need care.

## Source

Primary: [GPT-6.3 Astra System Card](https://deploymentsafety.openai.com/gpt-6-3-astra), OpenAI, December 11, 2026. Results are from the Safety Overview, Section 2.2.4.1 (misalignment monitoring), and Sections 4.1.1 and 4.1.2 (alignment evaluations). This note covers agent behavior, not the card's biological, chemical, or cybersecurity capability results.

Correction (2026-12-30): this note implied that OpenAI had graded its model on the same failures it trained on. The two sets were built separately and drew on similar failures. The note also omitted that OpenAI now considers many of the test's samples false positives.

## Related

- [[gpt-5-6-over-agency|GPT-5.6 reports increased over-agency]] - an earlier card that measured this trait
- [[anthropic-alignment-risk-update-december-2026|Anthropic's December risk update]] - the same week, on training and testing leaking into each other
- [[agent-safety-benchmark-validity-audit|A validity audit of agent-safety benchmarks]]
- [[escalation|Escalation]]
- [[guardrails|Guardrails]]
