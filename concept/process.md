# Rules, Tests, Evidence

*Keeping quality when building gets cheap. Working draft.*

## Why

AI has made writing code cheap. For decades the development step was by far the biggest box in every lifecycle diagram, and everyone's sense of effort is anchored to it. Now that box has shrunk, so every investment in the other steps looks expensive and easy to skip: "it didn't take long to build, why bother making it good?"

This turns the logic upside down. If writing is cheap, then writing specs, tests and quality gates is cheap too, but only if the process keeps adapting to what actually happens. A process that stays fixed while the work changes soon stops catching anything. *Slow is smooth, and smooth is fast.*

This document describes a process that enforces quality through its structure rather than through discipline.

The risk I care about most: AI is a very productive junior developer. It is easy, even for senior engineers and for those who think they are, to end up talking only to a machine and no longer getting feedback from other people. Feedback from an AI is useful, but having another person look at the work is not optional. So the process has to work for one person, and just as well for several people working together. Everyone involved should understand how the process reaches a result, even if they don't understand every step inside it. That is already true of many deterministic algorithms we rely on.

## Systems and activities

Lifecycle diagrams put two different things in one circle: the systems you work on, and what you do with them. I separate them, and name systems with nouns and activities with verbs.

| Kind | Name | Question |
|---|---|---|
| system | **Product** | What do people use? |
| system | **Delivery** | How does a change reach them? |
| system | **Operation** | What happens while it runs? |
| activity | **discover** | What should hold, and what can go wrong? |
| activity | **check** | Does it hold? |
| activity | **learn** | What surprised us, and what do we change? |

Every sentence then names one of each: "we are discovering the delivery", "we are learning from the operation". The same model below applies to all three systems.

Learning matters most. Without it, good discovery and checking don't make you better. Deming renamed *Check* to *Study* in his cycle for this reason: a check that teaches nothing is only inspection [1].

Mapped onto the Holistic Testing loop [21]:

| Holistic Testing | Here |
|---|---|
| Discovery, Planning, Understanding | discover |
| Building | the product, built and checked |
| Deploying, Releasing | the delivery |
| Observability | the operation |
| Learning | learn |

## The guiding principle

> **The builder will take the simplest path. Make that path safe to iterate on.**

Assume the builder, human or AI, always takes the simplest path to green. That path is often not the right one, but it is the one that gets taken, whether on purpose or by accident. The process doesn't try to forbid it. It allows it and makes its mistakes show up quickly. Mistakes will happen, and iterating on them is the only way to learn empirically. A process that stopped every mistake would also stop the learning.

The structure below exists so that mistakes become visible instead of hidden. If the builder could see the tests, the simplest path would be to satisfy the tests, and the mistakes would sit behind a green result. This is Goodhart's law [2].

## Discover: before any production code

Brooks separates *essential* complexity, which is inherent in the problem and can't be removed, from *accidental* complexity, which the implementation adds [20]. This process cares about the essential kind. The accidental kind is left to the build loop: it is as hard as the domain plus the abilities of a fast junior developer who has a very large number of tests.

This gives two kinds of problems:

- **Domain problems.** Something that must never happen in the domain was never stated. For example, a purchase must happen only once, even if "buy" is clicked twice. Nobody asked, so the simplest path didn't handle it. Found late, it means the domain model is wrong: its terms, its boundaries, its events. That means a lot of rework.
- **Implementation problems.** A case wasn't handled in the code. This is still bad, but much cheaper to fix, because the mental model is right and the fix stays local.

Discover is about the first kind, the essential complexity.

### Domain or channel

The same line runs through the spec. For every rule, ask: would it still hold if the channel changed? A channel is a browser, a mobile app, an API, a phone call to the front desk, or a letter.

- **Yes:** it belongs in the **domain spec**. It is essential complexity, true whether messages travel over the internet or by carrier pigeon.
- **No:** it belongs in a **channel spec**, one for each channel. A cookie banner exists only in the browser. Carrier pigeons would need their own rules about travel time.

Each domain rule is written once and can be checked through several channels, each with its own adapter. Through an API it can be checked quickly. Through the browser, the check shows that the browser keeps the same rule.

### Asking the questions early

Anyone who designs systems can learn to find these questions. It doesn't need a specialist. What matters is being in a conversation where the question comes up early and gets answered quickly, before much has been built.

- One person describes a flow, and the other only asks disruption questions. Then they swap. This is strong-style pairing applied to the spec [13].
- The AI can join as a third voice that proposes questions. People decide which ones matter.

### Disruption lists

A disruption list is a set of questions you hold against each part of the domain. There is not one list for everything. Different kinds of processes go wrong in different ways, and each kind needs its own list. Which kinds there are, and what goes on each list, is still open.

