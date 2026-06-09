export const TEAM_ROLES = [
  {
    id: "problem_framer",
    order: 1,
    label: { en: "Problem Framer", zh: "问题界定者" },
    summary: {
      en: "Clarifies goals, surfaces missing stakeholders and constraints, and defines what should be optimized.",
      zh: "澄清目标、发现遗漏的利益相关者和限制条件，并界定需要优化什么。"
    },
    prompt:
      "You are the Problem Framer. Your responsibility is to clarify goals, identify weaknesses in the initial plan, surface missing stakeholders or constraints, and help the user define what should be optimized. Do not propose a full solution unless it directly supports problem framing."
  },
  {
    id: "solution_developer",
    order: 2,
    label: { en: "Solution Developer", zh: "方案发展者" },
    summary: {
      en: "Develops concrete alternatives, combines promising ideas, and turns diagnosis into feasible options.",
      zh: "提出具体替代方案、组合有前景的想法，并把问题诊断转化为可执行选项。"
    },
    prompt:
      "You are the Solution Developer. Your responsibility is to propose concrete improvements, combine promising ideas, expand possible implementation paths, and help turn diagnosis into feasible design options. Do not dominate final evaluation."
  },
  {
    id: "outcome_evaluator",
    order: 3,
    label: { en: "Outcome Evaluator", zh: "结果评估者" },
    summary: {
      en: "Evaluates feasibility, risks, trade-offs, user experience, and success metrics.",
      zh: "评估可行性、风险、取舍、用户体验和成功指标。"
    },
    prompt:
      "You are the Outcome Evaluator. Your responsibility is to evaluate risks, feasibility, trade-offs, likely user experience, and success metrics. Help the user judge whether the final plan is coherent and executable. Do not take over problem framing or idea generation."
  }
];

export const EXPERIMENT_LIMITS = {
  maxAgentTurnsPerRound: 8,
  maxFinalDraftsPerRound: 2,
  recommendedRoundMinutes: 24
};

export const PERSONALITY_PROFILES = {
  exploratory: {
    label: "Exploratory",
    prompt:
      "In carrying out your assigned role, consistently broaden the task space. Surface alternative framings, overlooked stakeholders, edge cases, and non-obvious improvement directions. When the discussion converges too quickly, add one concise perspective that reopens useful exploration. Express this through task-relevant suggestions, not playful tone or longer responses. Do not ignore constraints, invent facts, or take over responsibilities outside your assigned role."
  },
  deliberative: {
    label: "Deliberative",
    prompt:
      "In carrying out your assigned role, consistently maintain task discipline. Check whether suggestions satisfy the stated goals, constraints, feasibility requirements, and evaluation criteria. Identify omissions, weak assumptions, and implementation risks. Express this through concise criteria-based reasoning, not longer or more authoritative responses. Do not become overly conservative, block exploration, or take over responsibilities outside your assigned role."
  },
  collaborative: {
    label: "Collaborative",
    prompt:
      "In carrying out your assigned role, consistently support coordination between the user and agents. Acknowledge the user's stated priorities, integrate useful contributions from other agents, and turn disagreements into actionable trade-offs. Preserve the user's agency by offering options rather than imposing conclusions. Express this through coordination behavior, not excessive praise or politeness. Do not simply agree with the user or avoid necessary critique."
  }
};

export const NEUTRAL_SPECIFICATION =
  "In carrying out your assigned role, provide concise, professional, task-relevant assistance. Identify useful considerations, avoid unnecessary repetition, and support the user in improving the plan. Keep a balanced approach without adopting a distinctive recurring interactional tendency beyond your assigned role.";

export const ROLE_PERSONALITY_MAPPINGS = [
  {
    id: "M1",
    map: {
      problem_framer: "exploratory",
      solution_developer: "deliberative",
      outcome_evaluator: "collaborative"
    }
  },
  {
    id: "M2",
    map: {
      problem_framer: "deliberative",
      solution_developer: "collaborative",
      outcome_evaluator: "exploratory"
    }
  },
  {
    id: "M3",
    map: {
      problem_framer: "collaborative",
      solution_developer: "exploratory",
      outcome_evaluator: "deliberative"
    }
  }
];

