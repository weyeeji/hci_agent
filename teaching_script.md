# Presentation Script: Personality Specifications in Fixed-Role Human-Agent Teams

## Opening

Good morning everyone. Today I will introduce my CHI 2027 research project: **Personality Specifications in Fixed-Role Human-Agent Teams**.

The project asks a simple but increasingly important question: when developers give AI agents a personality, does that personality actually change collaboration in a meaningful way, or does it only change how the agent sounds?

This question matters because modern AI systems are moving beyond single chatbots. We increasingly see agent teams, where different agents have different roles, profiles, and system prompts. Developers can define not only what an agent does, but also how it behaves: whether it is exploratory, careful, collaborative, direct, playful, cautious, and so on.

The HCI challenge is that we do not yet know whether those specifications help users collaborate, or whether they create misleading impressions.

---

## Research Motivation

Many agent frameworks now allow personality-like configuration through persona prompts, system instructions, profile files, or documents such as `SOUL.md`.

In practice, these specifications often control tone, style, stance, and long-term behavior. But from a human-computer interaction perspective, this creates a deeper design question.

If an agent is described as exploratory, deliberative, or collaborative, does that change the way it contributes to the task? Or does it simply make the response sound more creative, more careful, or more friendly?

This distinction is important. If personality only changes surface style, then it may be mostly cosmetic. But if it changes task-relevant behavior, then personality specification could become a meaningful design layer for human-agent teams.

---

## Key Concept

In this project, I do not claim that AI agents have real human personalities.

Instead, I define **personality specification** as a developer-authored description of an agent's stable interactional tendency during collaborative work.

For example, a personality specification may influence how an agent explores alternatives, checks constraints, handles disagreement, responds to uncertainty, or coordinates with the user and other agents.

Importantly, personality is separated from role.

A role defines what part of the task the agent is responsible for. A personality specification defines how the agent enacts that role.

---

## Research Questions

The study has two research questions.

The first research question is:

**How do personality specifications contribute to perceived and task-relevant differentiation among agents within a fixed-role human-agent team?**

This asks whether users can actually distinguish agents in a meaningful way, and whether those differences are useful for the task rather than just differences in wording or tone.

The second research question is:

**How does personality-based differentiation within a fixed-role agent team shape human-agent team collaboration and task outcomes compared with a personality-neutral team?**

This asks whether personality-based differentiation affects coordination, user agency, trust, cognitive load, and the quality of the final plan.

---

## Literature Background

This project builds on four areas of prior work.

First, human-AI interaction guidelines emphasize that AI systems need to be understandable, controllable, and trustworthy. This is especially relevant because personality may change how predictable or trustworthy an agent feels.

Second, human-AI collaboration research shows that human plus AI does not automatically produce synergy. The value of collaboration depends on task type, interaction design, and the relative strengths of humans and AI.

Third, recent CHI work on LLM co-creation shows the importance of structured exploration. Systems like Luminate and AI-augmented brainwriting suggest that LLMs can support creative work when the interaction is organized around exploration, evaluation, and synthesis.

Fourth, recent LLM personality research shows that Big Five-style prompts can influence model outputs and collaboration outcomes. However, personality expression is shaped by role and style as well as by the personality prompt itself.

This creates the gap for my project: we need an HCI study that separates role, personality, communication style, and capability in a fixed-role human-agent team.

---

## Agent Team Design

The system uses a three-agent team.

The first agent is the **Problem Framer**. Its job is to clarify goals, identify weaknesses in the initial plan, and surface missing stakeholders or constraints.

The second agent is the **Solution Developer**. Its job is to propose improvements, expand possible paths, and combine ideas into executable options.

The third agent is the **Outcome Evaluator**. Its job is to check feasibility, risks, trade-offs, user experience, and evaluation metrics.

These roles are fixed in both experimental conditions.

This is important because I want to study personality as something separate from role.

---

## Personality Profiles

The personality-differentiated condition uses three hidden profiles.

The **Exploratory** profile is inspired by openness. It encourages the agent to broaden the task space, suggest alternative framings, and identify overlooked possibilities.

The **Deliberative** profile is inspired by conscientiousness. It encourages the agent to check goals, constraints, feasibility, risks, and missing details.

The **Collaborative** profile is inspired by agreeableness. It encourages the agent to integrate contributions, handle disagreement constructively, and preserve the user's agency.

The user never sees these personality labels. They only see the three role labels.

The personality profiles are counterbalanced across the three roles, so that personality is not confounded with role.

---

## Experimental Conditions

There are two conditions.

The first condition is a **personality-neutral fixed-role team**. The agents have the same three functional roles, but they do not have distinctive personality specifications. They follow a strong neutral prompt that asks them to be concise, professional, balanced, and task-relevant.