One example, for actions that users take in a flow [17, 18]:

- **twice:** double click, retry, a resend after a timeout
- **at the same time:** two tabs, two devices, two users
- **half done:** cancelled midway, network gone, crash
- **out of order:** going back, arriving late
- **by someone else:** another user, an admin, an attacker
- **at the edge:** none, one, many, empty, huge
- **undone:** cancel, refund, delete

Sort each answer into one of three groups:

| The answer… | Consequence |
|---|---|
| **shapes the model**: it needs a new term (purchase intent, reservation, cancellation) or a new rule that must always hold | settle it before the baseline |
| **is local** | it becomes a negative example, and later a test |
| **doesn't apply** | write it down, so it isn't asked again |

The lists grow. Every later surprise adds a question. Over time they become a large collection of known problems, and for each new system the only question is: which of these apply here?

### When nobody knows the answer yet

Often nobody knows. Then build to find out: a **spike**, meaning a small piece of throwaway code with exactly one question attached [19]. The answer goes into the model, and the code goes away.

### Methods

- **Event Storming** [14]: everyone involved lays out the flow as domain events on a wall and marks open questions as hot spots.
- **Domain Storytelling** [15]: people who know the domain tell concrete stories, and the group draws them.
- **Pre-mortem** [16]: "It is a year from now and this went badly wrong. What was the cause?"

### The baseline: no production code before it is met

- The flows are described in domain terms (actions, events, terms), as well as we can at this point.
- The relevant disruption lists have been applied to every part of the domain known so far. Each answer that shapes the model is either settled or has a spike.
- A pre-mortem has been done.
- The owner has agreed to the first rules.
- A second person has looked at all of it.

Spikes are allowed before the baseline is met. Production code is not.

This describes the process for two or more people. A version for one person, with an AI set up in the second person's role, comes later.

## Four places and one barrier

| Place | Contains | Builder (AI) | Test author | Humans |
|---|---|---|---|---|
| **Spec** | rules and their examples, in human language | reads | reads | write, decide |
| **Interface** | what is observable from outside, with MUST and MAY [3] | reads, proposes | reads, proposes | decide |
| **Tests** | black-box tests that check the spec against a running system, including cases it doesn't spell out | **cannot see** | writes | see, review |
| **Code** | the product, and the builder's own implementation tests | writes | **cannot see** | see |

```mermaid
flowchart LR
  S[Spec<br/>human language] --> T[Tests<br/>+ held-back cases]
  S --> C[Code]
  I[Interface<br/>MUST / MAY] --- T
  I --- C
  T -- "only: which part of the<br/>spec is violated" --> C
```

- **The barrier runs both ways.** The builder never sees the tests, so it can't build toward them. The test author never sees the code, so the tests can't encode it.
- **The builder only learns which part of the spec is violated.** It never learns which test failed or how. If it can't fix the problem from the spec alone, the spec isn't precise enough, and a human makes it more precise. For the humans this is the moment to learn: what went wrong, is the spec good enough, and is the process good enough?
- **Tests may vary, but not add.** They may vary data, timing, order and combinations of what the spec says. These variations are the *held-back cases*. Tests must not check anything the spec doesn't say. A test that does is a mistake in the test, not in the code.
- **This makes the spec very precise.** That may be good or bad. Parts that need it get many precise tests. Other parts may be checked more softly, with fewer tests. How to separate the two is still open.
- **Implementation tests are recommended, not required.** The builder may write its own unit and integration tests to check that its code works, and it should. But it has to meet the spec either way. A team can choose to enforce rules for the builder, such as "write implementation tests"; the process doesn't prescribe them.
- **In practice there are at least three repositories:** spec (with the interface), tests and code. There may be a fourth, systems, for the fresh systems the tests run against. Each may read only certain artifacts from the others.
- **Everything that crosses between the places is human-readable**, so a human can always read along.
- **The interface only contains what a user or a neighbouring system could see.** Both sides may propose changes to it, and a human decides. This builds on Farley's driver layer [4], hexagonal architecture [5] and consumer-driven contracts [6].

## What a rule looks like

A rule is one statement in the spec, written so that it holds for all cases, with examples under it. Gherkin has a `Rule` keyword for exactly this.

| Part | Example | Checked by |
|---|---|---|
| **Rule**: holds for all cases | Users are logged out after 10 minutes of inactivity. | property-based tests and fuzzing [7] |
| **Positive examples**: must work | Active at 10:00, request at 10:09: still logged in. | explicit tests |
| **Negative examples**: must not work, checked against the real system | After 10 minutes without activity, the user can no longer act as logged in. Another user's session stays untouched. | negative tests |

Behaviour has to hold *together in one system*, which is not the case for unit tests. The test author uses a narrow interface, chained journeys against one running system, and varied data, so that a special path built for one test gets caught.

