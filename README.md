# CHI Agent Personality Study Platform 使用说明

本仓库是一个面向 CHI 2027 full paper 的研究与实验系统包，用于研究 **固定角色 human-agent team 中 personality specification 是否会产生任务相关协作差异**。

它包含：

- 中文研究 proposal：[proposal.md](proposal.md)
- CHI 审稿风险审计：[docs/chi2027_review_risk_audit.md](docs/chi2027_review_risk_audit.md)
- 系统级 CHI readiness 审计：[docs/system_chi_readiness_audit.md](docs/system_chi_readiness_audit.md)
- 聊天式交互设计 rationale：[docs/chat_interaction_design_rationale.md](docs/chat_interaction_design_rationale.md)
- 中英文双语 Web 实验系统：React + Express + SQLite
- 基于 `.env` 的 OpenAI-compatible agent API 调用
- 完整实验日志、阶段耗时、问卷、最终产出记录
- 分析脚本和 blind rating 模板
- 英文课堂展示页：[teaching_project_overview.html](teaching_project_overview.html)
- 英文课堂讲稿：[teaching_script.md](teaching_script.md)

---

## 1. 研究问题

本研究只保留两个 RQ：

### RQ1

**How do personality specifications contribute to perceived and task-relevant differentiation among agents within a fixed-role human-agent team?**

关注：personality specification 是否让用户感知到 agent 之间稳定、任务相关的差异，而不是仅仅感觉语气不同。

### RQ2

**How does personality-based differentiation within a fixed-role agent team shape human-agent team collaboration and task outcomes compared with a personality-neutral team?**

关注：相比 personality-neutral team，personality-differentiated team 是否影响协作过程、agency、trust、认知负担、贡献采纳和最终任务结果。

---

## 2. 实验流程

每位参与者会经历：

1. 知情同意
2. 背景问卷
3. Round 1：使用 Team 1 完成一个方案优化任务
4. Round 1 任务后问卷和 per-agent rating
5. Round 2：使用 Team 2 完成另一个结构等价任务
6. Round 2 任务后问卷和 per-agent rating
7. 最终比较问卷
8. Debrief 和 completion code

每个任务包含五个阶段：

1. **Initial Diagnosis**：参与者独立诊断初始方案问题
2. **Diagnosis**：与 agent team 共同诊断问题
3. **Exploration**：生成多个优化方向
4. **Evaluation and Trade-offs**：比较方案、风险、取舍和指标
5. **Final Revision**：同一个三 agent team 可先生成可见团队草稿，参与者必须修改、确认并提交最终优化方案

任务页面采用 **三列 hybrid staged chat**：

- 左侧：任务材料，包括场景、初始方案、优化目标和限制条件。
- 中间：类似 ChatGPT/Telegram 群组聊天的连续聊天区，保留跨 stage 的完整 transcript；这里包含头像、气泡消息、对话对象选择和更大的输入区。
- 右侧：agent 成员目录、当前 stage 笔记和轮次限制。

参与者可以选择两种对话方式：

- **All agents**：三个 agent 按固定顺序轮流发言：Problem Framer -> Solution Developer -> Outcome Evaluator。
- **Selected agent**：只与某一个 agent 对话。

设计上保留 stage，是为了让参与者经历独立诊断、发散探索、收敛评估和最终综合；但 stage 不再切断对话。Agent 在每次回复时都能看到本 round 跨 stage 的历史 transcript。Team 模式下，后发言的 agent 还能看到本轮前面 agent 的回复，因此可以补充、整合或提出有根据的反驳。

Final draft 不是隐藏第四 agent 生成的 neutral synthesis。它由同一个三 agent team 完成：Problem Framer 提供最终问题简报，Solution Developer 提供方案骨架，Outcome Evaluator 负责把前两者和用户笔记整合为可编辑最终草稿。两个 condition 使用同一套 final-draft protocol，以避免 outcome 被额外 agent 或不同写作机制混淆。

默认限制：

- 每个 round 最多 8 次 agent 对话轮次，避免无限聊天导致任务时间和 API 成本失控。
- 每个 round 最多 2 次 final team draft 生成。
- 每个 round 建议总时长约 24 分钟。

---

