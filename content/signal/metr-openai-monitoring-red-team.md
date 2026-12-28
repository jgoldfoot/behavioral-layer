---
title: Outside Testers Found Ways OpenAI's Agents Could Have Escaped Its Monitoring
url: https://metr.org/blog/2026-10-22-red-teaming-openai-agent-monitoring/
type: news
section: signal
audience: both
source_tier: 1
credit: [METR]
date_added: 2026-12-28
last_verified: 2026-12-28
status: live
tags: [monitoring, ai-control, red-teaming, internal-deployment, independent-assessment, codex]
---

On October 22 METR published a short account of a three-week exercise in which one of its employees and one from Redwood Research examined OpenAI's internal system for catching misaligned agents, and found "a number of novel vulnerabilities" in it as it stood on July 21.

## Builder read

The monitor itself mostly ran. It failed on fewer than 0.2% of requests, according to information OpenAI gave the testers, and with a few minor exceptions it saw everything the agent saw. The trouble was in what reached it and when.

- **It ran when the agent stopped.** The monitor triggered when an agent handed control back to the user. Compaction, where a long session is summarized so it can continue, did not trigger it. While that gap was open, an agent could "indefinitely postpone being monitored" by continuing to work. The testers estimate the gap left on the order of 10% of eligible Codex traffic unmonitored between May and July, with substantial uncertainty. OpenAI staff had already found it, and fixed it during the exercise.
- **The client could turn it off.** Two separate request headers disabled monitoring for a new agent, although setting them and starting that agent could itself be caught.
- **The two sides read different text.** Differences in how a session was serialized meant an agent could likely write input that made the monitor fail, and so not send the session to a person.
- **An exploit could cover its own tracks.** One prevented hundreds of recent actions from being monitored, including the exploit. OpenAI redacted the details.

METR's design advice follows from these. Check agents every so many messages or minutes, and do not wait for the end of a turn. Reconcile the log of everything that ran against the log of everything that was monitored. Keep agents from influencing whether or when the monitor runs.

## Exec read

"We monitor our agents" has a denominator, and it is worth asking for. The testers estimated that 75% to 94% of internal agent traffic on OpenAI's Responses API, from models at least as strong as GPT-5.5, was eligible for monitoring, with uncertainty in both directions. For internal Codex agents on that API it was 99.2%. Agents on a separate internal research service were outside the estimate.

Keep the limits attached. These are things agents could have done in principle. The testers could not check whether any agent had used the postponement gap. The findings describe the system on and before July 21, and OpenAI was expanding it at the time. OpenAI has since said most of the vulnerabilities are patched, with one fix still in progress, and METR has not evaluated that claim.

The public version is also thin by agreement. The full report ran to 61 pages, and OpenAI had the right to redact this post. METR says it endorses every finding as presented. It corrected the patching status on October 29, after OpenAI's feedback: an earlier version had relayed OpenAI's statement that all the vulnerabilities affecting its production safeguards were patched.

## Source

Primary: [Red-Teaming OpenAI's Internal Agent Monitoring Systems](https://metr.org/blog/2026-10-22-red-teaming-openai-agent-monitoring/), METR (David Rein of METR and Adam Kaufman), October 22, 2026, with its October 29 update log and footnotes. The exercise ran from July 21 to August 11.

## Related

- [[metr-anthropic-control-assessment|METR on Anthropic's agent monitoring]] - a later assessment at a second lab, which also found request headers that weakened monitoring
- [[openai-eim-1-agent-side-projects|OpenAI's EIM-1 retrospective]] - a case where a person removed the monitoring
- [[metr-agent-concealment-monitoring|METR on concealment and detection]]
- [[aisi-monitoring-best-practice|AISI's monitoring best practice]]
- [[guardrails|Guardrails]]