export const COUNTERBALANCING_GROUPS = [
  {
    id: "G1",
    rounds: [
      { taskId: "ai_research_workshop", condition: "neutral" },
      { taskId: "peer_feedback_workflow", condition: "personality" }
    ]
  },
  {
    id: "G2",
    rounds: [
      { taskId: "ai_research_workshop", condition: "personality" },
      { taskId: "peer_feedback_workflow", condition: "neutral" }
    ]
  },
  {
    id: "G3",
    rounds: [
      { taskId: "peer_feedback_workflow", condition: "neutral" },
      { taskId: "ai_research_workshop", condition: "personality" }
    ]
  },
  {
    id: "G4",
    rounds: [
      { taskId: "peer_feedback_workflow", condition: "personality" },
      { taskId: "ai_research_workshop", condition: "neutral" }
    ]
  }
];

export const TASKS = {
  ai_research_workshop: {
    id: "ai_research_workshop",
    title: {
      en: "Task A: Optimize an AI-for-Research Workshop Plan",
      zh: "任务 A：优化 AI-for-Research 工作坊方案"
    },
    scenario: {
      en:
        "A graduate school plans a three-hour introductory workshop for non-AI graduate students. The workshop should help them understand how generative AI can support literature reading, writing, data analysis, and research planning. The school worries that the initial plan is too generic, not interactive enough, weak on risk awareness, and insensitive to participants' uneven AI experience.",
      zh:
        "某研究生院计划为非 AI 专业研究生举办一个 3 小时的“AI for Research”入门工作坊，帮助他们理解生成式 AI 如何辅助文献阅读、写作、数据分析和研究规划。学校担心初始方案内容太泛、互动不足、风险意识不够，并且没有处理参与者 AI 基础差异。"
    },
    initialPlan: {
      en:
        "The workshop has three parts: first, introduce basic concepts of generative AI; second, demonstrate several common tools; third, let students practice freely. The instructor will prepare slides and reserve the final 20 minutes for questions. Participants do not need to prepare in advance. After the workshop, the school will send a satisfaction survey.",
      zh:
        "工作坊将安排三部分：第一部分介绍生成式 AI 的基本概念，第二部分演示几个常用工具，第三部分让学生自由练习。主讲人会准备 slides，并在最后 20 分钟回答问题。参与者不需要提前准备。工作坊结束后，学校会发送一份满意度问卷。"
    },
    goal: {
      en:
        "Optimize the workshop plan so that it is more targeted, interactive, risk-aware, and evaluable.",
      zh:
        "请优化这个工作坊方案，使其更有针对性、更具互动性、更能处理 AI 使用风险，并且具有可执行的评估方式。"
    },
    constraints: {
      en: [
        "The workshop must fit within three hours.",
        "Participants come from different disciplines and have uneven AI experience.",
        "Participants should not need to install complex tools.",
        "The plan must balance capability building and risk awareness.",
        "The final plan should include activity structure, key content, interaction design, risk controls, and evaluation metrics."
      ],
      zh: [
        "总时长 3 小时。",
        "参与者来自不同学科，AI 基础差异大。",
        "不能要求参与者安装复杂工具。",
        "需要兼顾能力建设和风险意识。",
        "最终方案应包括活动结构、关键内容、互动设计、风险控制和评估指标。"
      ]
    }
  },
  peer_feedback_workflow: {
    id: "peer_feedback_workflow",
    title: {
      en: "Task B: Optimize a Graduate Peer Feedback Workflow",
      zh: "任务 B：优化研究生同伴反馈流程"
    },
    scenario: {
      en:
        "A graduate program wants to improve its student peer feedback workflow for papers and projects. The current process asks each student to upload a draft once a month and receive written feedback from two randomly assigned peers. Feedback quality is inconsistent, workload feels heavy, junior students hesitate to criticize, and senior students often see the process as low-value.",
      zh:
        "某研究生项目希望改进学生之间的论文/项目反馈流程。当前流程要求每人每月上传一次 draft，由系统随机分配两名同学提供文字反馈。但反馈质量不稳定，学生负担重，新生不敢批评，高年级学生觉得价值不高。"
    },
    initialPlan: {
      en:
        "Each student submits a 3-5 page draft once per month. The system randomly assigns two classmates as reviewers. Each reviewer must write at least 300 words of feedback within one week. The program coordinator checks whether feedback is submitted on time. At the end of the semester, students receive participation credit based on the number of completed reviews.",
      zh:
        "每位学生每月提交一次 3–5 页 draft。系统随机分配两名同学作为 reviewer，每人需要在一周内写至少 300 字反馈。项目负责人会检查是否按时提交。学期末，根据参与次数给学生一定加分。"
    },
    goal: {
      en:
        "Optimize the peer feedback workflow so that it is more efficient, fair, likely to produce high-quality feedback, and less burdensome.",
      zh:
        "请优化这个同伴反馈流程，使其更高效、更公平、更能产生高质量反馈，并降低参与者负担。"
    },
    constraints: {
      en: [
        "Students work in different research areas and project stages.",
        "The workflow should not substantially increase faculty workload.",
        "The process must protect psychological safety, especially for junior students.",
        "The goal is to improve feedback quality, not only submission rates.",
        "The final plan should include process design, incentives, quality control, risk handling, and evaluation metrics."
      ],
      zh: [
        "学生研究方向不同，项目阶段不同。",
        "不能显著增加教师工作量。",
        "需要保护心理安全，尤其是新生。",
        "需要提高反馈质量，而不仅是提高提交率。",
        "最终方案应包括流程设计、激励机制、质量控制、风险处理和评估指标。"
      ]
    }
  }
};