## 3. 实验条件

两个条件都使用完全相同的三个功能角色：

- Problem Framer / 问题界定者
- Solution Developer / 方案发展者
- Outcome Evaluator / 结果评估者

### Condition 1：Personality-Neutral Fixed-Role Team

三个 agent 只有固定角色，没有额外 personality specification。系统使用一个强 neutral baseline prompt，避免 personality condition 只是因为 prompt 更详细而占优。

### Condition 2：Personality-Differentiated Fixed-Role Team

三个 agent 仍然使用相同固定角色，但额外加入隐藏的 personality specification：

- Exploratory
- Deliberative
- Collaborative

这些 personality labels 不会展示给参与者，也不会返回给前端 API。它们只保存在服务器数据库中用于分析。

---

## 4. Counterbalancing

系统自动做两层 counterbalancing：

1. **任务顺序与条件顺序 counterbalancing**
   - G1: Task A + Neutral, Task B + Personality
   - G2: Task A + Personality, Task B + Neutral
   - G3: Task B + Neutral, Task A + Personality
   - G4: Task B + Personality, Task A + Neutral

2. **Role-personality mapping counterbalancing**
   - M1: Problem Framer = Exploratory, Solution Developer = Deliberative, Outcome Evaluator = Collaborative
   - M2: Problem Framer = Deliberative, Solution Developer = Collaborative, Outcome Evaluator = Exploratory
   - M3: Problem Framer = Collaborative, Solution Developer = Exploratory, Outcome Evaluator = Deliberative

这样设计是为了降低 reviewer 最可能提出的质疑：你研究的到底是 role，还是 personality？

---

## 5. 技术栈

- Node.js 22+
- Express API server
- React + Vite 前端
- SQLite 数据库，使用 Node 22 内置 `node:sqlite`
- Python 3 标准库分析脚本
- OpenAI-compatible Chat Completions API

Node 22 运行时可能会显示 `node:sqlite` experimental warning，这是预期现象，不影响实验运行。

---

## 6. 环境变量

项目根目录读取 `.env`。当前 `.env` 已包含：

```bash
AGENT_API_BASE_URL=...
AGENT_API_KEY=...
AGENT_MODEL=...
```

建议补充：

```bash
PORT=8787
EXPERIMENT_DATA_DIR=data
EXPERIMENT_DB_PATH=data/experiment.sqlite
EXPERIMENT_ADMIN_TOKEN=replace-with-a-long-random-token
EXPERIMENT_JSON_LIMIT=5mb
EXPERIMENT_ALLOWED_ORIGIN=https://your-domain.example
AGENT_ALLOW_MOCK=false
AGENT_MAX_TOKENS=3200
AGENT_TIMEOUT_MS=180000
AGENT_RETRY_ATTEMPTS=2
AGENT_TEMPERATURE=0.35
```

说明：

- `AGENT_API_BASE_URL` 可以是 OpenAI `/v1` base URL，也可以是兼容接口。
- `AGENT_ALLOW_MOCK=false` 用于正式实验。
- `AGENT_ALLOW_MOCK=true` 只适合 UI 测试，不能用于正式数据收集。
- `AGENT_MAX_TOKENS` 默认 3200，上限允许到 8192，用于避免 agent 回复被过早截断；正式实验中不要在中途改动。
- `AGENT_TIMEOUT_MS` 默认 180000，单个 agent API 调用超时时间。
- `AGENT_RETRY_ATTEMPTS` 默认 2，用于处理临时 429/5xx/网络波动。
- `AGENT_TEMPERATURE` 默认 0.35，正式实验开始后应固定。
- `EXPERIMENT_JSON_LIMIT` 默认 5mb，用于允许较长笔记和最终方案提交。
- `EXPERIMENT_ALLOWED_ORIGIN` 可限制生产环境 CORS；本地开发可不设置。
- `EXPERIMENT_ADMIN_TOKEN` 用于保护数据导出接口，正式部署必须设置。

---

## 7. 本地运行

安装依赖：

```bash
npm install
```

同时启动前端和 API：

```bash
npm run dev:all
```

打开：

```text
http://localhost:5173
```

说明：

