# Glossary

Each entry gives **established** definitions with sources, then the meaning **in this model** where it differs or narrows. Established definitions are paraphrased. Check the originals before quoting them.

## Quality and its management

**Quality**
- *Established:*
  - Juran: "fitness for use".
  - Crosby: "conformance to requirements".
  - Weinberg: "value to some person".
  - ISO 9000:2015: the degree to which an object's inherent characteristics meet requirements. [J. M. Juran, *Quality Control Handbook*, 1951; P. Crosby, *Quality Is Free*, 1979; G. Weinberg, *Quality Software Management* vol. 1, 1992; ISO 9000:2015 §3.6.2]
- *In this model:* fitness for use of the **whole system** for the people it serves. The agreed claims are the current best hypothesis of what that means. A margin is kept above it, because the real threshold is unknown at the start.

**Quality assurance (QA)**
- *Established:* the part of quality management that provides **confidence** that quality requirements will be met. [ISO 9000:2015 §3.3.6]
- *In this model:* the mechanisms that make it impossible to ship what is not covered by evidence: barriers, required checks, calibration, change rules.

**Quality control (QC)**
- *Established:* the part of quality management focused on **meeting** quality requirements, typically by inspecting outputs. [ISO 9000:2015 §3.3.7]
- Deming argued against relying on it: build quality in instead of inspecting it in. [W. E. Deming, *Out of the Crisis*, 1982, point 3; https://deming.org/explore/fourteen-points/]

**Verification / validation**
- *Established:*
  - Verification: "Are we building the product right?"
  - Validation: "Are we building the right product?"
  - [B. W. Boehm, "Guidelines for Verifying and Validating Software Requirements and Design Specifications", 1979]
  - ISO 9000 adds that both require objective evidence. Verification is against specified requirements, validation against the intended use. [ISO 9000:2015 §3.8.12–13]
- *In this model:* probes verify claims. Validation happens in the learning step, when a surprise shows the claim itself was wrong.

## Testing

**Testing**
- *Established:*
  - ISO/IEC/IEEE 29119-1: activities that discover or evaluate properties of the things under test.
  - Kaner: an empirical, technical investigation that gives stakeholders information about quality.
  - Dijkstra: testing can show the presence of bugs, never their absence.
  - [ISO/IEC/IEEE 29119-1:2022; C. Kaner, "Exploratory Testing", QAI 2006; E. W. Dijkstra, *Notes on Structured Programming*, 1970]
- *In this model:* **learning about a system by observing it**, so that claims can be evaluated. It is a human activity, and checking is one tool within it.

**Checking**
- *Established:* evaluation by applying algorithmic decision rules to specific observations. This is what a machine can do. Testing is the wider human activity of evaluating by learning through exploration and experimentation. [J. Bach, M. Bolton, "Testing and Checking Refined", 2013, https://www.satisfice.com/blog/archives/856]
- *In this model:* what a probe does. Probes check, and humans test.

**Acceptance test**
- *Established:* a test that shows whether a system meets the needs of its users or customers, at system level and in their terms. ATDD writes these tests before the implementation. [Humble & Farley, *Continuous Delivery*, 2010, ch. 8; G. Adzic, *Specification by Example*, 2011]
- *In this model:* replaced by the more general **claim**, which also covers the ship and observe modes and non-software systems.

## The model's own terms

**Claim**
- A statement about observable behaviour of the form "when X happens, I observe Y".
- It has three parts: a **rule** that holds for all cases, **examples** that must hold, and **counterexamples**, which are wrong systems that must fail.

**Specification**
- The set of claims, in human language, owned by the owner.
- This is close to *executable specification* in BDD [Adzic 2011]. Here, however, the executable part is kept separate in the probes.

**Contract**
- What is observable from the outside: API schema, CLI, visible labels and roles, events, files. Never internal names.
- Requirement levels follow RFC 2119 (MUST, SHOULD, MAY). [https://www.rfc-editor.org/rfc/rfc2119]
- Related: hexagonal architecture's *ports* [A. Cockburn, 2005] and *consumer-driven contracts* [I. Robinson, 2006, https://martinfowler.com/articles/consumerDrivenContracts.html].

**Probe**
- Code (or a person) that makes a claim executable against the system as a black box, and produces evidence.
- It corresponds to Farley's *application driver* or *protocol driver* layer. It is renamed here because *driver* already means something in pair programming.

**Evidence**
- What a probe leaves behind: output, trace, screenshot, capture excerpt, a human answer. It shows *why* a verdict was reached.

**Verdict**
- The result of a probe for one claim.
- Proposed values: pass ✅, fail ❌, waiting for a human ⏳, not checkable ❓, probe broken ⚠ (the probe failed, not the system), stale ⌛ (the evidence has expired).
- Established cousins: TTCN-3 (pass / fail / inconc / error), Allure (failed vs. broken).

**Owner / builder / probe author**
- The **owner** decides what "done" means and approves changes to the specification.
- The **builder** writes the implementation.
- The **probe author** writes the probes.
- These are roles, not people. Humans may see everything. The barrier applies only to AI builders and AI probe authors.

## Oracles and techniques

**Test oracle**
- *Established:* the mechanism that decides whether observed behaviour is correct for a given input. The term is commonly attributed to Howden (1978). The *oracle problem* is the difficulty of obtaining one. [E. T. Barr et al., "The Oracle Problem in Software Testing: A Survey", IEEE TSE 41(5), 2015]
- *Kinds:*
  - **explicit:** the expected value is written down.
  - **implicit:** a crash or timeout counts as wrong.
  - **property:** a rule that holds for all inputs.
  - **differential:** compare against another implementation.
  - **metamorphic:** a relation between two runs.
  - **human:** a person judges.
  - **assisted:** an AI judges and a human confirms.
- *In this model:* use the cheapest oracle that is still trustworthy for each claim. Humans sit at the start of the chain.

**Property-based testing**
- Generate many random inputs and check a property for each. When one fails, *shrink* it to the smallest failing case.
- [K. Claessen, J. Hughes, "QuickCheck", ICFP 2000; intro: https://hypothesis.works/articles/what-is-property-based-testing/]

**Fuzzing**
- Feeding large amounts of random or malformed input to a program, originally to find crashes. That uses an implicit oracle.
- [B. P. Miller, L. Fredriksen, B. So, "An Empirical Study of the Reliability of UNIX Utilities", CACM 33(12), 1990]
- With a property as oracle, fuzzing becomes property-based testing.

**Mutation testing**
- Deliberately introduce small faults ("mutants") into the code and check whether the tests catch them. It measures the tests, not the code.
- [R. A. DeMillo, R. J. Lipton, F. G. Sayward, IEEE Computer 11(4), 1978]

**Fault seeding**
- Plant known faults and use the share found to estimate how good the checking is.
- [H. D. Mills, IBM report, 1972]
- *In this model:* counterexamples are turned into fake systems that the probes must reject.

**Metamorphic testing**
- Change the input in a way that should not change the output, or should change it predictably, and check that relation.
- [T. Y. Chen, S. C. Cheung, S. M. Yiu, "Metamorphic Testing: A New Approach for Generating Next Test Cases", HKUST-CS98-01, 1998]

**Differential testing**
- Run the same input against two implementations and compare.
- [W. M. McKeeman, "Differential Testing for Software", Digital Technical Journal 10(1), 1998]
- *In this model:* old app vs. new app in a rewrite, and two independent probes.

## Effects and practices

**Goodhart's law**
- When a measure becomes a target, it stops being a good measure.
- [C. Goodhart, 1975; common phrasing by M. Strathern, 1997]
- *In this model:* the reason the builder must not see the probes.

**Driver / navigator, strong-style pairing**
- In pair programming the *driver* types and the *navigator* thinks ahead.
- In strong-style pairing, an idea must go through the other person's hands to reach the computer.
- [L. Falco, 2014, https://llewellynfalco.blogspot.com/2014/06/llewellyns-strong-style-pairing.html]

**PDSA**
- Plan–Do–Study–Act. Deming's preferred name for the improvement cycle, with *study* instead of *check* to stress learning over inspection. [https://deming.org/explore/pdsa/]