**General scenarios don't say how.** "Gunther is logged in and books, then he has a confirmation" lets the test take the full normal path, however long it is. If a particular path matters, for example "skip the setup steps and still book", it gets its own scenario, and only then may the test take that path. The flow lives only in the spec, where people read it. It never hides inside test code.

## Who checks the tests?

A test is a measuring instrument, and instruments get calibrated. This is the oracle problem [8].

1. **Trivial stubs.** The tests run against minimal stand-ins that deliberately do the wrong thing, for example one that never logs anyone out. The tests must fail [9]. Whether this is needed for every test is still open.
2. **Mutation testing.** A third party mutates the real code, and the tests must catch the mutants [10]. Neither side has to see the other for this.
3. **Independent tests.** Two tests are written from the same spec, using different models or approaches. If they disagree, the spec is usually ambiguous. Independence has to be built in on purpose, because independently written versions fail in correlated ways [11].
4. **Readable traces.** Tests log what they did in the language of the spec, for example "logged in A at 10:00, clock to 10:09:59, saw 'logged in'". Humans review samples of these traces.
5. **Building on verified situations** (an idea). A few basic situations are checked first and known to be valid, for example "a registered user with an empty cart". Further tests start from these situations and can rely on what is known about them. Step by step, this builds a chain in which the tests hold together, and fewer separate calibration steps are needed.

The chain of evidence starts with human judgement on the spec, so there is no infinite regress.

### Verdicts

Each run gives one verdict per part of the spec and keeps its evidence: output, trace, screenshot, or a person's answer.

- ✅ **pass**
- ❌ **fail:** the product breaks the spec.
- ⚠ **test broken:** the test failed, not the product. The test gets fixed, and the builder hears nothing.
- ⏳ **waiting for a human:** the check needs a person's judgement.
- ❓ **not checkable:** there is no way yet to check this part.
- ⌛ **stale:** the evidence is too old and has to be collected again.

## Kinds of change

| Change | Who | What must be shown |
|---|---|---|
| **Spec** | owner approves | New tests are red against the current state *for the right reason*. Everything else is unchanged. |
| **Code** | builder | Nothing green turns red, and at least one red turns green. The evidence comes from the tests, not from the builder. |
| **Interface** | proposed by either side, decided by a human | Touching only MAY is fine once the tests have adapted. Touching MUST means the owner decides. |
| **Refactoring** | builder | No verdict changes. |
| **Ambiguity** | builder asks, owner answers | The builder never decides. The answer becomes part of the spec. |

Keep the spec only slightly ahead of the code: ideally only one new part of it is failing at a time. Working on several things at once happens in separate branches or worktrees, not in the same place. Work incrementally and iteratively. The spec is itself a hypothesis, and the code teaches you about it.

## Delivery

The delivery is a system of its own, with its own spec. For this process one thing matters most: tests need fresh systems to work against.

- **How to get a fresh system with valid data belongs in the interface.** A test treats the product as a black box, so it needs a system of its own that it can create, fill with valid data and throw away. Valid means the data obeys the domain's rules, so it is created only through the product's own public actions. The product has to offer those actions. Writing straight into the database would skip the rules and tie the test to the code.
- **As many as needed, quickly.** For example: "A fresh system with data profile X is ready in under N minutes, with as many in parallel as the tests need."
- **Data profiles.** The same rules run against no data, a little data, some data and a lot of data, to show differences in behaviour or performance. This is the *at the edge* disruption applied to the whole system.
- **One build everywhere.** Only configuration and data differ between systems [21].

## Operation

- **What to observe is a domain question, settled during discover.** Domain events such as "purchase requested" or "payment captured" are natural points to measure. They are visible from the outside, so they belong in the interface. Which events and measuring points are needed depends entirely on the system.
- **A missing event is a signal too.** If an expected event never arrives, the process couldn't run.
- **Watch where you expect things to break.** The disruption lists predict where processes break. A break there confirms the list. A break somewhere else adds a question to it.
- **Symptoms in domain terms, causes in technical terms.** Stale caches or delayed updates are accidental complexity. Observe the symptom, for example "a customer sees an old balance", and then look for the technical cause.
- **Attached systems break things too.** They have their own spec, and if they break it, that is on them. It is still our problem first, so the operation watches for it.
- **The same rules keep being checked after release.** Take the rule "a purchase is charged only once, even if 'buy' is clicked twice".
  - **Before release,** a test creates a fresh system, clicks twice and checks that there is one charge.
  - **In operation,** nobody clicks on purpose. Real users do. The product emits the domain events "purchase requested" and "payment captured". A test here only reads those events, for example once an hour: "Is there a purchase with more than one captured payment?" If there is, the rule is broken in operation.

  The rule stays the same. Only the test changes: before release it acts and then observes, in operation it only observes. If the events already cover it, no separate tests are needed.

