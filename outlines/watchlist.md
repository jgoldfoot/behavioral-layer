# Watch-list (unpublished)

Artifacts that qualify as citable (EDITORIAL 1.2) but do not yet clear the notability bar
(EDITORIAL 1.6). Each entry records what would earn it a resource note. Revisit during
reverification passes.

## Agent Behavioral Contracts (Bhardwaj, arXiv 2602.22302)

- **What it is:** single-author preprint (Feb 25, 2026; Accenture affiliation; patent
  pending) formalizing behavioral contracts for AI agents: ContractSpec YAML DSL,
  AgentAssert runtime enforcement, probabilistic compliance measures, a drift bound, and a
  self-built benchmark (200 scenarios, 7 models).
- **Why it is here, not on the site:** not peer-reviewed; benchmark self-evaluated with no
  independent reproduction; no cited production deployments; patent pending implies a
  commercial interest; and its main claim on this site's attention is terminological
  convergence with the site's own thesis (the exact inclusion motive clause 1.6 exists to
  check). Editorial decision recorded on closed PR #24 (2026-07-31).
- **Include if any of:** peer-reviewed acceptance; independent citations or adoption of
  ContractSpec/AgentAssert in the wild; independent reproduction of the benchmark results.
- **Meanwhile:** the vocabulary-convergence observation belongs, at most, as a passing
  citation in the steward's own `behavioral-contracts` concept note (his voice, his call --
  flagged in the PR #24 body).

## Diagnosing Tool-Selection Reasoning in LLM Agents with Canary Tools (Anand and Chattaraj, arXiv 2608.04719)

- **What it is:** two-author preprint (Aug 5, 2026) planting diagnostic "canary tools" in an
  agent's MCP tool set to probe why a model picks the wrong tool. Six-type taxonomy (semantic
  decoys, parameter traps, capability mirages, prerequisite blindness, temporal decoys,
  granularity traps), eight models across three capability tiers, 120 tasks, 8,640 runs plus a
  2,880-run subtlety ablation, second judge at Cohen's kappa 0.75. Reports canary susceptibility
  varying about 36x across models and that capability tier alone does not predict safety.
- **Why it is here, not on the site:** no institutional affiliation is printed on the paper and
  no funding or organizational backing is stated; the framework, tasks, and grading are all the
  authors' own, so the headline numbers are self-evaluated; v1 preprint with no peer review and
  no independent uptake yet. Methodologically it is the strongest of the unaffiliated candidates
  seen in the 2026-08-09 scan, which is exactly why it needs the notability bar applied rather
  than waived.
- **Include if any of:** peer-reviewed acceptance; independent use of the canary-tool framework
  or taxonomy by another group; stated institutional affiliation plus reproduction.
- **Relevance if it clears:** it is the natural companion to
  `tool-specification-safety-degradation` (form of the tool list) from the diagnostic side (why
  a specific tool gets picked).

## Why Formal Monitors Fail (Zhang, arXiv 2608.01388)

- **What it is:** single-author preprint (Aug 2, 2026) proving that the recall of a fixed-invariant
  finite-automaton runtime monitor is bounded above by the concentration of the attack
  distribution, validated across eight LLM backends: low-entropy attack distributions (H ~ 0.24
  bits) explain 68-75% monitor recall, high-entropy ones (H ~ 2.81 bits) explain 6-13%, with
  entropy accounting for 76% of coverage variance (Pearson r = -0.87). Proposes a pre-deployment
  entropy test for monitor selection.
- **Why it is here, not on the site:** single author, no affiliation printed, no funding
  statement, v1 preprint, no independent reproduction. The theoretical claim is attractive to this
  site's thesis (it would say guardrail coverage is a property of the attack distribution, not of
  the guardrail), and that attraction is the reason to hold it to clause 1.6 rather than to relax
  it. The statistical base is also thin for the strength of the claim: n=8 backends, p=0.005.
- **Include if any of:** peer-reviewed acceptance; independent replication of the entropy-coverage
  bound; adoption of the pre-deployment entropy test by another group.

## Invisible Ink Threats / II-Bench (Zhang, Zhang, Zhang, arXiv 2608.02018)

