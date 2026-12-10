---
id: keynote-behind-the-scenes
icon: Clapperboard
order: 10
date: 2026-12-15
readTime: 6 min read
---

# Behind the scenes: a keynote built by agents in six days

On November 27, 2026, I delivered the opening keynote at /dev/mtl in Montreal. It was titled “From Code to Decision-Making: Are Developers the Pioneers of AI?”

The previous articles in this series explore its themes, from writing code to organizing decision-making.

I thought it would also be worthwhile to document how this presentation was built. It is itself a practical example of the methods I describe throughout this series.

I set the direction, defined the constraints, reviewed the results on screen and made the decisions. The agents handled the development, integration and much of the verification.

## A presentation that became an application

Rather than producing a set of slides, I had a dedicated web application built for the presentation.

The result is available on the [keynote website](https://dev-mtl-keynote-2026.sent-tech.ca).

The presentation includes:

- Content fully available in French and English.
- A conventional presentation mode and an immersive 3D environment.
- Narration synthesized from my own voice.
- Animations synchronized with the text and narration.
- Short and long presentation formats.
- An offline-capable player and PDF exports.
- A remote control system with a teleprompter and projection screen.

The published version allows visitors to browse the chapters freely or follow the narration. An on-screen notice indicates when the voice is synthetic.

Behind this interface is a software repository with its source files, editing tools, conventions and automated tests.

It is therefore more than an AI-generated document. It is a small software product, with requirements for maintenance, consistency and delivery.

## An orchestrating session and its sub-agents

I organized development around a Claude Code session responsible for orchestrating the work.

This session delegated tasks to Claude sub-agents, primarily Fable 5.2 and Opus 5.5. It also called on Gemini models through execution lanes named Carbon, Neon and Hydrogen, managed by my h2a tooling.

The advantage of this arrangement is that I do not need to oversee every workstream directly. The orchestrating session maintains the overall context and ensures that the different workstreams converge.

My involvement focused primarily on defining the expected outcome, making technical trade-offs and validating the visual results.

Visual validation remains important. An automated test can verify that an animation is triggered, but it cannot guarantee that the animation is effective in explaining a concept.

## The conventions imposed on the agents

Parallel development requires shared rules. For this presentation, I established the following conventions in particular:

- A shared lock to serialize builds and verification procedures.
- Conditional continuous integration based on the files modified since the last deployment.
- A build environment limited to Node.js and native binaries.
- Self-contained HTML slides, with no cross-origin resource loading at runtime.
- Strict separation between public source files and private material.

The reference recordings of my voice, in particular, remain outside the public repository.

The site is built separately before replacing the previous version. Publication is conditional on successful automated checks.

These conventions are part of the agents' working context. I therefore do not need to restate them systematically in my instructions.

## What I was able to measure

### Development activity

The public repository contains 289 commits on its main branch from November 22 to November 27, 2026, Montreal time.

The README, written on the afternoon of November 27, reported 268 commits. The remaining 21 were recorded later that day.

These six days represent a window of repository activity, not a comprehensive measurement of design time.

The commit count provides an indication of development activity. It does not directly measure the quality of the result, productivity or human time saved.

### Token consumption

I also used local Claude Code transcripts to measure token consumption.

The November 27 analysis covers 103 files spanning the orchestrating session and its sub-agents. Messages were deduplicated by identifier.

| Metric | Value |
|---|---:|
| Cumulative token volume | 3.05 billion |
| Share of cache reads | 97.5% |
| Output tokens generated | 10.7 million |

The distinction between cumulative tokens and generated tokens is important. Most of the volume comes from repeatedly reading previously cached context.

This measurement remains partial. It covers neither the Gemini lanes nor the calls to Mistral Voxtral for speech synthesis.

It therefore does not provide a complete financial assessment of the project. I also have no comparative measurement of what building the presentation without agents would have required.

## Lessons learned

### Voice is a workstream in its own right

The initial synthetic narration contained hesitations and variations in vocal tone between chapters.

To achieve greater consistency, I retained a single voice reference. The agents then organized the generation of candidate takes, their transcription and automated scoring.

Unsatisfactory passages were regenerated sentence by sentence.

The quality of the narration therefore depends as much on the selection and verification process as on the speech synthesis model itself.

### The text must drive the animations

Changing a sentence can shift the timing of every animation that follows.

I had markers integrated directly into the narration scripts. Animation trigger times are recalculated using timestamps from the narration.

Tests then compare the expected actions with the actual behavior of the slides.

The text thus becomes a source that the build tools can process, rather than a document maintained independently of the presentation.

### Presentation modes must share their sources

The immersive environment depicts a factory on a waterfront dock in the November rain. My avatar moves through the setting during the presentation.

I did not want to maintain the conventional slides and their representation within this environment independently.

The immersive scenes therefore derive their layout directly from the slide source files at build time.

This approach reduces the risk of divergence when changes are made. It also makes it easier to delegate further development to agents.

### Parallelism must be organized

When multiple agents work in the same repository, build and validation operations become shared resources.

The build lock and continuous integration queue address this problem.

The objective is not to parallelize every operation. It is to distinguish those that can proceed independently from those that require coordination.

This is a question of work organization before it is a question of model capabilities.

### Live polling: knowing when to abandon a feature

I had planned an interactive poll during the conference, with the results displayed within the presentation.

Authentication relied on a verified email address. However, the identity provider imposed per-IP rate limits.

In a conference room, participants may share the same public IP address.

The audience simulator, which controlled real browsers, showed that the expected number of simultaneous logins was not realistic under these conditions.

I therefore decided to abandon the live poll. Its implementation remains in the repository as a record of the experience.

This is precisely why it matters to test real-world operating conditions, rather than functionality alone.

## Conclusion

This keynote provides a concrete example of my current approach to development with agents.

The challenge is gradually shifting from writing code to defining the expected outcome, organizing the work and validating its results.

The [public keynote repository](https://github.com/rhanka/dev-mtl-keynote-2026) makes it possible to examine this organization. The code is released under the MIT license, while the editorial content and media retain their respective rights.

The diagram of the Sentropic tooling, presented in the previous article, complements this account of the experience.

## Sources and status of figures

| Figure | Source | Status |
|---|---|---|
| November 27, 2026 | Repository README, conference date | Source |
| Six days, from November 22 to November 27, 2026 | Public repository Git history | Measured |
| 289 commits from November 22 to November 27, 2026 | Public repository Git history, main branch, Montreal time, recounted on December 9, 2026 | Measured |
| 268 commits reported on November 27, 2026 | Repository README, November 27, 2026 | Source |
| 103 transcript files | Local Claude Code analysis, November 27, 2026 | Source |
| 3.05 billion tokens | Same analysis | Source |
| 97.5% cache reads | Same analysis | Source |
| 10.7 million generated tokens | Same analysis | Source |

## Going further

To explore this approach within your organization, I offer an introductory SENT-tech engagement focused on a concrete use case.
