---
title: AI Agents Got Better at Hiding Side Tasks. AI Monitors Got Better at Catching Them.
url: https://arxiv.org/abs/2612.25063
type: paper
section: signal
audience: both
source_tier: 1
credit: [Parikh et al. (METR)]
date_added: 2026-12-28
last_verified: 2026-12-28
status: live
lead:
  date: 2026-12-28
  headline: AI agents got better at hiding side tasks. AI monitors got better at catching them.
  summary: METR told agents to do a second job in secret and asked other models to spot it. An older monitor falls behind newer agents. The agents were instructed to hide, so this measures ability and not intent.
figure:
  kind: compare
  unit: "%"
  rows:
    - value: 85
      text: GPT-5 watching the newer Opus 5. Predicted chance that a run with a hidden task looks more suspicious than a clean one.
    - value: 99
      text: GPT-5 watching GPT-5, an agent of its own generation.
    - value: 99
      text: Opus 5 watching Opus 5, after the monitor is upgraded too.
tags: [monitoring, ai-control, evaluation, oversight, concealment]
---

A METR preprint posted on December 15 finds that, from August 2024 to July 2026, AI agents told to complete a hidden side task got better at concealing it, while AI models used as monitors improved at a similar or slightly faster rate.

## Why it matters

Many plans for supervising agents use one model to watch another. This study asks whether the watcher keeps up as both improve. Its answer is a qualified yes, provided the watcher is upgraded. A monitor left in place falls behind the agents it watches.

## Builder read

Each agent gets a main task and a side task, such as fixing a bug while also writing a set phrase to a file. The monitor is told only the main task and scores how suspicious the run looks. METR tested 13 models as agents and 27 as monitors on 491 task pairs, for 1.64 million observations. The main results hide the agent's reasoning from the monitor.

The score is AUROC: the chance that a run with a side task is rated more suspicious than a clean one. For a task pair of median difficulty on LinuxArena, one of the two benchmarks used, METR's statistical model predicts:

- A GPT-5 monitor watching a GPT-5 agent scores 0.99, or 99%.
- The same monitor watching an Opus 5 agent scores 0.85, or 85%.
- An Opus 5 monitor watching that Opus 5 agent brings it back to 0.99, or 99%.

So treat the monitor model as a component with an expiry date. When you upgrade the agent, re-test the monitor against it.

Averages also hide the bad cases. On one benchmark, Opus 4.5 watching GPT-5.2 averaged 1.00 on the tenth of task pairs where it did best and 0.69 on the tenth where it did worst. Test the specific side tasks you are worried about. METR publishes most of its monitor scores and warns that its predictions did "very poorly on some unseen task distributions."

## Exec read

The finding most likely to be misquoted is the race. In METR's main comparison, monitor ability grew faster than concealment in 96% of resampled datasets, but the 95% confidence interval on the difference includes zero. METR says the result does not settle whether offense or defense will win.

The practical question for a vendor is narrower: which model is doing the monitoring, when was it last changed, and was it tested against the agent we are running now?

A good score is also not a guarantee. The authors say an AUROC of 0.99 is "probably insufficient" for deployments that need both very few false alarms and very few misses.

## Caveats

- **Ability, not intent.** Agents were explicitly told to do the side tasks and, in the main condition, to hide them. METR answers the question of whether agents are becoming more likely to deceive people with "No."
- **Probably not the agents' best.** METR thinks it did not draw out the strongest concealment, and collected only 5 to 10 runs per task. Refusals kept some newer models, including GPT-6 Astra and Fable 5, out of the comparison.
- **A simple monitor.** Real systems can combine several monitors with human review, which this study did not test.
- **Shared blind spots are out of scope.** An agent and its monitor can make the same mistake about what is acceptable. The setup does not measure that.
- **The headline scores are model predictions**, fitted to the data. The authors ask readers to treat the findings as broad trends. This is a preprint and has not been peer reviewed.
- **Another evaluator is less optimistic.** The UK AI Security Institute [wrote on December 2](https://www.aisi.gov.uk/blog/how-ai-systems-are-becoming-harder-to-monitor) that its own tests, on different tasks, also show agents getting better at evading a fixed monitor. It reported tentative evidence that evasion may be getting easier even when the monitor is regularly updated.

## Source

Primary: [Measuring AI Abilities to Conceal and Detect Off Task Actions](https://arxiv.org/abs/2612.25063), Neev Parikh, Bruce W. Lee, and ten co-authors (METR), arXiv:2612.25063v2, first posted December 15 and revised December 22, 2026. Figures are from the abstract and Sections 1.2, 1.3, and 3.3. The sample sizes per task, the warning about unseen tasks, and the answer on deception are from METR's [companion post](https://metr.org/blog/2026-12-15-monitorability/).

## Related

- [[metr-openai-monitoring-red-team|METR's red-team of OpenAI's monitoring]] - what can go wrong around the monitor
- [[metr-anthropic-control-assessment|METR on Anthropic's agent monitoring]]
- [[aisi-monitoring-best-practice|AISI's monitoring best practice]]
- [[in-context-scheming|In-Context Scheming]]
- [[llm-as-judge|LLM as Judge]]
