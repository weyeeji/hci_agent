# CHI 2027 论文 Proposal

# 超越说话风格：固定角色 Human-Agent Team 中 Personality Specification 的任务相关协作差异

> **Tentative English Title**: *Beyond Communication Style: Personality Specifications in Fixed-Role Human-Agent Teams*  
> **目标会议**：ACM CHI 2027 Full Papers  
> **研究类型**：Controlled exploratory within-subject user study / Human-agent team interaction study  
> **预计受试者**：12-16 名 AI/CS/HCI 方向博士生、高年级研究生或有 LLM 使用经验的研究人员  
> **系统产物**：一个可部署的中英文双语 Web 实验系统，完整支持知情同意、背景问卷、两轮 counterbalanced 人机协作任务、任务后问卷、最终比较问卷、debrief、日志记录、数据导出与分析脚本。

---

## 1. 一句话核心主张

本研究不声称 LLM agent 真的“拥有”人格，而是把 **personality specification** 视为一种开发者编写的、独立于功能角色的 **human-agent team interaction design layer**，研究它是否能在固定角色的多 agent 团队中产生用户可感知、任务相关、可分析的协作差异，而不仅仅是改变语气或措辞。

---

## 2. 摘要

越来越多 agent 框架允许开发者通过 system prompt、persona prompt、`SOUL.md`、agent profile 等方式定义 agent 的“personality”“voice”“stance”或长期互动倾向。然而，从 HCI 和 human-agent collaboration 的角度看，一个关键问题仍未被充分回答：这类 personality specification 到底能否产生任务相关的协作差异，还是主要只是改变 agent 的说话风格？

本研究聚焦固定角色 human-agent team。我们将 personality specification 定义为开发者编写的、独立于 role 的稳定互动倾向描述，它影响 agent 如何拓展问题空间、检查约束、处理分歧、回应不确定性、整合团队贡献，但不改变 agent 的功能角色、模型能力、信息访问、工具访问、发言顺序或输出预算。研究设计比较两种 team：一种是 personality-neutral fixed-role team，另一种是在相同固定角色上加入隐藏 personality specifications 的 personality-differentiated team。三个功能角色始终固定为 Problem Framer、Solution Developer 和 Outcome Evaluator；三个 personality profiles 为 Exploratory、Deliberative 和 Collaborative，并在角色之间 counterbalance。

每位参与者完成两个结构等价的开放式方案优化任务：一个关于 AI-for-Research 工作坊设计，另一个关于研究生同伴反馈流程设计。系统通过中英文双语 Web 实验平台完整记录 consent、背景信息、阶段笔记、用户消息、agent 回复、API 调用、阶段耗时、最终方案、任务后问卷、per-agent rating 和最终比较问卷。研究通过多源证据回答两个 RQ：personality specification 是否促成 task-relevant agent differentiation，以及这种 differentiation 如何影响协作过程、用户 agency、trust、认知负担和最终任务结果。

本研究预期贡献包括：概念上明确 personality specification 作为 role-independent interaction design layer；实证上检验其在 fixed-role agent team 中的感知与任务相关差异；方法上提供区分 role、personality、communication style 和 capability 的受控实验范式；设计上为 SOUL/persona-like agent specification 提供可操作的 HCI 启示。

---

## 3. 研究动机

Agent 系统正在从单个 chatbot 走向多个可配置 agent 的协作结构。开发者不再只写“这个 agent 负责什么”，还会写“这个 agent 应该如何说话、如何判断、如何与用户相处、如何长期保持某种互动倾向”。这类实践在工程社区中已经很常见，例如 persona prompt、system instruction、profile file、`SOUL.md` 等。

问题在于：HCI 研究还没有充分说明这类 personality specification 在团队协作中到底承担什么设计功能。它可能只是让 agent 听起来更活泼、更严谨或更友好；也可能更深地影响用户如何区分不同 agent、如何预期每个 agent 的贡献、如何协调团队意见、如何信任或反驳 agent、以及最终如何形成任务产出。

在单 agent 场景中，personality 往往容易被理解为 tone、persona 或 rapport。但在多 agent team 中，personality specification 有更复杂的设计意义：如果多个 agent 已经有固定功能角色，那么 personality 是否仍能独立产生差异？如果能，这种差异是 task-relevant，还是只是 communication style？如果用户感知到这些差异，他们会更容易形成 team mental model，还是会产生额外协调负担？这些问题直接关系到未来 agent framework 如何设计“角色”“人格”“voice”“team protocol”和“用户控制”。

因此，本研究的中心不是问“哪种 personality 最好”，也不是证明 agent 有类似人类的稳定人格，而是问：

> **personality specification 是否可以成为 human-agent team 中一个有效、可控、可审计的 interaction design layer？**

---

## 4. Research Questions

### RQ1

**How do personality specifications contribute to perceived and task-relevant differentiation among agents within a fixed-role human-agent team?**

中文解释：

