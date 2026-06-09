# CHI 2027 Reviewer-Risk Audit

This audit is written from the perspective of likely CHI reviewers for a human-agent interaction paper. The goal is not to make the proposal sound bigger than the study, but to make its contribution precise, valid, ethical, and reviewable.

## Likely Overall Verdict Before Revision

**Borderline / weak accept potential after strong execution.** The idea is timely and CHI-relevant because agent frameworks increasingly expose persona or "soul" specifications, while users and developers lack empirical guidance on whether these specifications are task-relevant or merely stylistic. The current proposal is strongest as a controlled exploratory study with methodological and design implications.

The main weakness is not the topic. The main weakness is construct validity: reviewers will ask whether "personality" is really role, style, verbosity, prompt strength, or agent quality. The experimental system and paper must therefore make the controls auditable.

## Reviewer Concerns and Required Fixes

| Risk | Reviewer version of the concern | Fix implemented in proposal/system |
|---|---|---|
| Role-personality confound | "Your exploratory agent may simply be doing the Problem Framer role." | Roles are fixed in both conditions; personality profiles are counterbalanced across roles; the UI hides personality labels; logs preserve role/personality mapping for analysis. |
| Style-only manipulation | "This is tone, not task behavior." | Prompts prohibit persona performance; output budgets are equal; questionnaire includes a style-only item; coding focuses on task behaviors. |
| Weak baseline | "The personality condition has more prompt engineering." | Neutral condition receives a strong balanced specification; both conditions share role prompts, team protocol, model, stage timing, turn order, and output constraints. |
| Small N | "N=12-16 cannot prove performance effects." | Position as controlled exploratory study; prioritize effect sizes, CIs, blind ratings, qualitative mechanisms, and transparent limitations. |
| Task equivalence | "Task A and B may differ in difficulty." | Add pilot difficulty validation and report task order/counterbalancing. |
| API variability | "LLM outputs are stochastic and non-reproducible." | Store prompts/responses/model/latency; set low temperature; use fixed stage protocol; recommend reporting model/date/settings and including anonymized prompts as supplement. |
| Ethics/privacy | "You record rich interaction data with an external AI provider." | Consent explains logs and external API; system warns against entering identifiable/confidential data; README requires IRB/contact replacement and data retention policy. |
| Demand characteristics | "Participants may infer the condition." | UI uses Team 1/Team 2 only; personality labels are never shown; final debrief occurs after all measures. |
| Measurement overload | "Questionnaires may fatigue participants." | Items are grouped by RQ and include only essential constructs; two-round design remains under a reasonable lab-session length. |
| CHI fit | "What is the contribution beyond a prompt trick?" | Frame contribution as personality specification as a role-independent interaction design layer for agent teams, with empirical mechanisms and design implications. |

## Paper Positioning

Use this as the paper's center of gravity:

> Personality specification is not treated as a claim that agents possess human personalities. It is studied as a developer-authored interaction design layer that may shape stable task-relevant tendencies in a fixed-role human-agent team.

The paper should not claim:

- Personality-differentiated teams are universally better.
- Big Five profiles fully transfer to LLM agents.
- Small-N task outcomes prove performance improvement.

The paper can credibly claim:

- Whether users perceive task-relevant differentiation beyond role and surface style.
- How differentiation changes coordination, agency, trust, cognitive load, and final-plan construction.
- What design controls are necessary when implementing personality-like specifications in agent teams.

## CHI 2027 Compliance Notes

According to the official CHI 2027 papers page checked during this revision, the full-paper deadline is **September 10, 2026 AoE**, with revise-and-resubmit continuing in the review cycle. CHI 2027 encourages 5,000-8,000 word submissions, requires attention to human-subjects ethics, AI-use policy, anonymization, accessibility, and reproducibility-oriented supplementary materials.

Practical implications:

- Prepare the protocol, survey text, prompts, and analysis scripts as anonymized supplementary material.
- Keep the main paper self-contained; do not force reviewers to read appendices to understand the method.
- Include an ethics note explaining consent, data capture, external API use, privacy, and IRB/local review status.
- Follow SIGCHI accessible submission guidance before submission, not after acceptance.
- Document AI use in writing and system construction according to ACM policy.

## Minimum Evidence Needed for Submission

Before writing the CHI paper, collect or produce:

1. Pilot manipulation validation with 3-5 independent raters.
2. Pilot task equivalence check for Task A/B.
3. Full experiment logs for 12-16 participants, with exclusions documented.
4. Post-task and comparative questionnaire exports.
5. At least 2 blind raters for final plans; 3 is better.
6. Qualitative coding of interaction logs with agreement or adjudication notes.
7. Example transcript excerpts showing task-relevant personality expression.
8. An anonymized supplement containing prompts, tasks, questionnaire, codebook, and analysis scripts.