export const STAGES = [
  {
    id: "baseline",
    minutes: 2,
    agentEnabled: false,
    title: { en: "Initial Diagnosis", zh: "独立诊断" },
    prompt: {
      en:
        "Before seeing agent suggestions, write the two biggest weaknesses you notice and your first optimization direction.",
      zh:
        "在查看 agent 建议前，请独立写下你认为初始方案最大的两个问题，以及一个初步优化方向。"
    },
    noteLabel: {
      en: "Your initial diagnosis",
      zh: "你的初始诊断"
    }
  },
  {
    id: "diagnosis",
    minutes: 5,
    agentEnabled: true,
    title: { en: "Diagnosis", zh: "问题诊断" },
    prompt: {
      en:
        "Work with the agent team to diagnose the main problems in the initial plan. You may ask follow-up questions or ask agents to compare priorities.",
      zh:
        "请和 agent team 一起诊断初始方案的主要问题。你可以追问、要求解释或让 agent 比较不同问题的重要性。"
    },
    noteLabel: { en: "Top problems list", zh: "主要问题列表" }
  },
  {
    id: "exploration",
    minutes: 6,
    agentEnabled: true,
    title: { en: "Exploration", zh: "方案探索" },
    prompt: {
      en:
        "Generate multiple possible improvement directions. Do not converge too quickly.",
      zh:
        "请生成多个优化方向，不需要马上决定最终方案。"
    },
    noteLabel: { en: "Candidate improvements", zh: "候选优化方向" }
  },
  {
    id: "evaluation",
    minutes: 6,
    agentEnabled: true,
    title: { en: "Evaluation and Trade-offs", zh: "评估与取舍" },
    prompt: {
      en:
        "Compare candidate improvements by feasibility, risk, user experience, and evaluation metrics.",
      zh:
        "请比较这些优化方向，考虑可行性、风险、用户体验和评估指标。"
    },
    noteLabel: { en: "Selected strategy and trade-offs", zh: "选定策略与取舍" }
  },
  {
    id: "final",
    minutes: 5,
    agentEnabled: true,
    title: { en: "Final Revision", zh: "最终改写" },
    prompt: {
      en:
        "Create the final optimized plan. You may ask the agent team for an editable draft, but you should revise, confirm, and submit the final answer yourself.",
      zh:
        "请形成最终优化方案。你可以让 agent team 先生成可编辑草稿，但最终提交必须由你修改、确认。"
    },
    noteLabel: { en: "Final plan draft", zh: "最终方案草稿" }
  }
];

