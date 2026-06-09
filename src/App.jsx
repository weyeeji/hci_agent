import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Bot,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Download,
  Languages,
  MessageSquare,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  UserRound
} from "lucide-react";
import { api, postJson } from "./api.js";
import { copy, t } from "./i18n.js";

const STORAGE_KEY = "chi-agent-study-session";
const DEFAULT_MAX_AGENT_TURNS = 8;
const DEFAULT_MAX_FINAL_DRAFTS = 2;

export default function App() {
  const [lang, setLang] = useState(localStorage.getItem("chi-agent-lang") || "en");
  const [config, setConfig] = useState(null);
  const [session, setSession] = useState(null);
  const [rounds, setRounds] = useState([]);
  const [view, setView] = useState("loading");
  const [roundIndex, setRoundIndex] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    localStorage.setItem("chi-agent-lang", lang);
  }, [lang]);

  useEffect(() => {
    async function boot() {
      try {
        const cfg = await api("/api/config");
        setConfig(cfg);
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          const resumed = await api(`/api/session/${parsed.participantId}`);
          setSession(resumed.participant);
          setRounds(resumed.rounds);
          setLang(resumed.participant.language || lang);
          const firstIncomplete = resumed.rounds.findIndex((round) => !round.completedAt);
          setRoundIndex(firstIncomplete >= 0 ? firstIncomplete : 0);
          setView(resumed.participant.demographics ? "overview" : "demographics");
        } else {
          setView("consent");
        }
      } catch (err) {
        setError(err.message);
        setView("consent");
      }
    }
    boot();
  }, []);

  async function startSession(consent) {
    const data = await postJson("/api/session/start", { language: lang, consent });
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ participantId: data.participant.id }));
    setSession(data.participant);
    setRounds(data.rounds);
    setView("demographics");
  }

  async function saveDemographics(demographics) {
    const data = await postJson(`/api/session/${session.id}/demographics`, { demographics });
    setSession(data.participant);
    setView("overview");
  }

  async function refreshSession() {
    if (!session?.id) return;
    const data = await api(`/api/session/${session.id}`);
    setSession(data.participant);
    setRounds(data.rounds);
  }

  function updateRound(updatedRound) {
    setRounds((current) => current.map((round) => (round.id === updatedRound.id ? updatedRound : round)));
  }

  function resetLocalSession() {
    localStorage.removeItem(STORAGE_KEY);
    setSession(null);
    setRounds([]);
    setRoundIndex(0);
    setView("consent");
  }

  const c = copy[lang];

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">CHI 2027 Study Instrument</p>
          <h1>{c.appTitle}</h1>
          <p>{c.appSubtitle}</p>
        </div>
        <div className="topbar-actions">
          {session && (
            <span className="participant-pill">
              <UserRound size={16} aria-hidden="true" />
              {c.participant} {session.id.slice(0, 10)}
            </span>
          )}
          <button className="icon-button" type="button" onClick={() => setLang(lang === "en" ? "zh" : "en")}>
            <Languages size={18} aria-hidden="true" />
            <span>{lang === "en" ? c.chinese : c.english}</span>
          </button>
        </div>
      </header>

      {error && (
        <section className="alert" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <div>
            <strong>{c.error}</strong>
            <p>{error}</p>
          </div>
        </section>
      )}

      {!config && <LoadingBlock />}

      {config && view === "consent" && (
        <ConsentScreen lang={lang} onSubmit={startSession} canResume={Boolean(localStorage.getItem(STORAGE_KEY))} />
      )}

      {config && view === "demographics" && (
        <DemographicsScreen lang={lang} onSubmit={saveDemographics} />
      )}

      {config && view === "overview" && (
        <OverviewScreen
          lang={lang}
          rounds={rounds}
          config={config}
          onStart={() => setView("round")}
          onReset={resetLocalSession}
        />
      )}

      {config && view === "round" && rounds[roundIndex] && (
        <RoundRunner
          key={rounds[roundIndex].id}
          lang={lang}
          config={config}
          participant={session}
          round={rounds[roundIndex]}
          onRoundUpdate={updateRound}
          onDone={() => setView("post-task")}
        />
      )}

      {config && view === "post-task" && rounds[roundIndex] && (
        <PostTaskQuestionnaire
          lang={lang}
          config={config}
          participant={session}
          round={rounds[roundIndex]}
          onSubmit={async () => {
            await refreshSession();
            if (roundIndex + 1 < rounds.length) {
              setRoundIndex(roundIndex + 1);
              setView("round");
            } else {
              setView("comparison");
            }
          }}
        />
      )}

      {config && view === "comparison" && (
        <ComparativeSurvey
          lang={lang}
          config={config}
          participant={session}
          rounds={rounds}
          onSubmit={() => setView("debrief")}
        />
      )}

      {config && view === "debrief" && (
        <DebriefScreen lang={lang} participant={session} onReset={resetLocalSession} />
      )}
    </main>
  );
}