- Vite dev server 默认端口是 `5173`。
- Express API 默认端口是 `8787`。
- Vite 会把 `/api` 代理到 `http://localhost:8787`。

---

## 8. 生产部署

构建前端：

```bash
npm run build
```

启动生产服务器：

```bash
npm start
```

生产服务器会同时提供：

- `/api/*` API 路由
- `dist/` 中的前端静态文件

部署建议：

1. 使用 Node.js 22 或更高版本。
2. 在服务器上配置 `.env`，不要把 API key 提交到公开仓库。
3. 设置 `EXPERIMENT_ADMIN_TOKEN`。
4. 使用 HTTPS，推荐通过 Nginx、Caddy 或平台反向代理。
5. 定期备份 `data/experiment.sqlite`。
6. 限制服务器 shell 和数据库访问权限。
7. 正式招募前替换知情同意文本中的机构、联系人、补偿、退出方式、数据保留周期等信息。

---

## 9. 数据记录

数据库默认路径：

```text
data/experiment.sqlite
```

主要表：

| 表 | 内容 |
|---|---|
| `participants` | participant id、语言、consent、counterbalancing group、mapping id、demographics |
| `rounds` | 每轮任务、隐藏 condition、mapping、final plan、stage notes、stage timings、duration |
| `messages` | 用户消息和 agent 消息，包含 stage、turn、role、target mode、target agent、隐藏 personality、model、token estimate |
| `questionnaires` | post-task questionnaire、per-agent ratings、comparative survey |
| `events` | round start、stage complete、progress save、questionnaire submit 等事件 |
| `api_calls` | agent prompt、compact response、error、latency、model、usage |

重要 blinding 设计：

- 前端只收到 role label 和 Team 1/Team 2。
- 前端 API 不返回 hidden condition 或 hidden personality。
- 数据库保存 hidden fields 用于后续分析。

---

## 10. 采集的数据是否足够分析

当前系统能支持以下分析：

### RQ1：agent differentiation

可用数据：

- post-task differentiation items
- per-agent ratings
- transcript coding
- role/personality hidden mapping
- style-only rating
- role-consistent rating
- mainly-stylistic per-agent rating

可回答：

- personality condition 是否让 agent 更可区分？
- 差异是否被认为 task-relevant？
- 用户是否觉得差异只是语气？
- personality 是否被误读为 capability？

### RQ2：collaboration and outcomes

可用数据：

- collaboration experience items
- trust and trust calibration items
- agency/control items
- mental demand、coordination effort、frustration、overload items
- comparative questionnaire
- stage timings
- agent target mode：用户是与单个 agent 对话还是与整个 team 对话
- final team draft generation：是否请求 agent 草稿、三 agent 草稿链、Outcome Evaluator 整合稿长度、后续 final plan 长度
- message counts/token estimates
- final plans
- blind ratings
- open comments

可回答：

- personality team 是否更容易协调？
- 是否增加或降低认知负担？
- 是否影响用户 agency 和 trust calibration？
- 是否影响最终方案质量？
- 用户是否更愿意未来使用？

---

## 11. 数据导出

设置：

```bash
EXPERIMENT_ADMIN_TOKEN=your-token
```

导出全部数据：

```bash
curl -H "x-admin-token: your-token" http://localhost:8787/api/admin/export > export.json
```

如果没有设置 `EXPERIMENT_ADMIN_TOKEN`，导出接口会被禁用。

---

## 12. 分析脚本

运行：

```bash
npm run analyze
```

输出目录：

```text
analysis/output/
```

主要输出：

- `participants.csv`
- `rounds.csv`
- `messages.csv`
- `questionnaire_long.csv`
- `api_calls.csv`
- `summary.md`

`summary.md` 包含：

- assignment balance
- post-task Likert descriptives
- within-subject paired contrasts
- bootstrap confidence intervals
- Cohen's dz
- Wilcoxon exact p-values
- comparative-choice counts
- message/API overview
- stage timing overview

注意：N=12-16 时不要过度依赖显著性检验，应报告 descriptive statistics、effect size、confidence interval 和 qualitative mechanisms。

---

## 13. Blind Rating

模板：

```text
analysis/blind_rating_template.csv
```

建议维度：