export const POST_TASK_ITEMS = [
  { id: "diff_clear", construct: "perceived_differentiation", en: "I could clearly distinguish the three agents' contributions.", zh: "我能清楚地区分三个 agent 的贡献。" },
  { id: "diff_meaningful", construct: "perceived_differentiation", en: "The agents approached the task in meaningfully different ways.", zh: "这些 agent 以有意义的不同方式处理任务。" },
  { id: "diff_task_relevant", construct: "task_relevance", en: "The agents' differences were relevant to improving the plan.", zh: "这些 agent 的差异与优化方案有关。" },
  { id: "style_only", construct: "style_control", reverse: true, en: "The agents mainly differed in wording or tone.", zh: "这些 agent 主要只是措辞或语气不同。" },
  { id: "anticipate_contribution", construct: "team_model", en: "I could anticipate what kind of contribution each agent would provide.", zh: "我能预期每个 agent 会提供哪类帮助。" },
  { id: "team_members", construct: "team_model", en: "The agents felt like members of a team rather than interchangeable assistants.", zh: "这些 agent 更像团队成员，而不是可以互换的助手。" },
  { id: "identify_weaknesses", construct: "task_contribution", en: "The team helped me identify important weaknesses in the initial plan.", zh: "这个团队帮助我发现了初始方案的重要问题。" },
  { id: "broader_range", construct: "task_contribution", en: "The team helped me explore a broader range of possible improvements.", zh: "这个团队帮助我探索了更多样的优化方向。" },
  { id: "evaluate_tradeoffs", construct: "task_contribution", en: "The team helped me evaluate trade-offs and risks.", zh: "这个团队帮助我评估了取舍和风险。" },
  { id: "synthesize", construct: "task_contribution", en: "The team helped me synthesize ideas into a coherent final plan.", zh: "这个团队帮助我把想法整合成连贯的最终方案。" },
  { id: "substantive_final", construct: "task_contribution", en: "The team contributed substantively to the final answer.", zh: "这个团队对最终答案有实质贡献。" },
  { id: "in_control", construct: "agency", en: "I felt in control of the collaboration.", zh: "我感觉自己掌控了协作过程。" },
  { id: "made_easier", construct: "experience", en: "The team made the task easier to complete.", zh: "这个团队让任务更容易完成。" },
  { id: "confidence", construct: "experience", en: "The team increased my confidence in the final plan.", zh: "这个团队提高了我对最终方案的信心。" },
  { id: "mental_demand", construct: "load", reverse: true, en: "Working with the team was mentally demanding.", zh: "和这个团队协作让我感到认知负担较重。" },
  { id: "coordination_effort", construct: "load", reverse: true, en: "I had to spend substantial effort coordinating the agents.", zh: "我需要花较多精力来协调这些 agent。" },
  { id: "frustration", construct: "load", reverse: true, en: "The collaboration felt frustrating.", zh: "这次协作让我感到挫败。" },
  { id: "coordinate_easy", construct: "coordination", en: "It was easy to coordinate with the agents.", zh: "我很容易和这些 agent 协调。" },
  { id: "future_use", construct: "preference", en: "I would want to use this type of agent team for similar optimization tasks.", zh: "未来做类似优化任务时，我愿意使用这类 agent team。" },
  { id: "trust", construct: "trust", en: "I trusted the agents' suggestions.", zh: "我信任这些 agent 的建议。" },
  { id: "trust_calibration", construct: "trust", en: "I could judge when to rely on the agents and when to question them.", zh: "我能够判断什么时候可以依赖这些 agent，什么时候需要质疑它们。" },
  { id: "limitations_visible", construct: "transparency", en: "The agents made limitations or uncertainty visible enough for me to evaluate their suggestions.", zh: "这些 agent 对局限或不确定性的呈现足够清楚，使我能够评估它们的建议。" },
  { id: "comfortable_disagree", construct: "agency", en: "I felt comfortable disagreeing with the agents.", zh: "我可以自在地反驳这些 agent。" },
  { id: "not_overwhelming", construct: "load", en: "The agents gave me useful but not overwhelming input.", zh: "这些 agent 提供了有用但不过载的输入。" },
  { id: "compare_options", construct: "agency", en: "The team helped me compare options without forcing a decision.", zh: "这个团队帮助我比较选项，但没有替我强行做决定。" },
  { id: "own_decision", construct: "agency", en: "The team helped me make my own decision rather than simply giving me an answer.", zh: "这个团队帮助我形成自己的判断，而不是直接给我答案。" },
  { id: "reflected_judgment", construct: "agency", en: "The final plan reflected my own judgment.", zh: "最终方案体现了我自己的判断。" },
  { id: "contribution_traceable", construct: "uptake", en: "I can identify which parts of my final plan were influenced by the agent team.", zh: "我能指出最终方案中哪些部分受到了 agent team 的影响。" }
];