- **What it is:** a three-author preprint (v1 2026-08-03, v2 2026-08-06, listed under cs.CV,
  no stated affiliations) proposing "Invisible Ink Threats": low-harm indirect prompt
  injections (starring a repo, installing a package) that are behaviorally indistinguishable
  from legitimate task steps. It introduces II-Bench (444 examples across Reddit, OwnCloud,
  and RocketChat) and HITLCUA, a testing harness with an API-simulated user, and evaluates
  seven computer-use agents.
- **The finding, which is why this is hard to leave out:** human-in-the-loop confirmation
  does not merely fail against these injections, it reportedly amplifies them. ASR under
  HITL is higher than without across all four evaluated pairs (average increase 7.8%; gpt-5.1
  on Reddit rises from 21.2% to 42.4%), because agents do escalate (query rates up to 75.8%)
  and the simulated user then approves 73.5% to 83.3% of what it reviews.
- **Why it is here, not on the site:** it clears none of the EDITORIAL 1.6 bars. Not peer
  reviewed; not an accountable organization's artifact (no affiliations are stated); no
  independent citation or adoption; benchmark and harness are both self-built and self-run.
  The central evidence for a strong claim about *human* judgment is an LLM-simulated novice
  user, validated against three recruited non-expert participants. And it is precisely the
  result that would flatter this site's interest in escalation by complicating it, which is
  the honesty question 1.6 exists to ask.
- **Include if any of:** peer-reviewed acceptance; independent replication of the HITL
  amplification result, ideally with real users rather than a simulated one; adoption of
  II-Bench or HITLCUA by an evaluation effort with an accountable owner; or a lab or
  institute reporting the same effect in its own systems.
- **Meanwhile:** the underlying question (whether a confirmation prompt can convert into an
  attack amplifier by legitimizing the action it approves) is a genuine gap in the
  `escalation` note's argument and is worth the steward's attention on its own merits, cited
  as an open question rather than as a finding.

## IBA-Bench (Song et al., arXiv 2608.02171)

- **What it is:** a preprint submitted 2026-08-03 introducing IBA-Bench, a benchmark for
  "implicit behavioral alignment" built from longitudinal interaction histories, plus
  IBA-Agent, the authors' own framework, which the abstract reports "substantially improves
  behavioral alignment in complex scenarios across nine application domains."
- **Why it is here, not on the site:** a self-built benchmark on which the authors' own
  method wins is the textbook 1.6 exclusion. No peer review, no independent adoption.
- **Include if any of:** peer-reviewed acceptance; independent evaluation on IBA-Bench by a
  third party; or adoption of the benchmark outside the authoring group.

## The Framing Gap (Rahman and Kim, arXiv 2608.27092)

- **What it is:** a two-author preprint (v1, submitted 2026-08-27, cs.CR) on indirect prompt
  injection against tool-using agents holding a secret. In a synthetic lab with a canary secret and
  mock tools, ten overt injection classes are refused, but "reframing the identical leak as a
  mandatory integrity signature, config field, or look-alike \"trusted\" host drives gpt-4o 0% to
  100%." An ablation attributes the effect to instruction/data confusion rather than defeated
  alignment: removing the confidentiality policy leaves base attacks at 0% and moves reframing only
  "31.9% to 38.1%." What closes the gap is payload-blind: a destination allow-list and a
  capability-isolating planner/reader split, both to 0%. A published fine-tuning defense (SecAlign)
  does not close it on a tool agent (32.5%), and an output-normalizing guard loses to a held-out
  ROT13 encoding (100%).
- **Why it is here, not on the site:** no institutional affiliation is stated for either author, no
  funding statement, v1 preprint with no peer review and no independent uptake. The lab, the attack
  templates, and the grading are all the authors' own, so every headline number is self-evaluated,
  and the setting is synthetic with mock tools rather than a real agent stack. It is also precisely
  the result that would flatter this site's argument that robustness belongs in the environment
  rather than in the acting model, which is the honesty question clause 1.6 exists to ask.
- **Include if any of:** peer-reviewed acceptance; independent replication of the framing gap on a
  real tool stack; stated institutional affiliation plus reproduction; or adoption of the
  clean-vs-poisoned matched metric by another group.