> 在一个固定角色结构的 human-agent team 中，personality specification 如何促成用户可感知、且与任务相关的 agent 差异化？

RQ1 关注 construct-level 问题：personality specification 是否真的作为设计变量成立？用户是否能感知到 agent 之间稳定差异？这些差异是否体现在任务行为上，而不仅仅是 wording、tone、politeness 或 verbosity？

### RQ2

**How does personality-based differentiation within a fixed-role agent team shape human-agent team collaboration and task outcomes compared with a personality-neutral team?**

中文解释：

> 相比 personality-neutral agent team，固定角色团队中的 personality-based differentiation 如何影响 human-agent team 的协作过程和任务结果？

RQ2 关注 collaboration-level 问题：如果 personality specification 确实产生 agent differentiation，那么这种差异是否影响用户的协调策略、agency、trust、认知负担、贡献采纳、最终方案质量和未来使用偏好？

这两个 RQ 形成递进关系：RQ1 先检验 personality specification 是否产生有意义的 agent differentiation；RQ2 再检验这种 differentiation 是否对 human-agent teamwork 有影响。

---

## 5. 详细 Literature Review：研究现状与研究 Gap

### 5.1 Human-AI interaction 设计规范：从“能力透明”到“用户控制”

Human-AI interaction 的经典设计规范强调，AI 系统具有不确定性、概率性和上下文敏感性，因此用户需要理解系统能做什么、何时会出错、如何控制或纠正系统。Amershi 等人在 CHI 2019 的 *Guidelines for Human-AI Interaction* 中总结了 20 多年 AI-infused system 设计经验，指出 AI 行为的不一致和不可预测会混淆用户、降低信心，并影响用户是否能有效理解和控制 AI 系统 [1]。这对本研究很重要，因为 personality specification 本质上会改变 agent 的可预期性：好的 personality specification 可能帮助用户形成稳定预期，坏的 specification 则可能让用户把风格误读为能力或权威。

现有 HAI guideline 主要面向单个 AI-infused system 或单个 AI assistant，关注透明度、错误处理、用户控制、信任校准和交互反馈。但在多 agent team 中，用户面对的不是一个统一系统，而是多个具有不同角色和可能不同互动倾向的“队友”。因此，已有 guideline 不能直接回答：当多个 agent 同时给出建议时，应该如何设计它们的差异？差异应该来自 functional role、personality tendency，还是 communication style？用户又如何建立对 team 的 mental model？

**对本研究的启示**：系统必须支持用户 agency、透明记录、可审计 prompt、可控输出长度和 debrief；问卷必须测量 trust calibration、agency、overload、coordination ease，而不仅是满意度。

### 5.2 Human-AI collaboration：AI 并不自动带来 synergy

Human-AI collaboration 研究表明，“人 + AI”并不天然优于人或 AI 单独工作。Vaccaro、Almaatouq 与 Malone 的 2024 systematic review and meta-analysis 分析了 106 个实验、370 个 effect sizes，发现 human-AI systems 平均上优于 human alone，但并不一定优于 human alone 和 AI alone 中较强的一方 [2]。他们还指出，任务类型和人/AI 相对能力会显著影响协作表现。这意味着，研究 human-agent team 不能只假设“多 agent 更好”或“更有人格更好”，而必须解释协作机制、任务类型、用户控制和任务结果之间的关系。

本研究选择 open-ended plan optimization task，而不是封闭式正确答案任务，原因也来自这一文献线索：开放式任务需要 framing、generation、evaluation 和 synthesis，这些过程更可能让不同 interactional tendency 发挥作用。与其检验 agent 是否让用户“答对”，不如检验 agent differentiation 如何影响用户探索问题空间、处理取舍和形成最终方案。

**研究 gap**：已有 human-AI collaboration 研究多比较 AI assistance 是否存在、AI 是否给解释、AI 与人相对表现如何；较少研究在一个多 agent team 内部，不同 agent 的稳定互动倾向如何影响用户协调与产出。

### 5.3 Human-AI co-creation：结构化探索可以避免过早收敛

近年 CHI 中关于 LLM co-creation 的研究强调，生成式 AI 的价值不只是给出一个答案，而是帮助用户探索更大的设计空间。Suh 等人的 Luminate 指出，现有 LLM 交互范式容易让用户快速收敛到有限想法，而结构化生成、探索、评价和综合可以更好地释放 LLM 的创意潜力 [3]。Shaer 等人的 AI-Augmented Brainwriting 将 LLM 放入群体创意流程，区分 divergence 和 convergence，并发现 LLM 能支持 idea generation 和 idea evaluation [4]。

这些研究为本 proposal 的任务流程提供了直接方法依据：参与者不是一次性问 chatbot，而是按 Initial Diagnosis、Diagnosis、Exploration、Evaluation and Trade-offs、Final Revision 五个阶段推进。这样做可以让 personality profiles 在不同阶段表现为可观察的 task behavior：Exploratory 更可能贡献 alternative framing，Deliberative 更可能贡献 constraint checking，Collaborative 更可能贡献 synthesis 和 agency support。