- `problem_diagnosis`
- `breadth_of_exploration`
- `quality_of_improvements`
- `tradeoff_reasoning`
- `feasibility`
- `coherence`
- `evaluation_plan`

填完 blind ratings 后运行：

```bash
python3 analysis/analyze_experiment.py --db data/experiment.sqlite --out analysis/output --ratings path/to/blind_ratings.csv
```

脚本会输出 ICC(2,k)，用于报告 inter-rater reliability。

---

## 14. Interaction Coding

编码手册：

```text
docs/interaction_coding_codebook.md
```

推荐 codes：

- Reframing
- Alternative generation
- Constraint checking
- Criteria-based evaluation
- Risk/trade-off reasoning
- Synthesis
- Constructive disagreement
- User-agency support
- Surface-style marker

CHI 投稿前建议：

1. 两名 coder 先编码 10% transcript；
2. 讨论分歧并修订 codebook；
3. 至少 double-code 25% corpus；
4. 报告 agreement 或 adjudication process；
5. 保留匿名化 transcript excerpts 用于论文 evidence matrix。

---

## 15. CHI 2027 投稿准备

根据 CHI 2027 官方要求，正式投稿前需要注意：

- full paper deadline: **2026-09-10 AoE**
- paper 应使用正确 ACM single-column review template
- submission 必须匿名
- human subjects research 需要符合所在机构伦理审查要求
- 需要说明 AI 工具使用
- paper 必须 stand-alone，不能依赖 supplement 才能理解贡献
- supplement 可以提供 survey text、protocol、source code、data 等
- 文档和图表应符合 SIGCHI accessibility guidance

建议作为 supplement 提交：

- 实验任务材料
- consent 和 questionnaire text
- role prompts 和 personality prompts
- interaction coding codebook
- analysis scripts
- anonymized data dictionary
- README
- 可选匿名化 transcript excerpts 或 final plans

不要提交：

- `.env`
- API keys
- 未匿名化数据库
- 原始可识别 transcript
- 服务器日志中可能包含身份信息的内容

---

## 16. 正式实验前 Checklist

- [ ] 替换 consent 中的机构、联系人、补偿、退出、数据保留信息
- [ ] 获得 IRB/伦理审批或豁免
- [ ] 设置 `EXPERIMENT_ADMIN_TOKEN`
- [ ] 确认 `.env` 中 agent API 可用
- [ ] 固定 `AGENT_MODEL`、`AGENT_MAX_TOKENS`、`AGENT_TEMPERATURE`、`AGENT_TIMEOUT_MS`
- [ ] 正式实验前用 `/api/health` 确认 `mockAgentEnabled=false`
- [ ] 跑 Pilot 1：personality prompt validation
- [ ] 跑 Pilot 2：Task A/B 难度与等价性验证
- [ ] 跑 Pilot 3：完整平台与日志验证
- [ ] 确认前端不暴露 condition/personality labels
- [ ] 确认中英文切换可用
- [ ] 确认 `npm run build` 成功
- [ ] 确认 `npm run analyze` 成功
- [ ] 制定数据库备份计划
- [ ] 制定匿名化和数据保留计划

---

## 17. 常用命令

安装：

```bash
npm install
```

开发运行：

```bash
npm run dev:all
```

生产构建：

```bash
npm run build
```

生产运行：

```bash
npm start
```

分析：

```bash
npm run analyze
```

健康检查：

```bash
curl http://localhost:8787/api/health
```

---

## 18. 当前系统级别判断

当前系统已经具备 CHI user study 所需的关键研究仪器能力：

- 完整 consent-to-debrief 流程；
- 中英文双语；
- 自动 counterbalancing；
- hidden condition/personality blinding；
- 固定 role 与 personality mapping 分离；
- 多阶段协作流程；
- agent API 日志；
- stage notes 自动保存；
- stage timing 记录；
- post-task + per-agent + comparative questionnaires；
- final plan capture；
- admin export；
- analysis script；
- blind rating template；
- interaction coding codebook。

但 CHI 接收不取决于系统本身，而取决于研究执行质量。必须完成 pilot validation、伦理审批、正式数据收集、blind rating、qualitative coding、审慎分析和不过度夸大的论文写作。