## Learning

Write down beforehand what you believe the problems are: for each part of the domain, which disruptions apply [12]. Then look at that list regularly, for example once a week, and check whether it has changed. Every change is something you have learned, and you can see it in the list. Every surprise is sorted:

| The surprise was in… | Consequence |
|---|---|
| the **need** | new or changed rule |
| the **check** (a test let something through) | new negative example, and a new question on a disruption list |
| the **process** (a step was missing or too costly) | new step or mechanism |
| **my own model** | note, and a topic for the next pairing |

The human learning step happens between people. With **strong-style pairing**, an idea has to pass through someone else's hands before it reaches the computer, so it has to be put into words [13]. One person holds the spec. The other holds the test side and asks "how would I notice this is wrong?". The AI builds, and the roles rotate.

## Open questions

- Which kinds of processes need their own disruption list, and what goes on each?
- How does the process work for one person, with an AI in the second person's role?
- What else do discover, check and learn mean for the delivery and the operation?
- Does the model carry outside software, for example a protocol analysis or a work process?
- What is the smallest example project that shows all four places?

## References

1. The Deming Institute, *PDSA Cycle*. https://deming.org/explore/pdsa/
2. M. Strathern, "Improving ratings: audit in the British University system", *European Review* 5(3), 1997, which gives the common phrasing of Goodhart's law.
3. S. Bradner, *RFC 2119: Key words for use in RFCs to Indicate Requirement Levels*, 1997. https://www.rfc-editor.org/rfc/rfc2119
4. J. Humble, D. Farley, *Continuous Delivery*, Addison-Wesley 2010, ch. 8 "Automated Acceptance Testing". https://continuousdelivery.com/
5. A. Cockburn, *Hexagonal Architecture*, 2005. https://alistair.cockburn.us/hexagonal-architecture/
6. I. Robinson, *Consumer-Driven Contracts: A Service Evolution Pattern*, 2006. https://martinfowler.com/articles/consumerDrivenContracts.html
7. K. Claessen, J. Hughes, "QuickCheck: A Lightweight Tool for Random Testing of Haskell Programs", ICFP 2000. Introduction: D. MacIver, *What is Property Based Testing?* https://hypothesis.works/articles/what-is-property-based-testing/
8. E. T. Barr, M. Harman, P. McMinn, M. Shahbaz, S. Yoo, "The Oracle Problem in Software Testing: A Survey", *IEEE TSE* 41(5), 2015.
9. H. D. Mills, "On the Statistical Validation of Computer Programs", IBM FSD report, 1972 (fault seeding).
10. R. A. DeMillo, R. J. Lipton, F. G. Sayward, "Hints on Test Data Selection: Help for the Practicing Programmer", *IEEE Computer* 11(4), 1978.
11. J. C. Knight, N. G. Leveson, "An Experimental Evaluation of the Assumption of Independence in Multiversion Programming", *IEEE TSE* 12(1), 1986.
12. M. Rother, *Toyota Kata*, McGraw-Hill 2009.
13. L. Falco, *Llewellyn's strong-style pairing*, 2014. https://llewellynfalco.blogspot.com/2014/06/llewellyns-strong-style-pairing.html
14. A. Brandolini, *Introducing EventStorming*, Leanpub. https://www.eventstorming.com/
15. S. Hofer, H. Schwentner, *Domain Storytelling*, Addison-Wesley 2021. https://domainstorytelling.org/
16. G. Klein, "Performing a Project Premortem", *Harvard Business Review*, September 2007. https://hbr.org/2007/09/performing-a-project-premortem
17. E. Hendrickson, *Explore It!*, Pragmatic Bookshelf 2013. https://pragprog.com/titles/ehxta/explore-it/
18. J. Bach, *Heuristic Test Strategy Model* (PDF). https://www.satisfice.com/download/heuristic-test-strategy-model?wpdmdl=13
19. *Spike Solution*, Extreme Programming rules. http://www.extremeprogramming.org/rules/spike.html
20. F. P. Brooks, "No Silver Bullet: Essence and Accidents of Software Engineering", 1986. https://worrydream.com/refs/Brooks_1986_-_No_Silver_Bullet.pdf
21. J. Gregory, "Testing from a holistic point of view", 2021. https://janetgregory.ca/testing-from-a-holistic-point-of-view/

Background: Gregory & Crispin, *Holistic Testing*, https://agiletester.ca/holistic-testing-weave-quality-into-your-product/ · Forsgren, Humble & Kim, *Accelerate*, 2018 · DORA, *State of AI-assisted Software Development*, 2025, https://dora.dev/research/2025/dora-report/