function LoadingBlock() {
  return (
    <section className="panel status-panel">
      <div className="spinner" />
      <p>Loading study instrument...</p>
    </section>
  );
}

function ConsentScreen({ lang, onSubmit, canResume }) {
  const c = copy[lang];
  const [checked, setChecked] = useState({
    adult: false,
    voluntary: false,
    data: false,
    ai: false
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const allChecked = Object.values(checked).every(Boolean);

  async function submit() {
    setSubmitting(true);
    setError("");
    try {
      await onSubmit(checked);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <section className="panel consent-panel">
      <div className="section-heading">
        <ShieldCheck size={24} aria-hidden="true" />
        <div>
          <h2>{c.consentTitle}</h2>
          <p>{c.consentIntro}</p>
        </div>
      </div>
      <ul className="plain-list">
        {c.consentBullets.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <div className="checklist">
        {["adult", "voluntary", "data", "ai"].map((key) => (
          <label key={key} className="check-row">
            <input
              type="checkbox"
              checked={checked[key]}
              onChange={(event) => setChecked((current) => ({ ...current, [key]: event.target.checked }))}
            />
            <span>{c[key]}</span>
          </label>
        ))}
      </div>
      {error && <p className="form-error">{error}</p>}
      <div className="button-row">
        <button className="primary-button" type="button" disabled={!allChecked || submitting} onClick={submit}>
          <Play size={18} aria-hidden="true" />
          {submitting ? (lang === "zh" ? "正在开始..." : "Starting...") : c.startStudy}
        </button>
        {canResume && (
          <button className="secondary-button" type="button" disabled={submitting} onClick={() => window.location.reload()}>
            <RotateCcw size={18} aria-hidden="true" />
            {c.resumeStudy}
          </button>
        )}
      </div>
    </section>
  );
}

function DemographicsScreen({ lang, onSubmit }) {
  const c = copy[lang];
  const [form, setForm] = useState({
    role: "",
    field: "",
    llmExperience: "",
    languageComfort: lang
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    setSubmitting(true);
    setError("");
    try {
      await onSubmit(form);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <section className="panel">
      <div className="section-heading">
        <ClipboardCheck size={24} aria-hidden="true" />
        <div>
          <h2>{c.demographicsTitle}</h2>
          <p>{lang === "zh" ? "这些信息帮助我们描述样本背景，不用于识别个人身份。" : "These items help describe the sample and are not used to identify you."}</p>
        </div>
      </div>
      <div className="form-grid">
        <label>
          <span>{c.role}</span>
          <select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
            <option value="">{c.optional}</option>
            <option value="phd">{lang === "zh" ? "博士生" : "PhD student"}</option>
            <option value="master">{lang === "zh" ? "硕士生" : "Master's student"}</option>
            <option value="senior_undergrad">{lang === "zh" ? "高年级本科生" : "Senior undergraduate"}</option>
            <option value="researcher">{lang === "zh" ? "研究人员" : "Researcher"}</option>
            <option value="other">{lang === "zh" ? "其他" : "Other"}</option>
          </select>
        </label>
        <label>
          <span>{c.field}</span>
          <input
            value={form.field}
            onChange={(event) => setForm({ ...form, field: event.target.value })}
            placeholder={lang === "zh" ? "例如：HCI / AI / 教育技术" : "e.g., HCI / AI / Education"}
          />
        </label>
        <label>
          <span>{c.llmExperience}</span>
          <select
            value={form.llmExperience}
            onChange={(event) => setForm({ ...form, llmExperience: event.target.value })}
          >
            <option value="">{c.optional}</option>
            <option value="rare">{lang === "zh" ? "很少使用" : "Rarely"}</option>
            <option value="monthly">{lang === "zh" ? "每月使用" : "Monthly"}</option>
            <option value="weekly">{lang === "zh" ? "每周使用" : "Weekly"}</option>
            <option value="daily">{lang === "zh" ? "每天使用" : "Daily"}</option>
          </select>
        </label>
        <label>
          <span>{c.languageComfort}</span>
          <select
            value={form.languageComfort}
            onChange={(event) => setForm({ ...form, languageComfort: event.target.value })}
          >
            <option value="en">English</option>
            <option value="zh">中文</option>
            <option value="both">{lang === "zh" ? "都可以" : "Either"}</option>
          </select>
        </label>
      </div>
      {error && <p className="form-error">{error}</p>}
      <div className="button-row">
        <button className="primary-button" type="button" disabled={submitting} onClick={submit}>
          <Check size={18} aria-hidden="true" />
          {submitting ? (lang === "zh" ? "正在保存..." : "Saving...") : c.continue}
        </button>
      </div>
    </section>
  );
}

function OverviewScreen({ lang, rounds, config, onStart, onReset }) {
  const c = copy[lang];

  return (
    <section className="panel">
      <div className="section-heading">
        <MessageSquare size={24} aria-hidden="true" />
        <div>
          <h2>{c.overviewTitle}</h2>
          <p>{c.overviewText}</p>
        </div>
      </div>
      <div className="flow-strip" aria-label={c.overviewTitle}>
        {c.flowItems.map((item, index) => (
          <div className="flow-step" key={item}>
            <span>{index + 1}</span>
            <p>{item}</p>
          </div>
        ))}
      </div>
      <div className="round-preview-grid">
        {rounds.map((round) => {
          const task = config.tasks[round.taskId];
          return (
            <article className="preview-tile" key={round.id}>
              <p className="eyebrow">{`${c.round} ${round.roundIndex} · ${round.teamLabel}`}</p>
              <h3>{task.title[lang]}</h3>
              <p>{task.goal[lang]}</p>
            </article>
          );
        })}
      </div>
      <div className="button-row split-row">
        <button className="primary-button" type="button" onClick={onStart}>
          <Play size={18} aria-hidden="true" />
          {c.continue}
        </button>
        <button className="ghost-button" type="button" onClick={onReset}>
          <RotateCcw size={18} aria-hidden="true" />
          {lang === "zh" ? "清除本地进度" : "Clear local progress"}
        </button>
      </div>
    </section>
  );
}

function RoundRunner({ lang, config, participant, round, onRoundUpdate, onDone }) {
  const c = copy[lang];
  const task = config.tasks[round.taskId];
  const [stageIndex, setStageIndex] = useState(0);
  const [stageNotes, setStageNotes] = useState(round.stageNotes || {});
  const [messages, setMessages] = useState([]);
  const [userInput, setUserInput] = useState("");
  const [targetAgentId, setTargetAgentId] = useState("team");
  const [finalPlan, setFinalPlan] = useState(round.finalPlan || "");
  const [loading, setLoading] = useState(false);
  const [draftingFinal, setDraftingFinal] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const startTimeRef = useRef(Date.now());
  const stageEnterRef = useRef(Date.now());
  const stageTimingsRef = useRef(round.stageTimings || {});

  const stage = config.stages[stageIndex];
  const completed = Boolean(round.completedAt);
  const maxAgentTurns = config.limits?.maxAgentTurnsPerRound || DEFAULT_MAX_AGENT_TURNS;
  const maxFinalDrafts = config.limits?.maxFinalDraftsPerRound || DEFAULT_MAX_FINAL_DRAFTS;
  const agentTurnCount = useMemo(() => {
    const turnIds = new Set(
      messages
        .filter((message) =>
          message.actorType === "agent" &&
          message.agentRole !== "team_synthesis" &&
          message.targetMode !== "final_draft" &&
          message.targetMode !== "final_team_draft"
        )
        .map((message) => message.turnId)
    );
    return turnIds.size;
  }, [messages]);
  const finalDraftCount = useMemo(() => {
    const turnIds = new Set(
      messages
        .filter((message) =>
          message.actorType === "agent" &&
          (message.agentRole === "team_synthesis" ||
            message.targetMode === "final_draft" ||
            message.targetMode === "final_team_draft")
        )
        .map((message) => message.turnId)
    );
    return turnIds.size;
  }, [messages]);
  const agentTurnLimitReached = agentTurnCount >= maxAgentTurns;
  const finalDraftLimitReached = finalDraftCount >= maxFinalDrafts;

  useEffect(() => {
    async function start() {
      try {
        const data = await postJson(`/api/rounds/${round.id}/start`, { participantId: participant.id });
        onRoundUpdate(data.round);
        const loaded = await api(`/api/rounds/${round.id}/messages`);
        setMessages(loaded.messages || []);
      } catch (err) {
        setError(err.message);
      }
    }
    start();
  }, [round.id]);

  async function log(type, payload = {}) {
    try {
      await postJson("/api/events", {
        participantId: participant.id,
        roundId: round.id,
        type,
        payload
      });
    } catch {
      // Event logging should not interrupt a participant.
    }
  }

  async function saveProgress(nextNotes = stageNotes, nextTimings = stageTimingsRef.current) {
    try {
      const data = await postJson(`/api/rounds/${round.id}/progress`, {
        participantId: participant.id,
        stageNotes: nextNotes,
        stageTimings: nextTimings
      });
      onRoundUpdate(data.round);
      setStatus(c.saved);
    } catch {
      setStatus(c.notSaved);
    }
  }

  function recordCurrentStageTiming() {
    const elapsedMs = Date.now() - stageEnterRef.current;
    const previous = stageTimingsRef.current[stage.id] || { visits: 0, totalMs: 0, lastMs: 0 };
    stageTimingsRef.current = {
      ...stageTimingsRef.current,
      [stage.id]: {
        visits: previous.visits + 1,
        totalMs: previous.totalMs + elapsedMs,
        lastMs: elapsedMs
      }
    };
    stageEnterRef.current = Date.now();
    return elapsedMs;
  }

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      saveProgress(stageNotes, stageTimingsRef.current);
    }, 1200);
    return () => window.clearTimeout(timeout);
  }, [stageNotes]);

  async function requestAgents() {
    if (!stage.agentEnabled || agentTurnLimitReached) return;
    setLoading(true);
    setError("");
    const turnId = createTurnId();
    try {
      await saveProgress(stageNotes, stageTimingsRef.current);
      const data = await postJson("/api/agent/panel", {
        participantId: participant.id,
        roundId: round.id,
        stageId: stage.id,
        turnId,
        language: lang,
        userInput,
        stageNotes,
        targetAgentId
      }, {
        timeoutMs: 600_000
      });
      setMessages((current) => mergeMessages(current, data.messages || []));
      setUserInput("");
      setStatus(c.saved);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function updateStageNote(value) {
    setStageNotes((current) => ({ ...current, [stage.id]: value }));
  }

  async function goNext() {
    const elapsedMs = recordCurrentStageTiming();
    await saveProgress(stageNotes, stageTimingsRef.current);
    await log("stage_completed", {
      stageId: stage.id,
      noteLength: stageNotes[stage.id]?.length || 0,
      messageCount: messages.length,
      elapsedMs
    });
    setStageIndex((index) => Math.min(index + 1, config.stages.length - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function goBack() {
    const elapsedMs = recordCurrentStageTiming();
    await saveProgress(stageNotes, stageTimingsRef.current);
    await log("stage_back", { stageId: stage.id, elapsedMs });
    setStageIndex((index) => Math.max(index - 1, 0));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function complete() {
    if (finalPlan.trim().length < 200) {
      setError(lang === "zh" ? "最终方案还太短，请补充关键取舍、风险和评估指标。" : "The final plan is still short. Please add trade-offs, risks, and evaluation metrics.");
      return;
    }
    setLoading(true);
    try {
      recordCurrentStageTiming();
      const data = await postJson(`/api/rounds/${round.id}/complete`, {
        participantId: participant.id,
        finalPlan,
        stageNotes: { ...stageNotes, final: finalPlan },
        stageTimings: stageTimingsRef.current,
        durationMs: Date.now() - startTimeRef.current
      });
      onRoundUpdate(data.round);
      await log("final_plan_submitted", { finalPlanLength: finalPlan.length });
      onDone();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function generateDraft() {
    if (finalDraftLimitReached) return;
    setDraftingFinal(true);
    setError("");
    const turnId = createTurnId();
    try {
      await saveProgress({ ...stageNotes, final: finalPlan }, stageTimingsRef.current);
      const data = await postJson("/api/agent/final-draft", {
        participantId: participant.id,
        roundId: round.id,
        turnId,
        language: lang,
        stageNotes: { ...stageNotes, final: finalPlan },
        currentDraft: finalPlan
      }, {
        timeoutMs: 600_000
      });
      const draftMessages = data.messages || (data.message ? [data.message] : []);
      if (draftMessages.length) {
        setMessages((current) => mergeMessages(current, draftMessages));
      }
      setFinalPlan(data.draft || "");
      await saveProgress({ ...stageNotes, final: data.draft || "", agent_final_draft: data.draft || "" }, stageTimingsRef.current);
      setStatus(c.draftReady);
    } catch (err) {
      setError(err.message);
    } finally {
      setDraftingFinal(false);
    }
  }

  return (
    <section className="experiment-layout">
      <aside className="task-sidebar">
        <div className="sidebar-block">
          <p className="eyebrow">{`${c.round} ${round.roundIndex} · ${round.teamLabel}`}</p>
          <h2>{task.title[lang]}</h2>
        </div>
        <InfoBlock title={c.scenario} text={task.scenario[lang]} />
        <InfoBlock title={c.initialPlan} text={task.initialPlan[lang]} />
        <InfoBlock title={c.taskGoal} text={task.goal[lang]} />
        <div className="sidebar-block">
          <h3>{c.constraints}</h3>
          <ul className="compact-list">
            {task.constraints[lang].map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </aside>

      <div className="chat-workbench">
        <StageStepper lang={lang} stages={config.stages} current={stageIndex} />

        {error && (
          <div className="alert inline-alert" role="alert">
            <AlertCircle size={18} aria-hidden="true" />
            <p>{error}</p>
          </div>
        )}

        <section className="panel chat-panel">
          <div className="stage-header">
            <div>
              <p className="eyebrow">{`${c.stage} ${stageIndex + 1} · ${stage.minutes} ${c.minutes}`}</p>
              <h2>{stage.title[lang]}</h2>
              <p>{stage.prompt[lang]}</p>
            </div>
            <span className="status-chip">{status || c.notSaved}</span>
          </div>

          <MessageList lang={lang} config={config} messages={messages} stages={config.stages} />

          {stage.agentEnabled && (
            <div className="chat-composer">
              <div className="composer-topline">
                <div>
                  <p className="eyebrow">{c.chatWith}</p>
                  <h3>{c.chatInput}</h3>
                </div>
                <span className="status-chip">{`${c.turnBudget}: ${agentTurnCount}/${maxAgentTurns}`}</span>
              </div>
              <TargetOptions
                lang={lang}
                roles={config.roles}
                selected={targetAgentId}
                onSelect={setTargetAgentId}
                compact
              />
              <div className="composer-body">
                <label className="composer-input">
                  <span>{targetAgentId === "team" ? c.allAgents : config.roles.find((role) => role.id === targetAgentId)?.label?.[lang]}</span>
                  <textarea
                    value={userInput}
                    onChange={(event) => setUserInput(event.target.value)}
                    placeholder={c.askPlaceholder}
                    rows={5}
                  />
                </label>
                <button
                  className="primary-button send-button"
                  type="button"
                  disabled={loading || completed || agentTurnLimitReached}
                  onClick={requestAgents}
                >
                  <Send size={20} aria-hidden="true" />
                  {loading ? c.generating : c.sendToAgents}
                </button>
              </div>
              {agentTurnLimitReached && <p className="limit-note">{c.turnBudgetReached}</p>}
            </div>
          )}

          {!stage.agentEnabled && (
            <div className="empty-messages">
              <Bot size={20} aria-hidden="true" />
              <p>{lang === "zh" ? "本阶段先独立诊断，下一阶段开始与 agent 对话。" : "This stage is for independent diagnosis. Agent chat starts in the next stage."}</p>
            </div>
          )}

          {stage.id === "final" && (
            <div className="final-draft-area">
              <div className="button-row split-row">
                <div>
                  <h3>{c.finalPlan}</h3>
                  <p>{c.finalDraftHelp}</p>
                </div>
                <button
                  className="secondary-button"
                  type="button"
                  disabled={draftingFinal || completed || finalDraftLimitReached}
                  onClick={generateDraft}
                >
                  <Bot size={18} aria-hidden="true" />
                  {draftingFinal ? c.drafting : c.generateDraft}
                </button>
              </div>
              <label className="textarea-label final-textarea">
                <span>{c.finalPlan}</span>
                <small>{c.finalPlanHelp}</small>
                <textarea
                  value={finalPlan}
                  onChange={(event) => setFinalPlan(event.target.value)}
                  onBlur={() => saveProgress({ ...stageNotes, final: finalPlan }, stageTimingsRef.current)}
                  rows={13}
                />
                <em>{finalPlan.length} {c.chars}</em>
              </label>
            </div>
          )}

          <div className="button-row split-row">
            <button className="secondary-button" type="button" disabled={stageIndex === 0} onClick={goBack}>
              <ChevronLeft size={18} aria-hidden="true" />
              {c.back}
            </button>
            {stageIndex < config.stages.length - 1 ? (
              <button className="primary-button" type="button" onClick={goNext}>
                {c.continue}
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            ) : (
              <button className="primary-button" type="button" disabled={loading || completed} onClick={complete}>
                <Check size={18} aria-hidden="true" />
                {c.completeRound}
              </button>
            )}
          </div>
        </section>

      </div>

      <aside className="agent-sidebar">
        <div className="sidebar-block">
          <p className="eyebrow">{c.agentTeam}</p>
          <AgentDirectory lang={lang} roles={config.roles} />
        </div>

        <div className="sidebar-block">
          <p className="eyebrow">{`${c.turnBudget}: ${agentTurnCount}/${maxAgentTurns}`}</p>
          <p>{lang === "zh" ? "Agent 会看到本任务跨阶段的完整对话。Team 模式下，后发言 agent 会看到本轮前面 agent 的回复。" : "Agents see the cross-stage transcript for this task. In team mode, later agents see earlier same-turn responses."}</p>
        </div>

        <div className="sidebar-block">
          <label className="textarea-label">
            <span>{stage.noteLabel[lang]}</span>
            <textarea
              value={stageNotes[stage.id] || ""}
              onChange={(event) => updateStageNote(event.target.value)}
              onBlur={() => {
                saveProgress(stageNotes, stageTimingsRef.current);
                log("stage_note_blur", { stageId: stage.id, noteLength: stageNotes[stage.id]?.length || 0 });
              }}
              rows={stage.id === "final" ? 7 : 6}
            />
          </label>
        </div>
      </aside>
    </section>
  );
}

function InfoBlock({ title, text }) {
  return (
    <div className="sidebar-block">
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}

function StageStepper({ lang, stages, current }) {
  return (
    <nav className="stage-stepper" aria-label={lang === "zh" ? "实验阶段" : "Study stages"}>
      {stages.map((stage, index) => (
        <div className={`stage-step ${index === current ? "active" : ""} ${index < current ? "done" : ""}`} key={stage.id}>
          <span>{index < current ? <Check size={14} aria-hidden="true" /> : index + 1}</span>
          <p>{stage.title[lang]}</p>
        </div>
      ))}
    </nav>
  );
}

function TargetOptions({ lang, roles, selected, onSelect, compact = false }) {
  const c = copy[lang];
  return (
    <div className={`target-options ${compact ? "target-options-compact" : ""}`} role="radiogroup" aria-label={c.chatWith}>
      <label className={`target-option ${selected === "team" ? "selected" : ""}`}>
        <input
          type="radio"
          name="target-agent"
          value="team"
          checked={selected === "team"}
          onChange={() => onSelect("team")}
        />
        <span className="target-avatar team-avatar">AT</span>
        <span>
          <strong>{c.allAgents}</strong>
          <small>{lang === "zh" ? "固定顺序群组发言" : "Sequential group turn"}</small>
        </span>
      </label>
      {roles.map((role) => (
        <label className={`target-option ${selected === role.id ? "selected" : ""}`} key={role.id}>
          <input
            type="radio"
            name="target-agent"
            value={role.id}
            checked={selected === role.id}
            onChange={() => onSelect(role.id)}
          />
          <span className={`target-avatar avatar-${role.id}`}>{agentInitials(role.id)}</span>
          <span>
            <strong>{role.label[lang]}</strong>
            {!compact && <small>{role.summary?.[lang]}</small>}
          </span>
        </label>
      ))}
    </div>
  );
}

function AgentDirectory({ lang, roles }) {
  return (
    <div className="agent-directory">
      {roles.map((role) => (
        <article className="agent-directory-item" key={role.id}>
          <span className={`message-avatar avatar-${role.id}`}>{agentInitials(role.id)}</span>
          <div>
            <strong>{role.label[lang]}</strong>
            <p>{role.summary?.[lang]}</p>
          </div>
        </article>
      ))}
    </div>
  );
}

function MessageList({ lang, config, messages, stages = [] }) {
  if (!messages.length) {
    return (
      <div className="empty-messages">
        <Bot size={20} aria-hidden="true" />
        <p>{lang === "zh" ? "还没有对话消息。" : "No conversation messages yet."}</p>
      </div>
    );
  }

  return (
    <div className="message-list">
      {messages.map((message, index) => {
        const role = config.roles.find((item) => item.id === message.agentRole);
        const targetRole = config.roles.find((item) => item.id === message.targetAgent);
        const messageStage = stages.find((item) => item.id === message.stageId);
        const isUser = message.actorType === "user";
        const roleLabel = role?.label?.[lang] || (message.agentRole === "team_synthesis" ? (lang === "zh" ? "Agent Team 草稿" : "Agent Team Draft") : message.agentRole);
        const targetLabel = message.targetAgent === "team" || !message.targetAgent
          ? (lang === "zh" ? "全部 agent" : "All agents")
          : targetRole?.label?.[lang] || message.targetAgent;
        const isFinalDraft = message.targetMode === "final_team_draft" || message.targetMode === "final_draft";
        const created = message.createdAt ? new Date(message.createdAt) : null;
        const timeLabel = created && !Number.isNaN(created.valueOf())
          ? created.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
          : "";
        return (
          <article
            className={`message-row ${isUser ? "user-message" : "agent-message role-" + message.agentRole} ${isFinalDraft ? "final-draft-message" : ""}`}
            key={`${message.turnId}-${index}`}
          >
            <div className={`message-avatar ${isUser ? "user-avatar" : "avatar-" + message.agentRole}`}>
              {isUser ? (lang === "zh" ? "你" : "You") : agentInitials(message.agentRole)}
            </div>
            <div className="message-stack">
              <header className="message-meta">
                <strong>{isUser ? `${lang === "zh" ? "你" : "You"} -> ${targetLabel}` : roleLabel}</strong>
                {isFinalDraft && <span className="message-stage">{lang === "zh" ? "团队草稿" : "Team draft"}</span>}
                {messageStage && <span className="message-stage">{messageStage.title[lang]}</span>}
                {timeLabel && <span className="message-time">{timeLabel}</span>}
              </header>
              <div className="message-bubble message-body">{message.content}</div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function agentInitials(roleId) {
  return {
    problem_framer: "PF",
    solution_developer: "SD",
    outcome_evaluator: "OE",
    team_synthesis: "AT"
  }[roleId] || "AI";
}

function PostTaskQuestionnaire({ lang, config, participant, round, onSubmit }) {
  const c = copy[lang];
  const [items, setItems] = useState({});
  const [perAgent, setPerAgent] = useState({});
  const [comments, setComments] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const allLikert = config.postTaskItems.every((item) => items[item.id]);
  const allAgentRatings = config.roles.every((role) =>
    config.perAgentTraits.every((trait) => perAgent[role.id]?.[trait.id])
  );
  const canSubmit = allLikert && allAgentRatings;

  async function submit() {
    if (!canSubmit) {
      setError(lang === "zh" ? "请完成所有量表题。" : "Please complete all rating items.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await postJson("/api/questionnaires", {
        participantId: participant.id,
        roundId: round.id,
        type: "post_task",
        payload: {
          roundIndex: round.roundIndex,
          teamLabel: round.teamLabel,
          likert: items,
          perAgent,
          comments
        }
      });
      await onSubmit();
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <section className="panel questionnaire-panel">
      <div className="section-heading">
        <ClipboardCheck size={24} aria-hidden="true" />
        <div>
          <p className="eyebrow">{`${c.round} ${round.roundIndex} · ${round.teamLabel}`}</p>
          <h2>{c.questionnaireTitle}</h2>
          <p>{c.questionnaireIntro}</p>
        </div>
      </div>

      {error && <p className="form-error">{error}</p>}

      <LikertList lang={lang} items={config.postTaskItems} values={items} onChange={setItems} />

      <div className="subsection-title">
        <h3>{c.perAgentTitle}</h3>
        <p>{c.perAgentIntro}</p>
      </div>
      <PerAgentRatings
        lang={lang}
        roles={config.roles}
        traits={config.perAgentTraits}
        values={perAgent}
        onChange={setPerAgent}
      />

      <label className="textarea-label">
        <span>{c.comments}</span>
        <textarea value={comments} onChange={(event) => setComments(event.target.value)} placeholder={c.commentsPlaceholder} rows={4} />
      </label>

      <div className="button-row">
        <button className="primary-button" type="button" disabled={submitting} onClick={submit}>
          <Check size={18} aria-hidden="true" />
          {submitting ? (lang === "zh" ? "正在提交..." : "Submitting...") : c.submit}
        </button>
      </div>
    </section>
  );
}

function LikertList({ lang, items, values, onChange }) {
  return (
    <div className="likert-list">
      {items.map((item) => (
        <fieldset key={item.id} className="likert-row">
          <legend>{item[lang]}</legend>
          <div className="likert-options">
            {[1, 2, 3, 4, 5, 6, 7].map((value) => (
              <label key={value}>
                <input
                  type="radio"
                  name={item.id}
                  value={value}
                  checked={Number(values[item.id]) === value}
                  onChange={() => onChange((current) => ({ ...current, [item.id]: value }))}
                />
                <span>{value}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  );
}

function PerAgentRatings({ lang, roles, traits, values, onChange }) {
  return (
    <div className="ratings-table-wrap">
      <table className="ratings-table">
        <thead>
          <tr>
            <th>{lang === "zh" ? "描述" : "Descriptor"}</th>
            {roles.map((role) => (
              <th key={role.id}>{role.label[lang]}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {traits.map((trait) => (
            <tr key={trait.id}>
              <th>{trait[lang]}</th>
              {roles.map((role) => (
                <td key={role.id}>
                  <select
                    value={values[role.id]?.[trait.id] || ""}
                    onChange={(event) =>
                      onChange((current) => ({
                        ...current,
                        [role.id]: {
                          ...(current[role.id] || {}),
                          [trait.id]: Number(event.target.value)
                        }
                      }))
                    }
                  >
                    <option value="">-</option>
                    {[1, 2, 3, 4, 5, 6, 7].map((value) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    ))}
                  </select>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ComparativeSurvey({ lang, config, participant, rounds, onSubmit }) {
  const c = copy[lang];
  const [choices, setChoices] = useState({});
  const [styleSubstance, setStyleSubstance] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const canSubmit = config.comparativeItems.every((item) => choices[item.id]);

  async function submit() {
    if (!canSubmit) {
      setError(lang === "zh" ? "请完成所有比较题。" : "Please complete all comparison items.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await postJson("/api/questionnaires", {
        participantId: participant.id,
        type: "comparative",
        payload: {
          choices,
          styleSubstance,
          teamTaskMap: rounds.map((round) => ({
            teamLabel: round.teamLabel,
            taskId: round.taskId,
            roundIndex: round.roundIndex
          }))
        }
      });
      await onSubmit();
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <section className="panel questionnaire-panel">
      <div className="section-heading">
        <ClipboardCheck size={24} aria-hidden="true" />
        <div>
          <h2>{c.comparisonTitle}</h2>
          <p>{c.comparisonIntro}</p>
        </div>
      </div>

      {error && <p className="form-error">{error}</p>}

      <div className="comparison-list">
        {config.comparativeItems.map((item) => (
          <fieldset key={item.id} className="comparison-row">
            <legend>{item[lang]}</legend>
            <label>
              <input
                type="radio"
                name={item.id}
                checked={choices[item.id] === "team1"}
                onChange={() => setChoices((current) => ({ ...current, [item.id]: "team1" }))}
              />
              <span>{c.team1}</span>
            </label>
            <label>
              <input
                type="radio"
                name={item.id}
                checked={choices[item.id] === "team2"}
                onChange={() => setChoices((current) => ({ ...current, [item.id]: "team2" }))}
              />
              <span>{c.team2}</span>
            </label>
            <label>
              <input
                type="radio"
                name={item.id}
                checked={choices[item.id] === "same_unsure"}
                onChange={() => setChoices((current) => ({ ...current, [item.id]: "same_unsure" }))}
              />
              <span>{c.sameUnsure}</span>
            </label>
          </fieldset>
        ))}
      </div>

      <label className="textarea-label">
        <span>{c.styleSubstance}</span>
        <textarea value={styleSubstance} onChange={(event) => setStyleSubstance(event.target.value)} rows={5} />
      </label>

      <div className="button-row">
        <button className="primary-button" type="button" disabled={submitting} onClick={submit}>
          <Check size={18} aria-hidden="true" />
          {submitting ? (lang === "zh" ? "正在提交..." : "Submitting...") : c.submit}
        </button>
      </div>
    </section>
  );
}

function DebriefScreen({ lang, participant, onReset }) {
  const c = copy[lang];
  return (
    <section className="panel debrief-panel">
      <div className="section-heading">
        <ShieldCheck size={24} aria-hidden="true" />
        <div>
          <h2>{c.debriefTitle}</h2>
          <p>{c.debriefText}</p>
        </div>
      </div>
      <div className="completion-box">
        <span>{c.completionCode}</span>
        <strong>{participant.id}</strong>
      </div>
      <div className="button-row">
        <button className="secondary-button" type="button" onClick={() => window.print()}>
          <Download size={18} aria-hidden="true" />
          {lang === "zh" ? "打印 / 保存本页" : "Print / save this page"}
        </button>
        <button className="ghost-button" type="button" onClick={onReset}>
          <RotateCcw size={18} aria-hidden="true" />
          {lang === "zh" ? "开始新的本地会话" : "Start a new local session"}
        </button>
      </div>
    </section>
  );
}

function mergeMessages(current, incoming) {
  const seen = new Set(current.map((message) => `${message.turnId}-${message.actorType}-${message.agentRole || "user"}-${message.content}`));
  const merged = [...current];
  for (const message of incoming) {
    const key = `${message.turnId}-${message.actorType}-${message.agentRole || "user"}-${message.content}`;
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(message);
    }
  }
  return merged;
}

function createTurnId() {
  if (globalThis.crypto?.randomUUID) {
    return `T-${globalThis.crypto.randomUUID()}`;
  }
  return `T-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