The second condition is a **personality-differentiated fixed-role team**. The agents have the same roles, same model, same information access, same turn order, and same output limits. The only difference is that each agent receives one hidden personality specification.

This design helps address a likely reviewer concern: that the personality team is simply better prompted. The neutral baseline is designed to be strong, not weak.

---

## Tasks

Participants complete two structurally matched open-ended plan optimization tasks.

Task A is to optimize an AI-for-research workshop plan for graduate students from non-AI backgrounds.

Task B is to optimize a graduate peer feedback workflow for papers and projects.

Both tasks start with an initial plan that is realistic but flawed. Participants collaborate with the agent team to diagnose problems, explore improvements, evaluate trade-offs, and write a final optimized plan.

The final plan can then be rated by blind raters.

---

## Study Flow

Each participant completes two rounds.

Each round has five stages.

First, the participant writes an initial diagnosis before seeing agent suggestions. This gives us a human baseline.

Second, the participant works with the agents to diagnose the main problems.

Third, the participant and agents explore multiple improvement directions.

Fourth, they evaluate trade-offs, risks, feasibility, and metrics.

Fifth, the same visible three-agent team can generate an editable team draft. The Problem Framer gives a final framing brief, the Solution Developer gives a solution brief, and the Outcome Evaluator integrates them into a draft that the participant must revise, confirm, and submit.

The task page is organized as a three-column chat interface. The left column keeps the task material visible. The center column works like a group chat, with avatars, message bubbles, recipient selection, and a large composer. The right column shows the agent directory and stage notes.

After each round, the participant completes a post-task questionnaire and rates each agent.

After both rounds, the participant completes a comparative questionnaire.

---

## Measurement

The study uses multiple sources of evidence.

For RQ1, I measure whether participants can distinguish the agents, whether the differences feel meaningful, whether the differences are task-relevant, and whether the agents mainly differ in wording or tone.

I also ask participants to rate each agent on descriptors such as exploratory, careful, collaborative, critical, distinctive, useful, overwhelming, and mainly stylistic.

For RQ2, I measure task contribution, coordination ease, user agency, trust, trust calibration, cognitive load, frustration, overload, and future preference.

The system also records interaction logs, target mode, selected target agent, stage notes, stage timing, final draft requests, API calls, final plans, and questionnaire responses.

Finally, blind raters evaluate the final plans on problem diagnosis, breadth of exploration, quality of improvements, trade-off reasoning, feasibility, coherence, and evaluation metrics.

---

## System Implementation

The experiment is implemented as a bilingual web system.

The frontend is built with React and supports English and Chinese switching.

The backend is built with Express and SQLite. It calls an OpenAI-compatible agent API using environment variables.

The system automatically assigns participants to counterbalanced groups. It hides condition and personality labels from participants, but stores them in the database for analysis.

It records consent, demographics, task notes, stage timing, user messages, selected agent targets, agent responses, model metadata, editable draft generation, final plans, questionnaires, and API logs.

The repository also includes an analysis script that exports clean CSV files and produces descriptive summaries, paired contrasts, bootstrap confidence intervals, and blind-rating reliability.

---

## Expected Contributions

This project has four expected contributions.

First, it offers a conceptual contribution by defining personality specification as a role-independent interaction design layer.

Second, it offers an empirical contribution by testing whether personality specifications create perceived and task-relevant differentiation in fixed-role agent teams.

Third, it offers a methodological contribution by providing a controlled experimental protocol that separates role, personality, communication style, and capability.

Fourth, it offers design implications for future agent frameworks, especially systems that allow developers to write persona or SOUL-like specifications.

---

## Reviewer Risks

There are several risks that CHI reviewers may raise.

One risk is that the study is actually about roles, not personality. I address this by keeping roles fixed across conditions and counterbalancing personality profiles across roles.

Another risk is that personality only changes communication style. I address this by controlling output length, prohibiting persona performance, including style-only questionnaire items, and coding task-relevant behaviors in transcripts.

A third risk is that the personality team has a stronger prompt. I address this by using a strong neutral baseline and keeping model, role prompts, information access, turn order, and output budget constant.

A fourth risk is the small sample size. I frame the study as a controlled exploratory study and focus on effect sizes, confidence intervals, qualitative mechanisms, and triangulation rather than strong claims of universal performance improvement.

---

## Closing

To summarize, this project studies whether personality specifications in AI agents are merely a matter of communication style, or whether they can become a meaningful design layer for human-agent teamwork.

The broader goal is to help designers and developers build agent teams that are not only technically capable, but also understandable, coordinatable, and respectful of user agency.

Thank you.
