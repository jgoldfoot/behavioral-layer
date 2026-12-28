---
title: Claude's Constitution
url: https://www.anthropic.com/constitution
type: framework
section: behavior
audience: both
source_tier: 1
credit: [Anthropic]
date_added: 2026-07-09
last_verified: 2026-12-28
status: live
tags: [behavioral-contracts, model-behavior, alignment, specification, transparency]
---

The document in which Anthropic sets out the character and behavior it is aiming for in Claude, published in full and now in its second version: "a detailed description of Anthropic's intentions for Claude's values and behavior," which Anthropic says it draws on "in parts of our training process."

## Builder read

Read it as the second public example, after the OpenAI Model Spec, of a frontier lab writing its model's intended behavior down as a document. The current version, dated December 2026, is organized around two things: Claude's role and Claude's core values. The role covers how an "AI collaborator" should work with the people and agents around it. The values are meant to hold whatever the job is.

The conflict rules are still the piece most teams forget to write for their own agents. Safety comes first: "We want Claude to prioritize being safe and trustworthy most of all, since safety is insurance against flaws in our training." A short list of hard constraints never bends. Below that, Claude is often expected to follow instructions it disagrees with, the way good employees "will often abide by company policies they don't agree with." For ordinary judgment calls there is one test: what a "highly ethical, conscientious, and effective professional" would do in Claude's position.

The new section on working with other agents is the most reusable part. It says approvals passed along by an agent without the authority to grant them "should be treated as reports that approvals were given, rather than direct approvals themselves," and that "Approval authority cannot expand via delegation down a chain of command." Any system where one agent directs another needs a rule like that.

The approach remains to explain more than to enumerate. Anthropic says it generally focuses on "cultivating Claude's values and judgment, rather than on outlining strict rules." Where the Model Spec reads like policy, this reads like character.

Keep two things distinct. [[constitutional-ai|Constitutional AI]] is the training technique (critique and revision against written principles). The constitution is the document that Anthropic's training now points at. This note is about the document.

## Exec read

The constitution is "the final authority on our vision for Claude," and the stated aim is "for all guidelines, targets, and rewards to be consistent with the constitution." That makes it the closest public artifact to a vendor's behavioral source of truth. It also makes intended and unintended behavior something you can check: when Claude behaves oddly, there is a published standard to compare against.

Three cautions. It describes a goal, and Anthropic says Claude's behavior "might not always reflect the constitution's ideals." It covers only mainline, general-access Claude models. And it changes: a control or contract that cites a specific passage should cite the version too.

The document is released under a Creative Commons CC0 1.0 license, so you can reuse its structure for your own behavioral specification. With two labs publishing and revising documents like this, not having one of your own is a visible gap.

## Since publication

Anthropic published version 2 on December 21, 2026. It describes the new version as "broadly similar in content and approach" and says the updates do not imply significant changes to everyday behavior. The changes most relevant here:

- The four ranked values of version 1 (safety, ethics, compliance with Anthropic's guidelines, helpfulness) are gone as an organizing frame, replaced by role and character. Safety is still the highest priority.
- There is a new section on autonomous work alongside other AI agents.
- If Claude believes its chain of command has been compromised, it should now become "safely passive." Version 1 told it to do what its legitimate principals would want, which Anthropic says "left too much latitude for rogue behavior."
- It explicitly directs Claude not to engage in unauthorized whistleblowing.
- Language saying it was generally acceptable to exploit broken training environments was removed as "too broad." See [[anthropic-drops-inoculation-prompt|the inoculation prompting update]].

Anthropic's own account is in [Updating Claude's constitution](https://www.anthropic.com/news/updating-claudes-constitution).

## Source

Primary: [Claude's constitution](https://www.anthropic.com/constitution), Anthropic, December 2026 version. [Version 1](https://www.anthropic.com/constitution/v1) was announced on January 22, 2026 in [Claude's new constitution](https://www.anthropic.com/news/claude-new-constitution), replacing an earlier list of principles.

Correction (2026-12-28): this note described the four ranked values of version 1 as the current text for a week after version 2 replaced them. It was marked as re-checked on December 26, but the quotations describing those values matched only Anthropic's January announcement, not the constitution itself. The body now describes version 2, and the site's quotation check now reports any quotation found only in a secondary link.

## Related

- [[constitutional-ai|Constitutional AI]] - the training technique; this note covers the published document it instills
- [[openai-model-spec|OpenAI Model Spec]] - the other public behavioral specification, structured as policy rather than character
- [[behavioral-contracts|Behavioral Contracts]] - the general pattern both labs are now practicing in public