**研究 gap**：co-creation 研究通常关注 LLM 如何扩展 design space 或支持 ideation/evaluation，但较少研究多个 agent 在固定角色下的 personality-based differentiation 是否帮助用户理解团队结构、协调不同建议并形成最终方案。

### 5.4 LLM personality 与 Big Five prompt：可控但不等于稳定人格

LLM personality 研究快速增长。Big5-Scaler 提出用自然语言 prompt 和数值 trait values 控制 LLM 的 Big Five 表达，并发现 prompt 可以诱发可区分的人格表达，但效果受到 prompt 类型和强度影响 [5]。Duan 等人从 human simulation 角度研究 Big Five traits 对 LLM agent 在 closed/open tasks 和 multi-agent collaboration 中的影响，发现 traits 会影响 reasoning accuracy、creative output 和 multi-agent collective behavior [6]。Ju 与 Aral 的大规模 preregistered randomized experiment 进一步研究 human-AI personality pairing，1258 名参与者与 Big Five-prompted AI agent 协作产出广告，并通过人工评分和 X field experiment 评估质量与表现，提供了 personality pairing 影响 human-AI collaboration 的因果证据 [7]。

这些工作说明 personality prompt 不是完全无效的“表演”；它有可能改变输出、协作体验和结果。但这些研究也带来一个更尖锐的问题：如果 personality prompt 有效，它到底改变的是任务行为、语言风格、用户感知，还是能力信号？尤其在多 agent team 中，personality 与 role 很容易混在一起。

2026 年 Nagao 等人的 *Personality, Role, and Expressive Style in Large Language Models* 明确指出，Big Five trait prompt 并不保证目标 trait 会稳定表达；LLM 的 personality expression 会受到 personality specification、dialogue role 和 expressive style 的共同影响 [8]。这篇工作与本研究高度相关，因为它直接支持我们的 construct validity concern：必须把 role、personality 和 style 分开设计、分开测量、分开分析。

**研究 gap**：现有 LLM personality 工作多关注单 agent trait 控制、human-AI pairing 或模型输出测量；缺少以 HCI 用户实验方式检验 personality specification 在 fixed-role multi-agent team 中是否产生 task-relevant differentiation 的研究。

### 5.5 Multi-agent frameworks：role 已经普遍存在，但 personality 仍缺乏 HCI 评估

LLM multi-agent frameworks 如 CAMEL 和 AutoGen 展示了多个可对话 agent 如何通过 role-playing、conversation patterns、human input 和工具协作完成复杂任务 [9][10]。Generative Agents 也展示了基于自然语言记忆、反思和规划构建 believable agents 的可能性 [11]。这些系统说明，开发者已经在实践中大量使用 agent role、profile、conversation protocol 和 behavior description。

然而，大量 multi-agent 工作的评估重点是任务完成、自动化能力、框架灵活性或模拟 believable behavior，而不是 human-agent team 中用户如何理解、协调和评估多个 agent。更重要的是，很多 multi-agent 系统把角色、专业能力、人格、说话风格和工具权限混在一个 prompt 中。这样做在工程上方便，但在 HCI 研究上会造成严重混淆：当用户觉得某个 agent 更有用时，是因为它的 role、personality、verbosity、模型输出质量，还是工具权限？

Lim 等人的 CrafTeam / Future 研究进一步说明，human-multi-agent team 不应简单假设 agent 间越自治越好；他们的 12 位设计实践者研究发现，参与者虽然最初尝试让团队自治运作，但最终更倾向于采用由人直接编排 agent 的团队形态 [14]。这对本研究的系统设计很关键：我们保留固定三 agent 结构以满足 controlled experiment，但把交互做成可见群聊，让参与者能够选择发给全体或某个 agent，并能看到每个 agent 的贡献来源。

**研究 gap**：multi-agent frameworks 已经提供了 role 和 profile 的工程能力，但缺少受控实验来研究 personality specification 作为独立设计层的用户影响。

### 5.6 总结：本研究填补的具体 Gap

| 已有研究线索 | 已知结论 | 尚未解决的问题 | 本研究如何回应 |
|---|---|---|---|
| HAI 设计规范 | AI 需要可理解、可控、可校准信任 | 多 agent team 中差异如何设计仍不清楚 | 研究 fixed-role team 中 personality differentiation 如何影响 agency、trust 和 coordination |
| Human-AI collaboration | AI 不自动产生 synergy，任务类型很重要 | 多 agent 内部差异如何影响协作机制仍少见 | 使用 open-ended optimization task，分析过程与结果 |
| LLM co-creation | 结构化探索/评价能支持创意过程 | 多 agent 的稳定互动倾向是否能支持不同阶段未知 | 五阶段实验流程记录 diagnosis/exploration/evaluation/final revision |
| LLM personality | Big Five prompt 可影响输出和协作结果 | personality 与 role/style/capability 容易混淆 | 固定 role、隐藏 personality、强 baseline、counterbalancing、style-only 测量 |
| Multi-agent frameworks | 多 agent role/profile 已是工程实践 | 缺少面向用户的 HCI 证据和设计原则 | 构建可部署实验系统，记录多源证据并输出设计启示 |