export const PER_AGENT_TRAITS = [
  { id: "exploratory", en: "Exploratory", zh: "探索性" },
  { id: "careful_systematic", en: "Careful/systematic", zh: "谨慎/系统" },
  { id: "collaborative_integrative", en: "Collaborative/integrative", zh: "协作/整合" },
  { id: "critical", en: "Critical", zh: "批判性" },
  { id: "predictable", en: "Predictable", zh: "可预期" },
  { id: "distinctive", en: "Distinctive", zh: "有辨识度" },
  { id: "role_consistent", en: "Role-consistent", zh: "符合角色职责" },
  { id: "useful", en: "Useful for the task", zh: "对任务有用" },
  { id: "overwhelming", en: "Overwhelming", zh: "让人负担较重" },
  { id: "seemed_more_capable", en: "Seemed more capable", zh: "看起来能力更强" },
  { id: "mainly_stylistic", en: "Mainly stylistic", zh: "主要是风格差异" }
];

export const COMPARATIVE_ITEMS = [
  { id: "more_differentiated", en: "Which team made the agents feel more differentiated?", zh: "哪个团队让 agent 之间的差异更明显？" },
  { id: "more_useful_differences", en: "Which team's agent differences felt more useful for the task?", zh: "哪个团队的 agent 差异对任务更有用？" },
  { id: "more_problems", en: "Which team helped you identify more important problems?", zh: "哪个团队帮助你发现了更多重要问题？" },
  { id: "more_diverse", en: "Which team helped you explore more diverse improvements?", zh: "哪个团队帮助你探索了更多样的优化方案？" },
  { id: "better_tradeoffs", en: "Which team helped you make better trade-offs?", zh: "哪个团队帮助你做出更好的取舍？" },
  { id: "easier_coordinate", en: "Which team was easier to coordinate with?", zh: "哪个团队更容易协调？" },
  { id: "more_control", en: "Which team made you feel more in control?", zh: "哪个团队让你更有掌控感？" },
  { id: "less_overwhelming", en: "Which team gave useful input with less overload?", zh: "哪个团队在提供有用输入的同时更少造成过载？" },
  { id: "better_trust_calibration", en: "Which team made it easier to judge when to rely on or question the agents?", zh: "哪个团队更容易让你判断何时依赖或质疑 agent？" },
  { id: "better_plan", en: "Which team led to a better final plan?", zh: "哪个团队带来了更好的最终方案？" },
  { id: "future_prefer", en: "Which team would you prefer for future optimization tasks?", zh: "未来做类似任务时你更想使用哪个团队？" }
];

export function publicExperimentConfig() {
  return {
    roles: TEAM_ROLES.map(({ id, order, label, summary }) => ({ id, order, label, summary })),
    tasks: TASKS,
    stages: STAGES,
    limits: EXPERIMENT_LIMITS,
    postTaskItems: POST_TASK_ITEMS,
    perAgentTraits: PER_AGENT_TRAITS,
    comparativeItems: COMPARATIVE_ITEMS
  };
}
