---
id: infinite-refactoring-knowledge-engineering
icon: network
order: 8
date: 2026-12-15
readTime: 6 min read
---

# The Infinite Refactoring: Knowledge Engineering

On November 27, 2026, at the /dev/mtl conference, part of my keynote focused on knowledge engineering.

Why address this topic in front of developers? Because the challenges we face in making software development autonomous foreshadow those enterprises will encounter in their business processes.

An agent works with the knowledge it can access. Yet within an enterprise, much of this knowledge remains implicit, scattered across documents, applications, and people.

I represent this challenge using the infinity symbol. On one side is enterprise knowledge. On the other are the processes through which the enterprise manufactures its products.

!vue[The infinite refactoring of knowledge and processes](connaissance/inf)

As processes evolve, the knowledge that structures them must be revisited. Conversely, better formalization of that knowledge makes it possible to rethink the processes themselves.

At the intersection of these loops, I place the knowledge graph.

## The Step Changes of 2026

Software development has undergone a rapid succession of changes in the capabilities of AI agents.

On my timeline, the beginning of the year illustrates the introduction of specialized extensions for business functions such as legal services [to be verified]. Spring highlights the impact of new models on economic dynamics.

Next come memory consolidation mechanisms, described by some vendors as dreaming [to be verified]. Autumn illustrates the ability to continue executing tasks after the interface has been closed [to be verified].

!vue[Successive changes in AI agent capabilities](connaissance/y26)

This timeline reflects the chronology presented during my keynote. The height of the steps does not correspond to any performance metric.

What interests me here is the gap between the evolution of technical capabilities and that of organizations.

In a large enterprise, established responsibilities, existing systems, and regulatory constraints make it difficult to adapt at this pace.

How can this continuous evolution be incorporated into an enterprise architecture approach?

## Redocumenting Processes to Identify What Can Be Delegated

I use the fictional example of an aerospace manufacturer and its nonconformity management process.

The first step is to redocument this process with the help of AI, using BPMN (Business Process Model and Notation).

!vue[A fictional nonconformity management process](connaissance/bpmn)

The challenge goes beyond producing a diagram. Existing documentation must be compared with operational practices, responsibilities identified, and business rules made explicit.

This representation should then make it possible to assess each activity according to its suitability for delegation.

!vue[Classification of human and delegable tasks](connaissance/bpmn2)

In my illustration, 5 out of 7 tasks are identified as potentially delegable to an AI agent. Physical rework of the part and decision-making remain human responsibilities.

This distribution constitutes neither a productivity measurement nor an automation target.

When assessing a task, I would seek to determine:

- The knowledge required to perform it.
- The data and applications that need to be accessed.
- The applicable business rules.
- The consequences of an error.
- The conditions for human validation.
- The permissions granted to the agent.

Delegation thus becomes an explicit property of the process. It can evolve with technical capabilities, but also with the maturity of the organization.

## Moving from Processes to the Knowledge Graph

At the scale of an industrial enterprise, analysis cannot be limited to processes considered in isolation.

To represent this complexity, I drew a fictional map of 3,000 processes associated with aircraft manufacturing. This is purely an illustrative order of magnitude.

!vue[A fictional map of industrial processes and their concepts](connaissance/field)

Alongside this map, I represent a graph connecting processes to the business concepts they rely on.

A nonconformity, for example, may involve quality, engineering, production, and supplier relations. The associated knowledge crosses organizational boundaries.

The graph makes it possible to identify areas for refactoring. These correspond to groups of processes that share concepts, data, or dependencies.

!vue[Refactoring areas identified in the graph](connaissance/zones)

I would favor a gradual transformation of these areas over an automation program structured exclusively around the organizational chart.

Among other benefits, this allows knowledge formalization efforts to be shared. An agent working within a new process can benefit from concepts already documented elsewhere.

## What Does This Transformation Mean for Teams?

Identifying delegable tasks naturally raises questions about how jobs and responsibilities will evolve.

In the keynote, I compare scenarios based on the same technical capabilities but pursuing different economic objectives.