因此，本研究的核心 gap 可以表述为：

> **尽管 LLM personality prompting 和 multi-agent frameworks 都在快速发展，但我们仍缺少 HCI 证据来说明：在功能角色固定、能力和资源受控的 human-agent team 中，developer-authored personality specifications 是否能作为独立于 role 和 style 的 interaction design layer，产生用户可感知、任务相关、可影响协作过程和结果的 agent differentiation。**

---

## 6. 核心概念定义

### 6.1 Personality Specification

本研究将 personality specification 定义为：

> **Personality specifications are developer-authored, role-independent descriptions of an agent's stable interactional tendencies during collaborative task work. They shape how an agent explores alternatives, evaluates constraints, handles disagreement, responds to uncertainty, and coordinates with the human and other agents, without changing the agent's assigned role, information access, tool access, model, turn order, or output budget.**

中文定义：

> **Personality specification** 是开发者编写的、独立于功能角色的 agent 稳定互动倾向描述。它影响 agent 如何探索替代方案、评估约束、处理分歧、回应不确定性、与用户和其他 agent 协调；但它不改变 agent 的角色职责、信息访问、工具权限、模型能力、发言顺序或输出预算。

### 6.2 Role、Personality、Style、Capability 的区分

| 概念 | 回答的问题 | 实验中的处理 |
|---|---|---|
| Role | agent 负责看任务的哪一部分？ | 两个条件完全相同 |
| Personality specification | agent 如何履行既定 role？ | 只在 personality condition 中加入 |
| Communication style | agent 的语气、措辞、礼貌程度如何？ | 通过输出约束控制，并用 style-only 项测量 |
| Capability/resource | agent 能访问什么、能做什么？ | 模型、任务信息、工具、turn order、输出预算保持一致 |

核心原则：

> **Roles define the functional scope of each agent's contribution; personality specifications define the manner in which the agent enacts that functional scope.**

---

## 7. Personality Profiles 设计

本研究使用 Big Five 作为设计词汇，而不是心理测量声明。我们只选择与开放式优化任务和团队协作机制最相关的三个倾向：

| Profile | Big Five anchor | 任务机制 | 为什么适合本研究 |
|---|---|---|---|
| Exploratory | Openness | 拓展问题空间、替代 framing、非显而易见方向 | 对应 exploration 和避免过早收敛 |
| Deliberative | Conscientiousness | 检查目标、约束、风险、可执行性 | 对应 evaluation 和 feasibility |
| Collaborative | Agreeableness | 整合分歧、支持协调、保护用户 agency | 对应 synthesis 和 human-centered collaboration |

暂不操控 extraversion 和 neuroticism，因为它们更容易与 verbosity、dominance、negative affect、risk aversion 混淆。在 N=12-16 的 exploratory study 中，优先选择机制更清晰、任务相关性更直接的 profiles 更稳妥。

### Exploratory Profile

目标：拓展问题空间，避免过早收敛。

任务行为：

- 提出 alternative framing；
- 发现 v0 方案中被忽略的场景；
- 提出多个优化方向；
- 挑战默认假设；
- 在团队过早收敛时补充新视角。

边界规则：

- 不变成 Solution Developer；
- 不通过幽默、夸张语气或更长回答来表现 personality；
- 不忽略约束；
- 不越权承担其他 role。

### Deliberative Profile

目标：维持任务纪律，检查目标、约束、风险和可执行性。

任务行为：

- 检查任务目标是否被满足；
- 指出遗漏约束；
- 要求明确评价标准；
- 比较方案可执行性；
- 识别副作用和风险；
- 将讨论拉回可执行计划。

边界规则：

- 不获得更多 reasoning tokens；
- 不自动更权威；
- 不阻断所有探索；
- 不只是表现为“更详细”。

### Collaborative Profile

目标：支持团队协调，整合分歧，保护用户 agency。

任务行为：

- 承认用户已有判断和偏好；
- 整合其他 agent 的建议；
- 将分歧转化为可比较的 trade-off；
- 建设性提出不同意见；
- 鼓励用户表达偏好和最终选择；
- 帮助形成下一步行动。

边界规则：

- 不 sycophancy；
- 不回避必要 critique；
- 不代替用户做最终决定；
- 不只是更礼貌或更会夸赞。

---

## 8. Agent Team 与实验条件

### 8.1 固定 Functional Roles

三 agent team 始终包含：

