---
id: code-factory-2026
icon: Workflow
order: 7
date: 2026-12-15
readTime: 6 min read
---

# The code factory: what changed in 2026

During my keynote at the /dev/mtl conference on November 27, 2026, I proposed a different way of looking at the software development lifecycle. Rather than discussing model capabilities, I chose to illustrate the organizational structure that makes it possible to use them: a code factory.

My work as an architect and my own software development projects lead me to the same conclusion: our production capacity has changed faster than our organizational structures.

The question is no longer simply how to produce code with AI. It is about our ability to govern that production.

## 2022: a craft-based production model

!vue[The development lifecycle before agents](usine/y22)

In 2022, I depict software development as a series of workstations staffed by humans. Specification, coding, review and deployment form a relatively straightforward production line.

Each stage requires a defined set of skills. Responsibilities are distributed among individuals, and costs primarily reflect the time they devote to the project.

This organizational model has limitations, particularly in its ability to parallelize development. However, it maintains a degree of balance between production speed and validation capacity.

## Late 2025: copilots and review bottlenecks

!vue[Production accelerates, review backlogs grow](usine/y25)

With copilots, we initially retained this organizational model. We added artificial intelligence to existing workstations without necessarily reconsidering their responsibilities or interactions.

Across my own development projects, the activity index for 2025 reaches a factor of 4.77. Calculated on November 23, 2026, this index covers 114 repositories and includes agent activity.

This trend then accelerates. My commit count rises from 3,541 across the whole of 2025 to 37,116 as of November 22, 2026, with the year still incomplete and agent activity included.

These figures measure the volume of activity, not software quality or delivered value. They therefore cannot establish an equivalent productivity gain.

The problem arises when development work reaches the review stage more quickly. Faros's spring 2026 engineering report indicates a fivefold increase in review time [to be verified].

This is the observation I made during the keynote:

> “We produced faster. We did not make decisions faster.”

## What is actually accelerating

!vue[Changes in the number of models and their autonomy](journee/timeline)

The Epoch AI dataset, consulted on November 21, 2026, indicates that approximately 110 notable models have been recorded each year since 2023.

This series does not show a consistent acceleration in the number of models recorded. However, the evolution of their ability to perform tasks autonomously deserves our attention.

Based on calculations performed in the keynote repository using METR data, the task horizon doubles in 218, 150 and then 114 days [to be verified].

These results differ from the doubling times published by METR. I therefore present them as calculations requiring verification rather than figures directly established by that organization.

It is this increase in autonomy that interests me. It makes it possible to envisage an organizational model in which agents are no longer limited to providing occasional assistance to developers.

## 2026: building a factory rather than equipping workstations

!vue[The agentic factory: from intent to production](usine/y26)

In the organizational model I propose, the production line begins with human intent, formalized in a specification. Agents then handle a development, testing, review and correction loop.

Humans retain responsibility for objectives, trade-offs and the conditions for releasing software into production.

To govern this autonomy, I use the concept of an agent harness. I regard it as the factory's assembly manual.

It defines the available tools, permissions, required steps, budget and stopping conditions. It also specifies when an agent must seek a human decision.

This organizational model gives rise to several complementary areas of engineering:

- The harness: formalizing execution and collaboration rules for agents.
- The MCP gateway: controlling interactions between agents and their tools.
- Non-human identities: assigning agents specific, traceable and revocable permissions.
- GraphRAG: structuring knowledge and providing agents with the context required for their tasks.
- Agent evaluation: assessing agent behavior and their ability to meet objectives.
- FinOps: monitoring token consumption and controlling execution costs.

Cybersecurity is addressed from the very beginning of the production line. Continuous integration and deployment remain essential at its output, with particular attention to testing and vulnerabilities.

When I use the term factory, I have in mind, among other things, Toyota's principle of stopping the production line. An anomaly must be able to halt production and trigger human intervention.

According to GitHub's Octoverse, agents opened more than 40% of pull requests in September 2026 [to be verified].

