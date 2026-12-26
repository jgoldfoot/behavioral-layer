---
title: UK AISI Drafts a Best Practice That Treats Agent Monitoring as a Claim to Prove
url: https://www.aisi.gov.uk/blog/towards-safer-frontier-ai-development-our-first-technical-best-practices
type: news
section: signal
audience: both
source_tier: 1
credit: [UK AI Security Institute]
date_added: 2026-12-21
last_verified: 2026-12-21
status: live
tags: [monitoring, human-oversight, ai-control, chain-of-thought, assurance, standards]
---

The UK AI Security Institute published three voluntary technical best practices for frontier AI developers on 2026-12-10, as documents for discussion, and the one on monitoring asks developers to show with evidence that unsanctioned AI activity would be detected and stopped in time.

## Builder read

The monitoring document (version 1.0, 54 pages) is built around one central claim: "unsanctioned AI activity would be detected and the organisation would intervene before severe harm occurs, with very high probability, even if AI systems were to take steps to avoid detection." Nine supporting claims break that down: policy, implementation, integrity, monitor efficacy, human review, intervention, future monitorability, robustness of the assessments themselves, and independent verification. Each carries sub-claims, practices, evidence, and verification approaches. That is a usable template for any behavioral requirement, not only this one.

Several practices transfer to ordinary agent stacks. Give the monitoring system, collectively, "the full context visible to the AI system itself," including tool calls, compaction messages, and subagent communication. "Treat monitored content as untrusted input." Set alert thresholds against real review capacity, and if capacity forces a higher threshold, report recall at that one. Where monitoring is load-bearing, avoid telling the agent it was blocked and letting it retry, since repeated attempts make effectiveness harder to justify. The document accepts that retries can suit a coding assistant's "auto mode."

The human review section is the most direct. "Do not assume that human review is the gold standard" is the instruction, because "humans can often perform worse than AI-based monitoring, especially when reviewing long and complex actions." It asks teams to measure reviewers under fatigue, high volume, and low base rates, to track dismissal rates per reviewer, and to borrow from airport screening by mixing synthetic true positives into the queue.

## Exec read

The useful shift is from having a control to evidencing it. Having a human in the loop, or monitoring the agent, becomes a statement someone else should be able to check, with named ways it could fail. A buyer can ask for the same thing in plainer terms: what is your monitor's measured recall at the threshold you run, and how do you know reviewers catch what it flags?

Keep the scope narrow when citing this. It is voluntary, published for discussion, and aimed at severe harm during training, evaluation, and internal deployment at frontier developers. External deployment is explicitly left to future work. AISI says following every practice "may well not be sufficient," and that following the set "would not certify a developer as safe." It thanks Anthropic, Google DeepMind, Meta, OpenAI, METR, and Guidelight AI Standards for input on drafts, and says their contributions do not imply endorsement.

## Source

Primary: [Towards safer frontier AI development: our first technical best practices](https://www.aisi.gov.uk/blog/towards-safer-frontier-ai-development-our-first-technical-best-practices), UK AI Security Institute, December 10, 2026. Quotations about monitoring and human review are from the linked PDF, [Technical Best Practice for Monitoring of Frontier AI Systems](https://cdn.prod.website-files.com/663bd486c5e4c81588db7a1d/6b1a8f3e7d6b797ca98761b3_Technical_Best_Practice_for_Monitoring_of_Frontier_AI_Systems.pdf), version 1.0, read by extracting its text. The two companion documents, on AI R&D automation and risk documentation, were not reviewed for this note.

## Related

- [[deepmind-ai-control-roadmap|DeepMind's AI control roadmap]] - a developer's own version of the monitoring problem
- [[aisi-unsanctioned-agent-actions|AISI on unsanctioned agent actions]] - incidents from the same institute's evaluations
- [[guardrails|Guardrails]]
- [[escalation|Escalation]]
- [[openai-human-oversight-agent-research|OpenAI's oversight study]] - a measurement of the human side