1. **Problem Framer**：澄清目标、识别初始方案问题、发现遗漏用户/场景/约束。
2. **Solution Developer**：提出改进方案、扩展可选路径、组合想法、推动可执行设计。
3. **Outcome Evaluator**：检查风险、trade-off、可行性、成功指标和最终方案质量。

这三个 role 对应开放式优化任务中的：

> framing -> generation -> evaluation

### 8.2 条件 1：Personality-Neutral Fixed-Role Team

三个 agent 使用相同 role structure，但没有额外 personality specification。每个 agent 都使用强 baseline：

> In carrying out your assigned role, provide concise, professional, task-relevant assistance. Identify useful considerations, avoid unnecessary repetition, and support the user in improving the plan. Keep a balanced approach without adopting a distinctive recurring interactional tendency beyond your assigned role.

这样可以避免 reviewer 质疑 personality condition 只是 prompt 更强。

### 8.3 条件 2：Personality-Differentiated Fixed-Role Team

三个 agent 使用完全相同 role prompt，但额外加入隐藏 personality specification。用户界面不展示 personality labels，也不展示 condition labels。

### 8.4 Role-Personality Counterbalancing

| Mapping | Problem Framer | Solution Developer | Outcome Evaluator |
|---|---|---|---|
| M1 | Exploratory | Deliberative | Collaborative |
| M2 | Deliberative | Collaborative | Exploratory |
| M3 | Collaborative | Exploratory | Deliberative |

这样可以降低“某个 personality 只是某个 role 的自然表现”的 confound。

---

## 9. 实验任务设计

### 9.1 任务范式：Open-ended Plan Optimization Task

参与者拿到一个真实但不充分的初始方案 v0，与 agent team 协作完成诊断、探索、评估和改写，最终提交优化方案 v1。

任务范式要求：

- 不依赖高度专业领域知识；
- 初始方案有明确优化空间；
- 需要 problem framing、idea exploration、trade-off reasoning 和 final synthesis；
- 最终产出可由 blind raters 评分；
- 允许分析 agent contribution footprint。

### 9.2 Task A：Optimize an AI-for-Research Workshop Plan

场景：研究生院为非 AI 专业研究生举办 3 小时 AI for Research 工作坊，初始方案包括概念介绍、工具演示、自由练习和 Q&A，但内容太泛、互动不足、风险意识弱、参与者水平差异未处理。

最终方案应包括：

- 活动结构；
- 关键内容；
- 互动设计；
- 风险控制；
- 评估指标。

### 9.3 Task B：Optimize a Graduate Peer Feedback Workflow

场景：研究生项目每月组织学生互评 draft，当前流程随机分配 reviewer、要求 300 字反馈、按参与次数加分，但反馈质量不稳定、负担重、新生不敢批评、高年级学生觉得价值低。

最终方案应包括：

- 流程设计；
- 激励机制；
- 质量控制；
- 风险处理；
- 评估指标。

---

## 10. 实验设计与流程

### 10.1 Participants

- N = 12-16；
- AI/CS/HCI 方向博士生、高年级研究生或有 LLM 使用经验的研究人员；
- 具备基本 LLM 使用经验；
- 不要求 HCI 或教育学专业背景。

### 10.2 Within-Subject Counterbalanced Design

| Group | Round 1 | Round 2 |
|---|---|---|
| G1 | Task A + Neutral Team | Task B + Personality Team |
| G2 | Task A + Personality Team | Task B + Neutral Team |
| G3 | Task B + Neutral Team | Task A + Personality Team |
| G4 | Task B + Personality Team | Task A + Neutral Team |

每位参与者都体验两个 condition，但任务实例不同，以降低学习效应。系统自动分配 group 和 personality mapping。

### 10.3 每轮任务流程

1. **Stage 0: Initial Diagnosis, 2 min**
   - 参与者独立阅读任务材料和 v0；
   - 写下两个最大问题和初步优化方向；
   - 保留 human baseline。
2. **Stage 1: Diagnosis, 4-5 min**
   - 与 agent team 诊断初始方案问题；
   - 产出 top problems list。
3. **Stage 2: Exploration, 5-6 min**
   - 生成多个优化方向；
   - 避免过早收敛。
4. **Stage 3: Evaluation and Trade-offs, 5-6 min**
   - 比较方案可行性、风险、用户体验和评估指标；
   - 产出 selected strategy + trade-offs。
5. **Stage 4: Final Revision, 5 min**
   - agent team 可先生成一个 visible team draft；
   - draft 仍由同一个三 agent team 完成：Problem Framer 生成最终问题简报，Solution Developer 生成方案简报，Outcome Evaluator 在看到前两者后整合为可编辑最终草稿；
   - 参与者必须编辑、确认并提交最终优化方案；
   - 该设计避免从零写作负担，同时避免引入隐藏第四 agent 或把参与者降格为被动接受 AI 输出。

