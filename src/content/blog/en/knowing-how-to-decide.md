---
id: knowing-how-to-decide
icon: Scale
order: 9
date: 2026-12-15
readTime: 6 min read
---

# Knowing how to decide: around 5,000 decisions requested by my agents in 2026

During my keynote at /dev/mtl on November 27, 2026, I discussed the evolving role of the software developer.

Agent autonomy is gradually transforming my daily work. I spend less time writing code and more time organizing knowledge, assessing risks and making decisions.

This shift raises a challenge: how do I retain control of a product when the agents building it also influence the decisions?

## The hidden decision

Imagine a president whose advisors present several options. He does not read them and chooses one, considering that his role is to lead rather than review documents.

This exaggerated scenario sometimes resembles my daily work as a developer. An agent presents several options, recommends the first and waits for my approval. Occupied with other tasks, I approve it without necessarily understanding the implications of my response.

The problem is not simply a lack of time. The way a question is framed can conceal a technical or product direction that the agent has already chosen.

I sometimes discover this direction when testing the result. I then have to revisit work that was nevertheless consistent with the decision I had approved.

## Making my decisions explicit

One example from my own development work involves a remote control interface for my command-line tool.

An agent asks me to countersign a technical contract. The question contains identifiers, revision references and digital hashes. The recommendation is to accept the contract.

What this presentation fails to make clear is its impact on user authentication. By accepting it, I reintroduce periodic two-factor authentication prompts into my product.

Behind a technical approval lies a decision about usability and security.

!vue[The hidden decision and its reframing](decision/decide)

To illustrate a more explicit presentation, I can reconstruct the alternatives as follows:

- A — Require additional authentication at regular intervals.
- B — Verify each device upon first use.
- C — Renew authentication at the start of every new session.
- D — Require additional authentication for certain sensitive operations.

This set of alternatives is illustrative rather than an exact transcription of the original decision brief.

In this real case, I chose option B as the default. I requested environment-specific configuration and an additional security measure based on IP address behavior.

To make informed decisions, I need to understand what is at stake, the alternatives and their consequences. I also need a dedicated period of focused attention, with its duration estimated in advance and no competing requests.

I must be able to make a decision, request clarification, postpone it or delegate it. The model's recommendation must not eliminate these possibilities.

## How many decisions do I face in my daily work?

To prepare for the conference, I analyzed my working sessions with agents since the beginning of the year.

My local count, conducted on November 24, 2026, identified around 5,000 decision requests.

This represents nearly 19 requests per working day. Over the last 84 days of the period studied, this average approaches 45 requests per working day.

I define a working day as any day on which I sent at least one message to my agents.

!vue[Decision requests in my working sessions](decision/count)

This count relies on heuristics applied to local transcripts. Their estimated precision is 92%, with a recall of approximately 70%.

Some detected requests are therefore misclassified, while others are missed. Data for January is also missing.

I distinguish between simple questions that I answer directly within a session and decisions that require reviewing a decision brief.

The former primarily concern software development and operations. Decision briefs tend to address technical or functional design choices.

The count identifies 81 decision briefs, representing approximately 159 hours of estimated decision-making time. The associated decisions account for 12% of the decisions counted but 37% of the estimated decision-making time.

Another finding: when an agent recommends an option, I select it approximately two times out of three. Under the counting methodology, this proportion represents a lower bound.

This is not a measure of recommendation quality. It does, however, show that my involvement is not limited to routinely approving recommendations.

## From decision to implementation

Once a direction has been chosen, I seek to formalize it so that other agents can understand and implement it.

My workflow follows a series of steps:

- Formalize the decision and its constraints.
- Write a specification.
- Build a plan divided into work packages.
- Approve key milestones.
- Delegate implementation and verification.

!vue[From decision to specification and plan](decision/spec)

This approach aligns with specification-driven development. Beyond describing the expected software, the specification also serves as a record of the decisions and trade-offs made.

Execution of the plan is then entrusted to an orchestrator. This is a program that coordinates agents, monitors their progress and manages blockers.

!vue[Implementation delegated to agents](decision/build)

