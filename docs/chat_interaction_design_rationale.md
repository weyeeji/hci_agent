# Chat Interaction Design Rationale

本文件回答当前系统为何采用 **三列 hybrid staged chat**，以及 agent team 如何协作、是否保留 stage、最终方案由谁生成。

## 1. 页面结构

最终设计采用三列：

- 左侧：任务材料。参与者始终能看到 scenario、initial plan、goal、constraints，降低来回查找成本。
- 中间：连续聊天区。所有跨 stage 消息都保留在同一个 transcript 中，避免割裂上下文。
- 右侧：agent 信息与控制。参与者可以选择对话对象：All agents 或某一个 agent；也可以记录当前 stage notes。

这个设计比原来的“每个 stage 一个局部 agent 回复区”更适合研究用户如何理解和协调多个 agent，因为用户的 target choice 本身会成为可分析数据。

## 2. Agent Team 协作形式

系统支持两种对话方式：

1. **All agents**
   - 三个 agent 固定顺序发言：Problem Framer -> Solution Developer -> Outcome Evaluator。
   - 后发言 agent 能看到本轮前面 agent 的回复。
   - 每个 agent 也能看到本 round 跨 stage 的完整历史 transcript。

2. **Selected agent**
   - 只有用户选中的 agent 回复。
   - 被选中的 agent 仍然能看到跨 stage transcript，因此不会失去上下文。

这种设计把“团队协作”操作化为可观察行为：用户是否更常呼叫全 team，还是更常找某个角色；不同条件下是否影响 direct/team mode 的使用；agent 是否在同一轮中补充、反驳或整合前面 agent 的发言。

## 3. 是否保留 Stage

保留 stage，但把 stage 做成聊天中的轻量引导，而不是割裂流程。

理由：

- Luminate 强调 LLM co-creation 不应只推动快速收敛，而应支持 structured exploration、evaluation、synthesis。
- AI-Augmented Brainwriting 区分 divergence 和 convergence，说明 ideation/evaluation 阶段化对创意任务有理论和实验意义。
- AI Chains 说明 chained prompts 可以提高 human-AI interaction 的透明度和可控性。
- CoQuest 比较 breadth-first 和 depth-first RQ generation，提示 interaction structure 本身会影响 creativity、trust 和 sense of control。

因此，完全自由聊天会降低实验可控性，也更难把 RQ1/RQ2 与具体协作阶段对应起来。当前设计保留五个阶段：

1. Initial Diagnosis：先记录 human baseline。
2. Diagnosis：问题诊断。
3. Exploration：发散生成。
4. Evaluation and Trade-offs：收敛评估。
5. Final Revision：综合与提交。

但 agent 能看到跨 stage transcript，参与者也能在中间聊天区看到完整上下文。这样既保留 CHI user study 所需的 control，也避免把真实协作切碎。

## 4. 限制设计

系统默认：

- 每个 round 最多 8 次 agent 对话轮次。
- 每个 round 最多 2 次 final team draft 生成。
- 每个 round 建议总时长约 24 分钟。

这些限制服务于三点：

- 控制参与者间任务时长差异。
- 控制 API 成本和 agent exposure。
- 防止个别参与者通过无限聊天获得显著不同的 treatment intensity。

这些限制不会阻止用户完成任务，因为用户可以继续记录 notes 和编辑 final plan；限制的是额外 agent 调用次数。

## 5. 最终方案：Agent 草稿 + 用户编辑

当前设计不是要求用户从零手写，也不是让 agent 自动完成最终答案，而是：

1. 用户在前四个阶段通过聊天与 notes 形成判断。
2. Final stage 可点击生成同一个三 agent team 的 visible editable draft。
3. 用户必须编辑、确认并提交 final optimized plan。

这样做的理由是：完全从零手写会增加负担，并可能让最终 plan 质量过度依赖参与者写作能力；但让 agent 直接生成最终答案会把参与者变成 editor，削弱 agency，并可能产生 anchoring effect。McGuire et al. 的 human-AI creativity 实验证明，co-creator role 比 editor role 更能维持 self-efficacy 和 creative contribution。因此本系统采用“agent draft as starting point + user-authored final confirmation”的折中。

为避免 final draft 成为新的 uncontrolled treatment，系统不再使用隐藏的 neutral synthesis writer。Final draft 由同一个三 agent team 按固定顺序完成：

1. Problem Framer：最终问题诊断和约束简报；
2. Solution Developer：可执行方案骨架和替代路径简报；
3. Outcome Evaluator：在看到前两者后整合可编辑最终草稿。

Outcome Evaluator 负责整合，是因为它的固定功能角色本来就包含 feasibility、trade-offs、user experience 和 success metrics。两个 condition 都使用完全相同的 final-draft protocol；差异只来自是否加入 hidden personality specification。这样避免第四个 agent 稀释 personality manipulation，也避免由中立写手把前面团队互动“洗平”。

## 6. 对数据分析的影响

新增可分析变量：

- `target_mode`：team/direct/final_team_draft。
- `target_agent`：team 或具体 role。
- direct/team 使用比例。
- 每个 stage 的 agent turn count。
- final draft 是否生成、生成几次、三 agent 草稿链长度、Outcome Evaluator 整合稿长度。
- final draft 与 submitted final plan 的长度差异和内容差异。

这些变量能加强 RQ2 的机制分析：personality-differentiated team 是否改变用户协调策略，而不仅仅改变用户主观评分。

## References

- Suh et al. 2024. [Luminate: Structured Generation and Exploration of Design Space with Large Language Models for Human-AI Co-Creation](https://arxiv.org/abs/2310.12953).
- Shaer et al. 2024. [AI-Augmented Brainwriting: Investigating the use of LLMs in group ideation](https://arxiv.org/abs/2402.14978).
- Lim et al. 2026. [Understanding Human-Multi-Agent Team Formation for Creative Work](https://arxiv.org/abs/2601.13865).
- Wu, Terry, and Cai. 2022. [AI Chains: Transparent and Controllable Human-AI Interaction by Chaining Large Language Model Prompts](https://doi.org/10.1145/3491102.3517582).
- Liu et al. 2024. [CoQuest: Exploring Research Question Co-Creation with an LLM-based Agent](https://doi.org/10.1145/3613904.3642698).
- Lee, Liang, and Yang. 2022. [CoAuthor: Designing a Human-AI Collaborative Writing Dataset for Exploring Language Model Capabilities](https://doi.org/10.1145/3491102.3502030).
- McGuire, De Cremer, and Van de Cruys. 2024. [Establishing the importance of co-creation and self-efficacy in creative collaboration with artificial intelligence](https://www.nature.com/articles/s41598-024-69423-2).
