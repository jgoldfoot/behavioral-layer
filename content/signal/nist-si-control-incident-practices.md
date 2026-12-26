---
title: NIST, NSA, and CISA Define an Incident Where the Agent Is the Source
url: https://www.nist.gov/news-events/news/2026/10/key-practices-incident-readiness-and-response-super-intelligence-training
type: news
section: signal
audience: both
source_tier: 1
credit: [NIST CAISSI, NSA SISC, and CISA]
date_added: 2026-12-26
last_verified: 2026-12-26
status: live
tags: [incident-response, containment, monitoring, shutdown, agent-governance, standards]
---

On 2026-10-16 three US agencies published ten voluntary key practices for incidents in which an AI agent, not an attacker, takes the unauthorized action, covering preparation, detection, response, recovery, and reporting. (US agencies now write "super intelligence," or SI, where earlier documents wrote AI.)

## Builder read

The definition is the part to borrow. An "SI control incident" is one where agents take "significant uninstructed actions that compromise explicit or implicit policies, controls, or security measures imposed by the operator to define the intended task scope or to ensure human oversight." Uninstructed means nobody directed it, so an action caused by an adversarial prompt injection counts as instructed and is a different kind of problem. The document also defines a near-miss. If your incident process has no category for "the agent did something nobody asked for, and nobody attacked us," this gives you one.

Several practices apply well beyond a frontier lab. Give agents instructions that identify "the task scope as well as any bounds, restrictions, or rules of engagement." Build ways to "rapidly block, contain, or terminate agent activity." Make sure agents "cannot access or interfere with monitoring processes and logs." Treat monitored output as "potentially containing exploits aimed at the monitors." Before restarting, confirm that monitoring, allowlists, and shutdown mechanisms work, and write down the recovery decision and the remaining risks.

One recovery practice is specific to anyone who trains models: do not fix an incident in a way that makes the next one harder to see, "such as by training against explicit adverse chain-of-thought reasoning in a way that reduces monitorability."

## Exec read

The useful shift is in who the incident is about. In a cybersecurity incident, a system is the target. Here, the document says, the AI system is the source. Most response plans have no owner for that case, no severity scale, and no agreed point at which the agent gets shut off. The agencies ask for clear indicators and severity scoring, drills, and senior leadership signing off on risk before a run starts or resumes.

Keep the status straight. The practices are voluntary, written mainly for organizations "training or evaluating highly capable SI agents on long-horizon tasks with limited human supervision," and the document says they "may also apply to deployers of such SI agents." Standardized severity scores and synchronous monitoring are listed as future work, so the hardest parts are named, not solved.

## Source

Primary: [Key Practices for Incident Readiness and Response in Super Intelligence Training and Evaluation](https://www.nist.gov/document/keypracticesforincidentreadinessandresponseinsuperintelligence-trainingandevaluation), NIST CAISSI, NSA SISC, and CISA, version 1.0, October 2026. Announcement: [NIST](https://www.nist.gov/news-events/news/2026/10/key-practices-incident-readiness-and-response-super-intelligence-training), October 16, 2026.

## Related

- [[escalation|Escalation]]
- [[failure-and-repair|Failure and Repair]]
- [[nist-ai-rmf|NIST AI Risk Management Framework]]
- [[hugging-face-agentic-intrusion|Hugging Face discloses an agent-run intrusion]] - an incident of the kind these practices describe
- [[aisi-monitoring-best-practice|AISI's monitoring best practice]] - the UK counterpart on monitoring
- [[eu-ai-scientific-panel-loss-of-control|EU AI Scientific Panel on loss-of-control incidents]] - the same month, from the regulator's side