According to Gartner, 71% of surveyed IT leaders want to deploy agents [to be verified]. Only 21% have governance in place [to be verified].

This gap presents an architectural and organizational challenge. It is not exclusively the domain of traditional artificial intelligence specialists.

## Different factories for different organizations

### Small organizations

!vue[The assistant connected to business tools](usine/small26)

In a small organization, an assistant connected to existing applications may be sufficient to address many needs.

This simplicity quickly raises governance questions. In particular, it is necessary to determine what access has been granted, by whom and for what purposes.

### Startups

!vue[A team organized around agentic production](usine/startup26)

A startup can design its organization from the outset around a product lead and developers specializing in building software with agents.

Unlike established companies, it can define its development lifecycle from the start without having to transform an existing organizational structure.

### Service companies

!vue[Legacy applications and business autonomy](usine/svc26)

In the service sector, I distinguish between legacy core applications and AI initiatives emerging across different lines of business.

For IT departments, the transition to specification-driven development becomes a defining principle. Requirements and constraints are systematically established before execution begins.

### Manufacturing companies

!vue[Agentic platforms and shadow IT](usine/mfg26)

In manufacturing, everyday AI and low-code tools extend an existing trend of shadow IT within business teams.

Local solutions regularly compete with custom software development. Their proliferation creates new integration, security and governance requirements.

I therefore see an important role for IT departments in building agentic platforms that business teams can use directly.

## 2027: looking ahead to the physical world

!vue[Illustration of an interactive assembly manual](usine/mfg27)

In my projection for 2027, the industrial assembly manual itself becomes an interactive digital object.

The keynote illustrates this concept using a fictional wing panel. A single reference model could support an assembly instruction sheet, a three-dimensional representation and an operator assistance system.

In the service sector, I also envisage closer integration of interfaces and data within a semantic graph.

These are projections, not predictions. Their realization will depend, among other things, on standards, integration with existing systems and industry-specific requirements.

## The divide between IT and the business

!vue[The break in the traditional development lifecycle](usine/brk)

With A2UI and MCP Apps, a user interface can be built dynamically within the context of an interaction with an agent.

I see this as a potential shift in the development lifecycle. Some interfaces may no longer require a dedicated software project for each new business need.

This eliminates neither legacy applications nor the responsibilities of IT departments. It does, however, change the boundary between what IT builds and what business teams can accomplish directly.

!vue[Human decision-making at the intersection of IT and the business](usine/seg)

The challenge then becomes aligning core applications, business autonomy and agent-generated interfaces.

Achieving this requires formalizing organizational knowledge: its processes, data, rules and responsibilities.

This is what I will address in the next article, devoted to knowledge engineering.

## Sources and status of figures

Figures obtained from indirect sources still need to be verified against the original publications. Personal activity volumes are not measures of productivity.

| Figure | Source | Status |
| --- | --- | --- |
| Factor of 4.77; 114 repositories | Personal activity index dated November 23, 2026, including agent activity | Source |
| 3,541 commits in 2025; 37,116 as of November 22, 2026 | Personal count, including agent activity; incomplete 2026 calendar year | Source |
| Fivefold increase in review time [to be verified] | Faros, spring 2026 engineering report | Indirect source, not reread |
| Approximately 110 notable models per year since 2023 | Epoch AI, dataset consulted on November 21, 2026 | Source |
| Task horizon doubling in 218, 150 and then 114 days [to be verified] | Calculation performed in the keynote repository using METR data; discrepancy with published figures | Indirect source, not reread |
| More than 40% of pull requests in September 2026 [to be verified] | GitHub, Octoverse, October 28, 2026 | Indirect source, not reread |
| 71% and 21% [to be verified] | Gartner, press release dated November 9, 2026 | Indirect source, not reread |

## Going further

I offer SENT-tech's introductory engagement for CA$3,000, focused on a concrete use case within your development lifecycle.
