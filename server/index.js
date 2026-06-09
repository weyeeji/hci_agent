import "dotenv/config";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";

import {
  COUNTERBALANCING_GROUPS,
  ROLE_PERSONALITY_MAPPINGS,
  STAGES,
  publicExperimentConfig
} from "./experiment.js";
import {
  adminDump,
  completeRound,
  createParticipant,
  createRound,
  getMessagesForRound,
  getMessagesForTurn,
  getParticipant,
  getRound,
  getRoundsForParticipant,
  getStudyCount,
  insertEvent,
  insertMessage,
  insertQuestionnaire,
  markRoundStarted,
  maybeCompleteParticipant,
  saveRoundProgress,
  updateDemographics
} from "./db.js";
import { generateAgentPanel, generateFinalDraft, estimateTokens, publicAgentRuntimeConfig } from "./agent.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = Number(process.env.PORT || 8787);
const JSON_LIMIT = process.env.EXPERIMENT_JSON_LIMIT || "5mb";
const ALLOWED_ORIGINS = (process.env.EXPERIMENT_ALLOWED_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin: ALLOWED_ORIGINS.length ? ALLOWED_ORIGINS : true
}));
app.use(express.json({ limit: JSON_LIMIT }));

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    time: new Date().toISOString(),
    agentConfigured: Boolean(process.env.AGENT_API_BASE_URL && process.env.AGENT_API_KEY),
    mockAgentEnabled: process.env.AGENT_ALLOW_MOCK === "true",
    jsonLimit: JSON_LIMIT,
    agentRuntime: publicAgentRuntimeConfig()
  });
});

app.get("/api/config", (_req, res) => {
  res.json(publicExperimentConfig());
});

app.post("/api/session/start", (req, res, next) => {
  try {
    const language = req.body?.language === "zh" ? "zh" : "en";
    const consent = req.body?.consent;
    if (!consent?.age && !consent?.adult) {
      return res.status(400).json({ error: "Consent requires adult confirmation." });
    }
    if (!consent?.voluntary || !consent?.data || !consent?.ai) {
      return res.status(400).json({ error: "Required consent items are missing." });
    }

    const count = getStudyCount();
    const group = COUNTERBALANCING_GROUPS[count % COUNTERBALANCING_GROUPS.length];
    const mapping = ROLE_PERSONALITY_MAPPINGS[Math.floor(count / COUNTERBALANCING_GROUPS.length) % ROLE_PERSONALITY_MAPPINGS.length];
    const participantId = `P-${crypto.randomUUID()}`;

    createParticipant({
      id: participantId,
      language,
      groupId: group.id,
      mappingId: mapping.id,
      consent,
      userAgent: req.get("user-agent")
    });

    const rounds = group.rounds.map((round, index) => {
      const id = `R-${crypto.randomUUID()}`;
      const teamLabel = index === 0 ? "Team 1" : "Team 2";
      const roundRecord = {
        id,
        participantId,
        roundIndex: index + 1,
        taskId: round.taskId,
        condition: round.condition,
        teamLabel,
        mapping: round.condition === "personality" ? mapping.map : {}
      };
      createRound(roundRecord);
      return sanitizeRound(roundRecord);
    });

    insertEvent({
      participantId,
      type: "session_started",
      payload: { language, groupId: group.id, mappingId: mapping.id }
    });

    res.json({
      participant: sanitizeParticipant(getParticipant(participantId)),
      rounds
    });
  } catch (error) {
    next(error);
  }
});

app.get("/api/session/:participantId", (req, res) => {
  const participant = getParticipant(req.params.participantId);
  if (!participant) return res.status(404).json({ error: "Participant not found." });
  const rounds = getRoundsForParticipant(participant.id).map(sanitizeRound);
  res.json({ participant: sanitizeParticipant(participant), rounds });
});