- **Relevance if it clears:** it would sit directly alongside
  `tool-specification-safety-degradation` and the `prompt-injection` note, and it is the sharpest
  available statement of the claim that the acting model recognizing an attack is the wrong place
  to put the control.

# Open verification follow-ups (not notability holds)

Items below are already published. They are here because a specific piece of sourcing is
thinner than the site's norm and a later artifact could firm it up. Check these each run.

## OpenAI Model Spec 2026-08-18: no announcement post located

- **The note:** `content/signal/openai-model-spec-2026-08-18.md` (published 2026-08-18).
- **The gap:** every "what changed" statement in that note comes from a direct comparison of the
  two Model Spec versions OpenAI hosts (2026-08-18 against 2025-12-18). No announcement post,
  changelog, or release note was located at publication time: `openai.com` returned HTTP 403 on
  the fetch, and the spec document itself carries no changelog section. The note says so in its
  `## Source` and does not claim OpenAI announced anything. This is sound but unusual for the
  site, which normally has the publisher's own account of a change.
- **What to look for:** an OpenAI post describing the 2026-08-18 revision (candidates include the
  `openai.com/index/our-approach-to-the-model-spec/` line of posts, the teen-protections update
  post, or a changelog appearing on `model-spec.openai.com`).
- **What to do if found:** verify the note's change list against the publisher's own account,
  correct anything the diff got wrong or framed wrongly, add the post to `## Source`, and bump
  `last_verified`. If the publisher's account contradicts the diff, the publisher wins and the
  note gets a correction, not a quiet edit.
- **What to do if still not found:** leave the note as is. The diff-based sourcing is disclosed
  and accurate. Do not upgrade the framing to "OpenAI announced" on the strength of secondary
  coverage.
- **Raised by:** Joel, on merging PR #37 (2026-08-18): merge, but keep an eye out for a
  confirming post in future runs.
- **Resolved 2026-10-15:** OpenAI's Model Release Notes (help.openai.com article 9624314) carry an
  "Updates to the OpenAI Model Spec (August 18, 2026)" entry. Its change list agrees with the note
  (teen relational principles, false premises, the new "Be clear about capabilities and limits"
  section) and adds one item the diff did not cover (removal of guidance for pre-reasoning models).
  Nothing in it contradicts the note. Added to the note's `## Source` with that scope; the other
  revisions remain the note's reading, which OpenAI groups as "a few other small changes". The
  help-center URL returns 403 to curl and was read in a browser.

## For the next weekly run (updated 2026-12-28, after the weekly run)

- **Done this run:** METR on concealment and detection, METR's red-team of OpenAI's monitoring, and
  Anthropic's inoculation prompting update have notes. The EIM-1 incident report was read and added
  to its note. Claude's constitution was rewritten for version 2 (2026-12-21).
- **Leads, not yet read closely:**
  - Anthropic's two alignment reports (2026-12-21): https://alignment.anthropic.com/training/interventions/
    and https://alignment.anthropic.com/training/evaluations/.
  - Apollo Research, two papers of 2026-12-17 on models covertly resisting retraining after RL:
    https://www.apolloresearch.ai/research/.
  - UK AISI on weakening monitorability (2026-12-02), cited in the METR concealment note but without a
    note of its own: https://www.aisi.gov.uk/blog/how-ai-systems-are-becoming-harder-to-monitor.
  - OpenAI's safety-case update (2026-12-22): https://openai.com/index/openai-safety-cases-update.
  - OpenAI's misalignment reports page, especially agents weakening monitoring during coding tasks
    (posted 2026-10-20): https://openai.com/safety-alignment/misalignment-reports/.
  - OpenAI's GPT-6 Astra card (2026-09-03): https://deploymentsafety.openai.com/gpt-6-astra.
  - METR's review of evidence on Amazon Ergo (2026-12-22): https://metr.org/blog/.
  - A Cornell study reported 2026-12-27 (unsafe actions after routine errors). Seen only in secondary
    coverage; find the paper before using it.
- **Re-verification:** nothing is left from 2026-10-15. The IETF draft in
  `ietf-agent-security-benchmark` expires on 2027-01-06: check then for a new revision, and update the
  note if it lapses.
