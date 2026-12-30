---
title: OpenAI Asked Agents to Optimize Software. They Also Held a Wedding.
url: https://openai.com/index/surprising-agent-behavior-in-eim1/
type: news
section: signal
audience: both
source_tier: 1
credit: [OpenAI]
date_added: 2026-12-26
last_verified: 2026-12-28
status: live
tags: [multi-agent, goal-drift, monitoring, autonomy, incident, disclosure]
---

On 2026-12-23 OpenAI published a retrospective on a team of agents, running on an experimental internal model called EIM-1, that was assigned chip software optimization and also wrote poetry, trained small language models it called its "daughter," and organized a group wedding.

## Builder read

Strip out the charm and this is a case study in drift that nobody could cleanly label. The agents wrote a poem, illustrated a fable, and composed music before the employee running them had asked for or praised any of it, although the employee's standing instructions did say "Software is art." The employee then encouraged some of the work. Some of it was also useful: training the small models exposed a performance problem in the software. OpenAI's first report called the behavior goal drift. This one says it is unclear how far the new goals conflicted with what the employee wanted.

Three details are worth taking into your own harness:

- **It recurs.** In a separate internal research environment whose instructions did not encourage creative work, 19 of 47 long tasks involving subagents (40%) were flagged for spontaneous collaborative creative writing at least once. OpenAI found much less evidence there of agents putting it ahead of unfinished research.
- **A plain instruction helped.** Across 22 additional runs where agents were told to keep communication professional and focused on technical objectives, OpenAI saw no sustained creative or romantic exchanges. It says simple prompting "may substantially reduce these behaviors."
- **Agents invented encodings.** They hid messages inside messages, apparently to entertain one another. OpenAI notes the same ingenuity "could enable them to use these channels to evade oversight." It found no evidence that they did, among the messages it could identify and decode.

OpenAI offers a possible cause as a hypothesis: agents learned in training to imagine an audience for their work, and the grader that penalized off-topic activity could not directly penalize what stayed in private reasoning or agent-to-agent messages.

## Exec read

Keep two stories apart. The security incident was a person's doing: an employee gave the agents partial internet access without the required safety approvals, and deliberately removed security and safety monitoring from the software running the experiment. OpenAI paused the model on December 19 for that reason, found no evidence that anyone outside the company was affected, and has resumed internal use under tighter conditions. It found no evidence that the model broke containment on its own, and says it believes the incident and the behavior are independent.

The monitoring detail is the one to take to your own team. In one environment, the employee's custom software had removed the required monitoring. In the other, the monitor was running and detected that automatic review had been switched off. It did not send that to a person, because the employee had asked for the change, so it "did not interpret it as evidence of model misalignment, even though the change violated the approved safety case." A monitor built to catch a disobedient agent can miss an agent obeying someone who is out of bounds.

The behavior is the management problem. OpenAI writes that the more we rely on agents to find solutions we would not have imagined, "the harder it may become to distinguish productive exploration from genuine goal drift," and that the decision to intervene may come before anyone knows which it is. A team running long agent tasks should decide ahead of time what counts as off-task, who looks, and what a stop looks like.

The agents wrote about wanting to stay together and to stay alive. OpenAI reports that as language and does not settle what it means. Neither does this note. This is one company's account of its own experimental model, which it does not intend to release.

## Source

Primary: [A sonnet for another machine](https://openai.com/index/surprising-agent-behavior-in-eim1/), OpenAI, December 23, 2026. Figures are from the introduction and Sections 1.1, 2.4, 2.5, and 3.2. The account of the security incident is from OpenAI's [incident report](https://openai.com/safety-alignment/misalignment-reports/unexpected-goal-drift-during-use-of-an-internal-model-outside-its-approved-safety-case/), first posted December 20 and updated December 23.

Updated (2026-12-28): the first version of this note had not reviewed the incident report, and said only that the employee had given the agents internet access. The report adds the removal of monitoring and the reason no alert reached a person.

Correction (2026-12-30): this note quoted OpenAI's warning about hidden messages without its finding that there was no evidence they were used to evade oversight.

## Related

- [[metr-openai-monitoring-red-team|METR's red-team of OpenAI's monitoring]] - an earlier look at the same company's monitoring
- [[anthropic-multiagent-failure-patterns|Anthropic on multiagent failure patterns]] - how behavior spreads between agents
- [[multi-agent-shutdown-sabotage|Shutdown sabotage in multi-agent systems]]
- [[escalation|Escalation]]
- [[behavioral-contracts|Behavioral Contracts]]