app.post("/api/session/:participantId/demographics", (req, res, next) => {
  try {
    const participant = getParticipant(req.params.participantId);
    if (!participant) return res.status(404).json({ error: "Participant not found." });
    updateDemographics(participant.id, req.body?.demographics || {});
    insertEvent({
      participantId: participant.id,
      type: "demographics_submitted",
      payload: { fields: Object.keys(req.body?.demographics || {}) }
    });
    res.json({ participant: sanitizeParticipant(getParticipant(participant.id)) });
  } catch (error) {
    next(error);
  }
});

app.post("/api/events", (req, res, next) => {
  try {
    insertEvent({
      participantId: req.body?.participantId,
      roundId: req.body?.roundId,
      type: req.body?.type || "event",
      payload: req.body?.payload || {}
    });
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

app.post("/api/rounds/:roundId/start", (req, res, next) => {
  try {
    const round = getRound(req.params.roundId);
    if (!round) return res.status(404).json({ error: "Round not found." });
    if (req.body?.participantId && round.participantId !== req.body.participantId) {
      return res.status(403).json({ error: "Participant does not own this round." });
    }
    markRoundStarted(round.id);
    insertEvent({
      participantId: round.participantId,
      roundId: round.id,
      type: "round_started",
      payload: { roundIndex: round.roundIndex, taskId: round.taskId }
    });
    res.json({ round: sanitizeRound(getRound(round.id)) });
  } catch (error) {
    next(error);
  }
});

app.post("/api/rounds/:roundId/complete", (req, res, next) => {
  try {
    const round = getRound(req.params.roundId);
    if (!round) return res.status(404).json({ error: "Round not found." });
    if (round.participantId !== req.body?.participantId) {
      return res.status(403).json({ error: "Participant does not own this round." });
    }
    completeRound(round.id, {
      finalPlan: req.body?.finalPlan,
      stageNotes: req.body?.stageNotes,
      stageTimings: req.body?.stageTimings,
      durationMs: req.body?.durationMs
    });
    insertEvent({
      participantId: round.participantId,
      roundId: round.id,
      type: "round_completed",
      payload: {
        finalPlanLength: req.body?.finalPlan?.length || 0,
        durationMs: req.body?.durationMs
      }
    });
    maybeCompleteParticipant(round.participantId);
    res.json({ round: sanitizeRound(getRound(round.id)) });
  } catch (error) {
    next(error);
  }
});

app.post("/api/rounds/:roundId/progress", (req, res, next) => {
  try {
    const round = getRound(req.params.roundId);
    if (!round) return res.status(404).json({ error: "Round not found." });
    if (round.participantId !== req.body?.participantId) {
      return res.status(403).json({ error: "Participant does not own this round." });
    }
    saveRoundProgress(round.id, {
      stageNotes: req.body?.stageNotes || {},
      stageTimings: req.body?.stageTimings || {}
    });
    insertEvent({
      participantId: round.participantId,
      roundId: round.id,
      type: "round_progress_saved",
      payload: {
        noteStages: Object.keys(req.body?.stageNotes || {}),
        timingStages: Object.keys(req.body?.stageTimings || {})
      }
    });
    res.json({ round: sanitizeRound(getRound(round.id)) });
  } catch (error) {
    next(error);
  }
});

app.get("/api/rounds/:roundId/messages", (req, res) => {
  const round = getRound(req.params.roundId);
  if (!round) return res.status(404).json({ error: "Round not found." });
  res.json({ messages: getMessagesForRound(round.id).map(sanitizeMessage) });
});

app.post("/api/agent/panel", async (req, res, next) => {
  try {
    const round = getRound(req.body?.roundId);
    if (!round) return res.status(404).json({ error: "Round not found." });
    if (round.participantId !== req.body?.participantId) {
      return res.status(403).json({ error: "Participant does not own this round." });
    }

    const turnId = req.body?.turnId || `T-${crypto.randomUUID()}`;
    const existing = getMessagesForTurn(round.id, turnId);
    if (existing.some((message) => message.actorType === "agent")) {
      return res.json({ turnId, messages: existing.map(sanitizeMessage) });
    }

    const language = req.body?.language === "zh" ? "zh" : "en";
    const userInput = String(req.body?.userInput || "").trim();
    const stageId = req.body?.stageId;
    const targetAgentId = req.body?.targetAgentId || "team";
    if (!STAGES.some((stage) => stage.id === stageId)) {
      return res.status(400).json({ error: "Invalid stage id." });
    }
    if (targetAgentId !== "team" && !publicExperimentConfig().roles.some((role) => role.id === targetAgentId)) {
      return res.status(400).json({ error: "Invalid target agent." });
    }
    const targetMode = targetAgentId === "team" ? "team" : "direct";

    if (userInput) {
      insertMessage({
        participantId: round.participantId,
        roundId: round.id,
        turnId,
        stageId,
        actorType: "user",
        content: userInput,
        language,
        targetMode,
        targetAgent: targetAgentId,
        tokenEstimate: estimateTokens(userInput)
      });
    }

    const history = getMessagesForRound(round.id);
    const agentMessages = await generateAgentPanel({
      participantId: round.participantId,
      round,
      stageId,
      turnId,
      language,
      userInput,
      stageNotes: req.body?.stageNotes || {},
      history,
      targetAgentId
    });

    for (const message of agentMessages) {
      insertMessage({
        participantId: round.participantId,
        roundId: round.id,
        turnId,
        stageId,
        actorType: "agent",
        agentRole: message.agentRole,
        agentPersonality: message.agentPersonality,
        targetMode: message.targetMode,
        targetAgent: message.targetAgent,
        content: message.content,
        language,
        model: message.model,
        tokenEstimate: message.tokenEstimate
      });
    }

    insertEvent({
      participantId: round.participantId,
      roundId: round.id,
      type: "agent_panel_generated",
      payload: {
        stageId,
        turnId,
        targetMode,
        targetAgentId,
        userInputLength: userInput.length,
        responseAgents: agentMessages.map((message) => message.agentRole)
      }
    });

    res.json({ turnId, messages: getMessagesForTurn(round.id, turnId).map(sanitizeMessage) });
  } catch (error) {
    next(error);
  }
});

app.post("/api/agent/final-draft", async (req, res, next) => {
  try {
    const round = getRound(req.body?.roundId);
    if (!round) return res.status(404).json({ error: "Round not found." });
    if (round.participantId !== req.body?.participantId) {
      return res.status(403).json({ error: "Participant does not own this round." });
    }
    const language = req.body?.language === "zh" ? "zh" : "en";
    const turnId = req.body?.turnId || `T-${crypto.randomUUID()}`;
    const existing = getMessagesForTurn(round.id, turnId);
    if (existing.some((message) => message.actorType === "agent")) {
      const agentMessages = existing.filter((message) => message.actorType === "agent");
      const draftMessage =
        agentMessages.find((message) => message.agentRole === "outcome_evaluator" && message.targetMode === "final_team_draft") ||
        agentMessages.find((message) => message.agentRole === "team_synthesis") ||
        agentMessages.at(-1);
      return res.json({
        turnId,
        draft: draftMessage?.content || "",
        messages: agentMessages.map(sanitizeMessage),
        message: draftMessage ? sanitizeMessage(draftMessage) : null
      });
    }

    const history = getMessagesForRound(round.id);
    const draftResult = await generateFinalDraft({
      participantId: round.participantId,
      round,
      turnId,
      language,
      stageNotes: req.body?.stageNotes || {},
      currentDraft: req.body?.currentDraft || "",
      history
    });

    for (const message of draftResult.messages) {
      insertMessage({
        participantId: round.participantId,
        roundId: round.id,
        turnId,
        stageId: "final",
        actorType: "agent",
        agentRole: message.agentRole,
        agentPersonality: message.agentPersonality,
        targetMode: message.targetMode,
        targetAgent: message.targetAgent,
        content: message.content,
        language,
        model: message.model,
        tokenEstimate: message.tokenEstimate
      });
    }

    insertEvent({
      participantId: round.participantId,
      roundId: round.id,
      type: "final_draft_generated",
      payload: {
        turnId,
        protocol: "visible_three_agent_team",
        responseAgents: draftResult.messages.map((message) => message.agentRole),
        draftLength: draftResult.draft.length
      }
    });

    const savedMessages = getMessagesForTurn(round.id, turnId).filter((item) => item.actorType === "agent");
    const draftMessage =
      savedMessages.find((message) => message.agentRole === "outcome_evaluator" && message.targetMode === "final_team_draft") ||
      savedMessages.at(-1);
    res.json({
      turnId,
      draft: draftResult.draft,
      messages: savedMessages.map(sanitizeMessage),
      message: draftMessage ? sanitizeMessage(draftMessage) : null
    });
  } catch (error) {
    next(error);
  }
});

app.post("/api/questionnaires", (req, res, next) => {
  try {
    const participant = getParticipant(req.body?.participantId);
    if (!participant) return res.status(404).json({ error: "Participant not found." });
    if (req.body?.roundId) {
      const round = getRound(req.body.roundId);
      if (!round) return res.status(404).json({ error: "Round not found." });
      if (round.participantId !== participant.id) {
        return res.status(403).json({ error: "Participant does not own this round." });
      }
    }
    insertQuestionnaire({
      participantId: participant.id,
      roundId: req.body?.roundId || null,
      type: req.body?.type,
      payload: req.body?.payload || {}
    });
    insertEvent({
      participantId: participant.id,
      roundId: req.body?.roundId || null,
      type: "questionnaire_submitted",
      payload: { type: req.body?.type }
    });
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

app.get("/api/admin/export", (req, res) => {
  const token = req.get("x-admin-token") || req.query.token;
  if (!process.env.EXPERIMENT_ADMIN_TOKEN) {
    return res.status(403).json({ error: "Admin export is disabled until EXPERIMENT_ADMIN_TOKEN is set." });
  }
  if (token !== process.env.EXPERIMENT_ADMIN_TOKEN) {
    return res.status(401).json({ error: "Invalid admin token." });
  }
  res.json(adminDump());
});

const distDir = path.resolve(__dirname, "..", "dist");
app.use(express.static(distDir));
app.get(/.*/, (_req, res, next) => {
  res.sendFile(path.join(distDir, "index.html"), (error) => {
    if (error) next();
  });
});

app.use((error, _req, res, _next) => {
  console.error(error);
  if (error?.type === "entity.too.large") {
    return res.status(413).json({ error: `Request body is too large. Limit is ${JSON_LIMIT}.` });
  }
  if (error instanceof SyntaxError && "body" in error) {
    return res.status(400).json({ error: "Invalid JSON request body." });
  }
  res.status(500).json({ error: error.message || "Internal server error." });
});

app.listen(PORT, () => {
  console.log(`Experiment server listening on http://localhost:${PORT}`);
});

function sanitizeParticipant(participant) {
  if (!participant) return null;
  return {
    id: participant.id,
    createdAt: participant.createdAt,
    language: participant.language,
    demographics: participant.demographics,
    completedAt: participant.completedAt
  };
}

function sanitizeRound(round) {
  return {
    id: round.id,
    participantId: round.participantId,
    roundIndex: round.roundIndex,
    taskId: round.taskId,
    teamLabel: round.teamLabel,
    startedAt: round.startedAt,
    completedAt: round.completedAt,
    finalPlan: round.finalPlan,
    stageNotes: round.stageNotes,
    stageTimings: round.stageTimings
  };
}

function sanitizeMessage(message) {
  return {
    actorType: message.actorType,
    agentRole: message.agentRole,
    targetMode: message.targetMode,
    targetAgent: message.targetAgent,
    content: message.content,
    language: message.language,
    model: message.model,
    stageId: message.stageId,
    turnId: message.turnId,
    createdAt: message.createdAt
  };
}
