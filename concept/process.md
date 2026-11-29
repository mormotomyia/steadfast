# Claims, Probes, Evidence

*Keeping quality when building gets cheap. Working draft.*

## Why

AI has made writing code cheap. For decades the development step was by far the biggest box in every lifecycle diagram, and everyone's sense of effort is anchored to it. Now that box has shrunk, so every investment in the other steps looks expensive and easy to skip: "it didn't take long to build, why bother making it good?"

This turns the logic upside down. If writing is cheap, then writing specifications, probes and quality gates is cheap too. *Slow is smooth, and smooth is fast.* I want a process in which quality is enforced by the process itself and doesn't depend on discipline. It should work for one person, ideally with an AI assistant, and it is a human-to-human and human-to-machine process, not a pipeline.

## Two kinds of steps

Lifecycle diagrams put two different things in one circle. I separate them:

- **Domain modes** say *which system* you are looking at. Each mode is a system with its own claims, and the same model below applies to all three:
  - **Build:** the product.
  - **Ship:** the delivery pipeline. For example, "anything green is live within an hour".
  - **Observe:** the running operation.
- **Process aspects** are *how you move*, and they apply to every system:
  - **Discover:** learn before building.
  - **Plan:** choose what to learn next.
  - **Learn:** understand what happened.

  All three are forms of learning. Learning matters most of the three: without it, good discovery and planning don't make you better. Deming renamed *Check* to *Study* in his cycle for exactly this reason [1].

## The guiding principle

> **The cheapest path to green must be the right path.**

Treat the builder, human or AI, as a fast but naive junior who takes the shortest route when something is unclear. It makes no difference whether a shortcut is deliberate or accidental. The setup should leave no cheaper route than doing it right. This is Goodhart's law taken seriously [2].

## Four places and one barrier

| Place | Contains | Builder (AI) | Probe author | Humans |
|---|---|---|---|---|
| **Specification** | claims in human language | reads | reads | write, decide |
| **Contract** | what is observable from outside, with MUST and MAY [3] | reads, proposes | reads, proposes | decide |
| **Probes** | code that makes the specification executable, plus held-back examples | **cannot see** | writes | see, review |
| **Implementation** | the system | writes | **cannot see** | see |

```mermaid
flowchart LR
  S[Specification<br/>human language] --> P[Probes<br/>+ held-back examples]
  S --> I[Implementation]
  C[Contract<br/>MUST / MAY] --- P
  C --- I
  P -- "bug report:<br/>did X, saw Y, expected Z" --> I
```

- **The barrier runs both ways.** The builder never sees the probes, so it can't build toward the test. The probe author never sees the implementation, so the probes can't encode it.
- **The layers talk only through human-readable channels:** the specification, the contract, and bug reports at specification level. A human can always read along.
- **The contract only contains what a user or a neighbouring system could see.** Both sides may propose changes to it, and a human decides. This builds on Farley's driver layer [4], hexagonal architecture [5] and consumer-driven contracts [6].

## What a claim looks like

| Part | Example | Checked by |
|---|---|---|
| **Rule**: holds for all cases | Users are logged out after 10 minutes of inactivity. | property-based tests and fuzzing [7] |
| **Examples**: must hold | Active at 10:00, request at 10:09: still logged in. | explicit checks |
| **Counterexamples**: wrong systems that must fail | One that logs out after 9 minutes. One that never logs out. One that logs out the wrong user. | used to calibrate the probes |

Behaviour has to hold *together in one system*, which is not the case for unit tests. The probe author uses a narrow contract, chained journeys against one running instance, and varied data, so that a special path built for one check gets caught.

## Who checks the probes?

A probe is a measuring instrument, and instruments get calibrated. This is the oracle problem [8].

1. **Seeded faults.** Each counterexample becomes a tiny fake system with exactly one fault. The probe must reject each one, at the right claim [9].
2. **Mutation testing.** A third party mutates the real implementation, and the probes must catch the mutants [10]. Neither side has to see the other for this.
3. **Independent probes.** Two probes are written from the same specification, using different models or approaches. If they disagree, the specification is usually ambiguous. Independence has to be built in on purpose, because independently written versions fail in correlated ways [11].
4. **Readable traces.** Probes log what they did in specification language, for example "logged in A at 10:00, clock to 10:09:59, saw 'logged in'". Humans review samples of these traces.

The chain of evidence starts with human judgement on counterexamples, so there is no infinite regress.

## Kinds of change

| Change | Who | What must be shown |
|---|---|---|
| **Specification** | owner approves | New probes are red against the current state *for the right reason*. Everything else is unchanged. |
| **Implementation** | builder | Nothing green turns red, and at least one red turns green. The evidence comes from the probes, not from the builder. |
| **Contract** | proposed by either side, decided by a human | Touching only MAY is fine once the probes have adapted. Touching MUST means the owner decides. |
| **Refactoring** | builder | No verdict changes. |
| **Ambiguity** | builder asks, owner answers | The builder never decides. The answer becomes specification. |

Keep the specification only slightly ahead of the implementation, with one to three red claims at a time. The specification is itself a hypothesis, and the implementation teaches you about it.

## Learning

Write down what you expect *before* you act, then observe, then compare [12]. Learning shows up as predictions getting better, which makes it measurable. Every surprise is sorted:

| The surprise was in… | Consequence |
|---|---|
| the **need** | new or changed claim |
| the **check** (a probe let something through) | new counterexample |
| the **process** (a step was missing or too costly) | new rule or mechanism |
| **my own model** | note, and a topic for the next pairing |

The human learning step happens between people. With **strong-style pairing**, an idea has to pass through someone else's hands before it reaches the computer, so it has to be put into words [13]. One person holds the specification. The other holds the probe side and asks "how would I notice this is wrong?". The AI builds, and the roles rotate.

## Open questions

- How do the process aspects (discover, plan, learn) look concretely for the ship and observe modes?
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

Background: Gregory & Crispin, *Holistic Testing*, https://agiletester.ca/holistic-testing-weave-quality-into-your-product/ · Forsgren, Humble & Kim, *Accelerate*, 2018 · DORA, *State of AI-assisted Software Development*, 2025, https://dora.dev/research/2025/dora-report/