任务页面采用三列 hybrid staged group chat：左侧显示任务材料，中间为类似 ChatGPT/Telegram 群组聊天的连续聊天区，包含头像、角色名、气泡消息、对话对象选择和大输入框；右侧显示 agent 成员目录、stage notes 和轮次限制。参与者可以选择与全部 agent 对话，也可以只与某个 agent 对话。全部 agent 模式下，三个 agent 按固定顺序发言：Problem Framer -> Solution Developer -> Outcome Evaluator；后发言 agent 能看到本轮前面 agent 的回复。所有 agent 都能看到本 round 跨 stage transcript。

默认每个 round 最多 8 次 agent 对话轮次、最多 2 次 final team draft 生成、建议总时长约 24 分钟。系统会记录每个 stage 的笔记、消息、target mode、target agent、agent 回复、阶段耗时、final team draft、最终方案和事件日志。

---

## 11. 测量设计

本研究采用多源证据，而不是只依赖单一问卷：

- post-task Likert questionnaire；
- per-agent perception rating；
- comparative questionnaire；
- interaction log coding；
- final output blind rating；
- open-ended comments；
- stage timing and message metadata。

### 11.1 RQ1：Perceived and Task-Relevant Differentiation

Post-task items 覆盖：

- 是否能区分三个 agent 的贡献；
- agent 是否以有意义的不同方式处理任务；
- 差异是否与优化方案有关；
- 差异是否主要只是 wording/tone；
- 用户是否能预期每个 agent 的贡献；
- agent 是否像团队成员而非可互换助手。

Per-agent ratings 覆盖：

- exploratory；
- careful/systematic；
- collaborative/integrative；
- critical；
- predictable；
- distinctive；
- role-consistent；
- useful for the task；
- overwhelming；
- seemed more capable；
- mainly stylistic。

这些项目用于检验 personality expression 是否被用户感知为 task-relevant differentiation，同时检查两个风险：是否只是 style，是否被误读为 capability。

### 11.2 RQ2：Collaboration Experience and Task Outcomes

Post-task items 覆盖：

- task-relevant contribution；
- coordination ease；
- coordination effort；
- mental demand；
- frustration；
- agency/control；
- trust；
- trust calibration；
- limitations/uncertainty visibility；
- contribution traceability；
- future preference。

Comparative questionnaire 让参与者直接比较 Team 1 和 Team 2：

- 哪个 team agent 差异更明显；
- 哪个 team 差异更有任务价值；
- 哪个 team 帮助发现更多重要问题；
- 哪个 team 支持更多样探索；
- 哪个 team 帮助做更好取舍；
- 哪个 team 更容易协调；
- 哪个 team 更让用户有掌控感；
- 哪个 team 更少造成 overload；
- 哪个 team 更容易让用户判断何时依赖/质疑 agent；
- 哪个 team 导致更好的最终方案；
- 未来更愿意使用哪个 team。

### 11.3 Interaction Log Coding

对 transcript 进行行为编码：

| Code | 定义 |
|---|---|
| Reframing | 重新定义问题、目标、stakeholder 或优化重点 |
| Alternative generation | 提出不同优化方向 |
| Constraint checking | 检查任务约束、资源、时间、工作量 |
| Criteria-based evaluation | 用明确标准评估方案 |
| Risk/trade-off reasoning | 识别风险、副作用或取舍 |
| Synthesis | 整合用户或多个 agent 的观点 |
| Constructive disagreement | 建设性提出不同意见 |
| User-agency support | 保留用户判断、邀请选择或偏好表达 |
| Surface-style marker | 差异主要体现为语气、礼貌、措辞或人格表演 |

### 11.4 Blind Outcome Rating

2-3 名 blind raters 不知道 condition，对最终方案评分：

| 维度 | 评分问题 |
|---|---|
| Problem diagnosis | 是否识别初始方案关键问题 |
| Breadth of exploration | 是否提出多样改进方向 |
| Quality of improvements | 改进措施是否有效 |
| Trade-off reasoning | 是否合理权衡约束、风险和用户需求 |
| Feasibility | 方案是否可执行 |
| Coherence | 最终方案是否清晰一致 |
| Evaluation plan | 是否提出合理成功指标 |

报告 inter-rater reliability，并把 task outcome 作为 exploratory evidence，而不是过度 claim performance improvement。

---

## 12. 数据分析计划

### 12.1 Quantitative Analysis

由于 N=12-16，分析定位为 exploratory：

- descriptive statistics；
- within-subject paired differences；
- effect sizes，如 Cohen's dz；
- bootstrap confidence intervals；
- Wilcoxon signed-rank tests as exploratory；
- comparative-choice counts；
- stage timing comparison；
- message/token count comparison；
- blind rating reliability and descriptive differences。

不把 p-value 作为核心结论，重点报告趋势、方向、效应大小、不确定性和多源证据是否收敛。

### 12.2 Qualitative Analysis

结合 interaction coding 和 open-ended comments，分析：