!vue[Cost reduction or growth with unchanged headcount](connaissance/scen)

The first scenario involves maintaining production volumes while reducing the workforce required. The second involves retaining existing teams and increasing production capacity.

The proportions shown are fictional. They have no statistical value and do not constitute a forecast of industrial employment.

I believe the growth scenario will generally be favored when economic prospects allow it. It is the scenario I use to develop the rest of my argument.

!vue[Artificial intelligence supporting industrial growth](connaissance/scenb)

Even with unchanged headcount, the transformation remains substantial. Employees must learn to delegate, review results, and work with colleagues who also use agents.

This evolution is as much about work organization as it is about technical architecture.

## Organizing Collaboration Between Humans and Agents

Let us return to our nonconformity management process.

A member of the quality team and a member of the engineering team collaborate. Each has their own AI agent.

!vue[Collaboration between quality, engineering, and their agents](connaissance/collab)

Protocols such as MCP and A2A address some of the challenges associated with interconnection. However, they do not define how work should be organized among humans assisted by their agents.

This challenge led me to design h2a, a framework for coordination between humans and agents.

I want to be able to identify the role of each participant, the contribution of their agent, and the responsibilities associated with the resulting output.

As soon as an agent needs to write to a business application, such as a MES (Manufacturing Execution System), an enterprise policy becomes necessary.

Which operations can it perform? Under whose responsibility? With what security, traceability, and compliance requirements?

In an aerospace context, the technical ability to perform an operation is clearly not sufficient to authorize its execution.

The human decision must also remain identifiable. I want to preserve its context, the elements that informed it, and a record of its execution.

## Ontology as the Foundation of Enterprise Architecture

For this organization to function, humans and their agents must share a common understanding of business concepts.

This is the role of the ontology.

!vue[The concepts and relationships of an industrial ontology](connaissance/onto)

In my example, it describes the aircraft, its assemblies, its parts, manufacturing orders, suppliers, and nonconformities.

It also makes the relationships between these concepts explicit.

Its value lies in connecting the different layers of enterprise architecture: products, processes, applications, and data.

!vue[From business ontology to industrial applications and processes](connaissance/layers)

An aircraft wing corresponds to an item in the PLM system. This item is linked to an order in the ERP system and a manufacturing order in the MES.

The ontology makes it possible to understand how these representations relate to the same physical assembly.

For an agent, this knowledge is essential. It enables the agent to contextualize the information it handles without repeatedly reconstructing the relationships between systems.

## New Responsibilities Within the Enterprise

In my keynote, I identified complementary enterprise architecture roles.

!vue[Knowledge and AI architecture roles](connaissance/roles)

The enterprise architect specializing in ontology structures business knowledge. With the help of business experts, they gradually transform unstructured documents into usable graphs.

The enterprise architect specializing in AI designs agentic environments that enable processes to be executed and transformed. In particular, they design delegation and oversight mechanisms.

Here, I add an operational responsibility: that of the business owner responsible for delegation.

They assess which tasks can be delegated, define acceptable risks, and approve changes to the process. This responsibility does not necessarily require the creation of a new position.

These roles must work together. Knowledge cannot be maintained independently of the operational uses that drive its evolution.

!vue[Knowledge and delegation as ongoing areas of work](connaissance/fin)

This is the meaning of infinite refactoring. The objective is not to build a definitive map of the enterprise, but to develop its capacity for continuous transformation.

One essential skill remains: knowing how to make decisions. This will be the subject of the next article.

## Sources and status of figures

| Figure | Source | Status |
| --- | --- | --- |
| 5 out of 7 tasks delegable | Fictional BPMN process, connaissance/bpmn2 | Illustration |
| 3,000 processes | Fictional process map, connaissance/field | Illustration |
| Proportions of positions in the scenarios | Illustrations in connaissance/scen and connaissance/scenb, with no statistical value | Illustration |

Quantitative comparisons of model capabilities and estimates relating to intelligence tests are not included because their sources are insufficiently established.

## Going further

To structure this approach within your organization, I invite you to explore SENT-tech's architecture services and the Engram solution.