I retain human approval checkpoints. When development deviates from expectations, I first seek to determine whether the problem lies in the code, the specification or the original direction.

Correcting the code is not enough when the underlying decision needs to be reconsidered.

## Which decisions should be delegated?

Not every decision warrants human intervention.

Le Ticket described an organizational approach at Doctolib that distinguishes between reversible and irreversible decisions [to be verified]. I extend this principle to delegation to agents.

An easily reversible implementation choice can be delegated within a defined scope. A change with lasting implications for the product, data or security warrants a different level of attention.

Reversibility also depends on context. A local change may be easy to undo before release but costly to reverse once several applications have adopted it.

My objective is to formalize these distinctions in the agents' operating rules. I want to avoid both unnecessary operational approvals and consequential decisions made without my agreement.

## Organizing knowledge and decisions

This organization relies on a knowledge graph.

It represents my repositories, libraries, specifications, decisions, commits and the services I use. Relationships between these entities make it possible to trace why a change exists and what it depends on.

!vue[The knowledge graph of my development environment](delegation/graph)

I see a connection between this approach and an idea explored by Andrej Karpathy concerning model-maintained wikis and the readability of their outputs. This connection reflects my own interpretation.

Knowledge must be maintainable by agents, while their proposals must remain understandable to humans.

!vue[Structuring knowledge and making decisions understandable](delegation/two)

Controlled technical writing, drawing in particular on practices from the aerospace industry, is one avenue worth exploring. Diagrams can also convey dependencies or consequences that are difficult to grasp in linear text.

This is the rationale behind my development of the Sentropic tools.

- h2a coordinates interactions between humans and agents.
- Track maintains a record of requests and decisions.
- Focus presents decision briefs.
- Engram structures memory as a graph, preserving knowledge provenance.
- llm-mesh provides access to different model providers.

!schema[The Sentropic tools](sentropic-tools)

These components address distinct needs. I seek to separate knowledge management, decision-making and work execution.

## The developer becomes a manager

As I delegate implementation, my work increasingly resembles managing a software factory.

!vue[From software development to managing the software factory](delegation/manage)

Agents consume resources: tokens, computing capacity, network resources and provider quotas. These resources are neither unlimited nor always available when I need them.

!vue[Illustration of resource depletion](delegation/dry)

I therefore need to manage budgets, queues and priorities. I must decide which development work to initiate, which reviews require further analysis and which tasks can wait.

!vue[Organizing budgets and priorities](delegation/org)

A Boston Consulting Group survey indicates that 47% [to be verified] of respondents spend more time managing artificial intelligence than performing tasks themselves. In addition, 41% [to be verified] report an increase in their cognitive load.

I encounter the same issue in my own work. Agent autonomy does not automatically reduce cognitive load if decision-making processes fail to adapt.

I now consider focused human attention a resource of my software factory, alongside its computing capacity.

Knowing how to delegate ultimately begins with knowing which responsibilities I want to retain.

## Sources and status of figures

| Figure | Source | Status |
| --- | --- | --- |
| Around 5,000 requests detected in 2026 | Local count conducted on November 24, 2026; January data missing | Source |
| Nearly 19 requests per working day | Same count | Source |
| Approximately 45 requests per working day over the last 84 days | Same count, recent period | Source |
| Precision of 92%, recall of approximately 70% | Methodological note accompanying the local count | Source |
| 81 decision briefs, approximately 159 hours | Same count, estimated time | Source |
| 12% of decisions, 37% of estimated time | Same count | Source |
| Recommendation followed approximately two times out of three | Same count, distinct decisions with a recorded recommendation and outcome; lower-bound proportion | Source |
| 47% [to be verified] and 41% [to be verified] | Boston Consulting Group, survey dated June 3, 2026 | Indirect source, not reread |
| Distinction between reversible and irreversible decisions at Doctolib [to be verified] | Le Ticket, September 6, 2026; I extend this principle to agents | Indirect source, not reread |

## Going further

To apply this approach to collaboration between humans and agents in your own project, I offer a service through SENT-tech focused on building an initial product. The h2a and Engram solutions are presented on the website.