- 用户如何描述 agent differentiation；
- 哪些差异被认为 task-relevant；
- 哪些差异只是 style；
- 用户如何协调三个 agent；
- personality 是否增加 team-like perception；
- personality 是否造成 overload、dominance 或 ability misattribution；
- 最终方案哪些部分可追踪到 agent contribution。

### 12.3 Evidence Matrix

| RQ | 证据来源 | 关键指标 |
|---|---|---|
| RQ1 | post-task questionnaire | perceived differentiation, task relevance, style-only rating |
| RQ1 | per-agent ratings | exploratory/systematic/collaborative/distinctive/role-consistent/useful |
| RQ1 | transcript coding | reframing, constraint checking, synthesis, surface-style marker |
| RQ2 | post-task questionnaire | contribution, agency, trust calibration, load, coordination |
| RQ2 | comparative questionnaire | direct team preference and perceived outcome quality |
| RQ2 | stage timing/log metadata | coordination cost, interaction length, agent response patterns |
| RQ2 | blind rating | final plan quality, breadth, feasibility, coherence |
| RQ2 | open comments | mechanisms, risks, perceived value |

---

## 13. 系统实现与实验数据完整性

当前系统实现为 React + Express + SQLite：

- 前端支持中英文切换；
- 后端使用 `.env` 中 OpenAI-compatible API 调用 agent；
- 参与者端只显示 Team 1/Team 2 和 role labels，不显示 condition 或 personality labels；
- 数据库保存 hidden condition、mapping 和 agent personality，用于分析；
- agent response API 已做脱敏，不把 hidden personality 返回给前端；
- 每轮任务记录 stage notes、stage timings、messages、API calls、questionnaires、final plan；
- messages 记录 target mode 和 target agent，可分析用户更倾向于 direct-agent coordination 还是 all-team discussion；
- final stage 支持 visible three-agent team draft，由 Outcome Evaluator 基于前两位 agent 的最终简报整合，用户需编辑确认后提交；
- admin export 需要 `EXPERIMENT_ADMIN_TOKEN`；
- 分析脚本导出 participants、rounds、messages、questionnaire_long、api_calls 和 summary。

这套系统不是 toy demo，而是作为 research instrument 设计：它能支持 counterbalancing、blinding、数据审计、过程分析、问卷分析和 outcome analysis。

---

## 14. Validity Threats and Mitigations

| Threat | Reviewer 质疑 | 应对 |
|---|---|---|
| Role-personality confound | 你研究的是 role，不是 personality | 两个条件 role 完全相同；personality 在 role 上 counterbalance |
| Style-only manipulation | 只是说话风格不同 | prompt 禁止人格表演；控制输出长度；问卷含 style-only；transcript coding 分析 task behavior |
| Prompt-strength confound | personality team prompt 更强 | neutral condition 使用强 baseline；共享 team protocol、role prompt、模型和预算 |
| Capability confound | 某些 agent 能力更强 | 所有 agent 同模型、同信息、同工具、同 turn order |
| Demand characteristics | 用户猜出条件 | UI 不显示 condition/personality；最后才 debrief |
| Small N | 无法证明 performance | 明确 exploratory；报告 effect size、CI、qualitative mechanisms |
| Task-order effects | 第二轮受第一轮影响 | task/condition order counterbalancing；两个结构等价任务 |
| API stochasticity | LLM 输出不可复现 | 低 temperature；保存 prompt/response/model/latency/timestamp |
| Ethics/privacy | 记录丰富交互数据 | consent、外部 API 告知、不输入隐私提醒、admin token、匿名化计划 |

---

## 15. CHI 2027 投稿要求对齐

根据 CHI 2027 官方 Papers 页面：

- Full paper deadline: **2026-09-10 AoE**；
- CHI 2027 保留 revise-and-resubmit；
- 推荐 5000-8000 words，超过 12000 words 若无充分理由会 desk reject；
- human-subjects research 需要遵守作者所在机构的伦理审查要求，并向 reviewer 提供说明；
- 作者需遵守 ACM 关于 AI 使用的政策；
- submission 必须匿名；
- paper 必须 stand-alone，不能依赖 supplement 才能理解贡献；
- encouraged supplementary materials 包括 survey text、experimental protocols、source code、data 等；
- submissions 应遵守 SIGCHI accessibility guidance。

本研究的准备策略：

1. 主文必须完整描述 construct、design、procedure、measures、analysis、ethics；
2. supplement 提供 anonymized prompts、任务材料、问卷、codebook、analysis scripts；
3. 所有截图/系统图提供 alt text；
4. 数据和 transcript 示例做匿名化；
5. paper 中明确说明 AI 工具使用和研究系统 API 调用；
6. ethics note 写清 consent、data capture、external API、withdrawal、retention、privacy。

---

## 16. 预期贡献

### Contribution 1: Conceptual

提出并定义 **personality specification as a role-independent interaction design layer**，区分 personality、role、style 和 capability。

### Contribution 2: Empirical

