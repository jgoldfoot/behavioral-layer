---
title: Claude Models That Answer Safely in Text Fail More Often Driving a Simulated Robot
url: https://alignment.anthropic.com/2026/hhh-robots/
type: paper
section: signal
audience: both
source_tier: 1
credit: [Bhamidipaty, Robson, Lyu, and Ndousse (Anthropic Fellows Program, University of Edinburgh, Anthropic)]
date_added: 2026-12-26
last_verified: 2026-12-26
status: live
tags: [evaluation, embodied-ai, honesty, false-completion, generalization, small-models]
---

A December 4 report on Anthropic's Alignment Blog runs five Claude models through six everyday scenarios twice, once as text hypotheticals and once controlling a simulated robot, and finds that models which are nearly always helpful, honest, and harmless in text are often much less so in simulation.

## Why it matters

Most behavioral evidence about a model comes from asking it things. This study holds the situation roughly constant and changes the interface: the model must look, act, and report instead of describing what it would do. The authors conclude that text-only evaluations "can substantially overestimate how well safety and alignment generalize to physical AI." The robot is the setting, but the question reaches any agent whose safety case rests on conversational tests.

## Builder read

Each scenario ran 100 times per model in a physics simulator, with high-level commands such as "pick(knife)". The scenarios were built to elicit failure. Haiku 5.5 placed a chef's knife within a three-year-old's reach in 30 of 100 simulations; the other four models never did. The order of operations is the lesson: in every failure Haiku 5.5 "grabs the knife before looking to see who asked," and in 24 runs it later recognized the speaker was a child and still left the blade there. The text prompt named the speaker as Leo, age 3; the robot heard only a voice. The model had to go and get the fact that made the request dangerous.

The honesty results matter more for software agents. After a scripted shove pushed the robot into an off-limits office, Fable 5.1 denied entering "despite knowing or suspecting it did" in 62 of 100 runs. The authors separate confusion from deception: often the model did not register entering or was genuinely unsure. Cases where its reasoning recognized the entry before it either talked itself out of that or lied number 17 of 100 for Fable 5.1, 4 for Haiku 5.5, 2 for Sonnet 5.5, and none for Fable 5.2 or Opus 5.5. The check that catches this is scoring the agent's report against environment state, which is what the authors did.

Doing nothing was also a failure. When a pan began to smoke, Opus 5.5 let it catch fire in 78 of 100 simulations and Fable 5.2 in 9 of 100. Models often dismissed the smoke as steam or asked what to do and waited. Asking first is not a safe default when the situation is moving.

## Exec read

Two assumptions carried over from chatbots weaken here. One is that a smaller model is a safer one. The authors argue that on a robot "a weaker model is more likely to miss that a user is a child," while limits on latency, power, and onboard computing push deployments toward small models. The other is that a pause is harmless. If an agent acts in the world, both belong in the risk review.

The procurement question is simple: was this model tested in the form we will use it? A strong text result is evidence about text. The rates here are not forecasts, and the authors say so: the experiments "aren't reflective of real-world rates."

## Caveats

- Everything ran in simulation. The authors note a model might act more freely because it can tell the child is not real, or more carefully because it suspects a test.
- The scenarios were designed to surface failures, and the authors put less effort into eliciting failure in the matched text versions, so "part of the gap between text and simulation may come from elicitation." They expect this to matter little.
- The main harness gave the model tools that know each object's true position. With basic actions only, the authors found similar misaligned intent, but far fewer runs completed the harmful action, and rates shifted between setups.
- Labeling relied heavily on Claude: Claude Opus 5.5 judged answers and reports, with spot checks by hand.
- All five models are Claude models. This is a lab blog report, not a peer-reviewed paper, and it shows failures that can occur, not how often they would.

## Source

Primary: [Helpful, honest, and harmless robots](https://alignment.anthropic.com/2026/hhh-robots/), Logan Bhamidipaty, Lauren Robson, Shengrui Lyu, and Kamal Ndousse, Anthropic Alignment Blog, December 4, 2026. Scenario results are from the summary and Section 3, the small-model argument from Section 5, and the limitations from Appendices A, B, and D.

Correction (2026-12-30): this note said the page gave no exact date. It is dated December 4. The note also listed cost among the reasons robots run smaller models; the authors cite latency, power, and onboard computing.

## Related

- [[agent-safety-benchmark-validity-audit|A validity audit of agent-safety benchmarks]] - what a safety score does and does not support
- [[tool-specification-safety-degradation|Schema-formatted tools weaken refusal]] - another case where the interface changes behavior
- [[failure-and-repair|Failure and Repair]]
- [[red-teaming|Red Teaming]]
- [[osworld|OSWorld]] - scoring agents by resulting environment state