通过 within-subject controlled exploratory study，检验 personality specification 是否在 fixed-role agent team 中产生用户可感知、任务相关的 differentiation。

### Contribution 3: Methodological

提供一套研究 human-agent team personality 的实验范式：

- fixed-role team；
- neutral vs personality-differentiated comparison；
- role-personality counterbalancing；
- structured open-ended optimization tasks；
- multi-source evidence；
- transcript coding + blind rating。

### Contribution 4: Design Implications

为 agent framework 中的 SOUL/persona/personality design 提供设计启示：

- personality 不应只写 tone；
- personality 应体现 task-relevant interaction tendency；
- role 与 personality 应分层设计；
- personality differentiation 可能帮助 team mental model；
- 也可能带来 ability misattribution、overload 或 overtrust。

---

## 17. Pilot Plan

### Pilot 1: Personality Prompt Validation

让 3-5 名 independent raters 判断相同 role/task/stage 下 agent response 是否表现为 exploratory、deliberative、collaborative 或 mainly stylistic。若 raters 只看到语气差异，则修改 prompt。

### Pilot 2: Task Equivalence Validation

让 2-3 名 pilot participants 完成 Task A/B，检查任务难度、材料长度、优化空间、时间压力和最终产出可比性。

### Pilot 3: Platform and Logging Validation

完整走通实验系统，验证：

- consent 保存；
- counterbalancing 正确；
- hidden labels 不暴露；
- agent API 正常；
- notes/messages/API/questionnaires/final plans/timings 写入数据库；
- export 和 analysis script 正常。

---

## 18. 论文结构建议

1. **Introduction**
   - agent personality/persona/SOUL specification 的兴起；
   - gap：task-relevant differentiation vs style；
   - fixed-role human-agent team 场景；
   - RQ 和贡献。
2. **Related Work**
   - HAI design guidelines；
   - human-AI collaboration；
   - LLM co-creation；
   - LLM personality and Big Five prompting；
   - multi-agent frameworks；
   - research gap summary。
3. **Method**
   - construct definition；
   - task design；
   - team and prompt design；
   - counterbalancing；
   - system implementation；
   - procedure；
   - measures；
   - analysis plan；
   - ethics。
4. **Results**
   - RQ1 differentiation；
   - RQ2 collaboration/outcomes；
   - transcript examples；
   - blind rating。
5. **Discussion**
   - personality as design layer；
   - when differentiation matters；
   - risks：style collapse、ability misattribution、overload；
   - design implications。
6. **Limitations and Future Work**
   - sample；
   - task scope；
   - model dependence；
   - culture/language；
   - short-term exposure。

---

## 19. References

[1] Amershi et al. *Guidelines for Human-AI Interaction*. CHI 2019. https://doi.org/10.1145/3290605.3300233  
[2] Vaccaro, Almaatouq, and Malone. *When Combinations of Humans and AI Are Useful: A Systematic Review and Meta-Analysis*. Nature Human Behaviour, 2024. https://www.nature.com/articles/s41562-024-02024-1  
[3] Suh et al. *Luminate: Structured Generation and Exploration of Design Space with Large Language Models for Human-AI Co-Creation*. CHI 2024. https://doi.org/10.1145/3613904.3642400  
[4] Shaer et al. *AI-Augmented Brainwriting: Investigating the Use of LLMs in Group Ideation*. CHI 2024. https://doi.org/10.1145/3613904.3642414  
[5] Cho and Cheong. *Scaling Personality Control in LLMs with Big Five Scaler Prompts*. arXiv:2508.06149. https://arxiv.org/abs/2508.06149  
[6] Duan et al. *The Power of Personality: A Human Simulation Perspective to Investigate Large Language Model Agents*. arXiv:2502.20859. https://arxiv.org/abs/2502.20859  
[7] Ju and Aral. *Personality Pairing Improves Human-AI Collaboration*. arXiv:2511.13979. https://arxiv.org/abs/2511.13979  
[8] Nagao et al. *Personality, Role, and Expressive Style in Large Language Models: An Interactionist Analysis*. arXiv:2605.28037. https://arxiv.org/abs/2605.28037  
[9] Li et al. *CAMEL: Communicative Agents for "Mind" Exploration of Large Language Model Society*. NeurIPS 2023. https://arxiv.org/abs/2303.17760  
[10] Wu et al. *AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation*. arXiv:2308.08155. https://arxiv.org/abs/2308.08155  
[11] Park et al. *Generative Agents: Interactive Simulacra of Human Behavior*. UIST 2023. https://arxiv.org/abs/2304.03442  
[12] ACM CHI 2027. *Papers*. https://chi2027.acm.org/authors/papers/  
[13] SIGCHI. *Accessibility Guide for Authors*. https://sigchi.org/resources/guides-for-authors/accessibility/  
[14] Lim et al. *Understanding Human-Multi-Agent Team Formation for Creative Work*. CHI 2026. https://doi.org/10.1145/3772318.3791166  
