import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const DATA_DIR = path.resolve(process.env.EXPERIMENT_DATA_DIR || "data");
const DB_PATH = path.resolve(process.env.EXPERIMENT_DB_PATH || path.join(DATA_DIR, "experiment.sqlite"));

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

export const db = new DatabaseSync(DB_PATH);
db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA foreign_keys = ON;");

db.exec(`
CREATE TABLE IF NOT EXISTS participants (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  language TEXT NOT NULL,
  group_id TEXT NOT NULL,
  mapping_id TEXT NOT NULL,
  consent_json TEXT NOT NULL,
  demographics_json TEXT,
  user_agent TEXT,
  completed_at TEXT,
  withdrawn INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS rounds (
  id TEXT PRIMARY KEY,
  participant_id TEXT NOT NULL REFERENCES participants(id),
  round_index INTEGER NOT NULL,
  task_id TEXT NOT NULL,
  condition TEXT NOT NULL,
  team_label TEXT NOT NULL,
  mapping_json TEXT NOT NULL,
  started_at TEXT,
  completed_at TEXT,
  final_plan TEXT,
  stage_notes_json TEXT,
  stage_timings_json TEXT,
  duration_ms INTEGER,
  UNIQUE(participant_id, round_index)
);

CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  participant_id TEXT NOT NULL REFERENCES participants(id),
  round_id TEXT NOT NULL REFERENCES rounds(id),
  turn_id TEXT NOT NULL,
  stage_id TEXT NOT NULL,
  actor_type TEXT NOT NULL,
  agent_role TEXT,
  agent_personality TEXT,
  target_mode TEXT,
  target_agent TEXT,
  content TEXT NOT NULL,
  language TEXT NOT NULL,
  model TEXT,
  token_estimate INTEGER,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS questionnaires (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  participant_id TEXT NOT NULL REFERENCES participants(id),
  round_id TEXT REFERENCES rounds(id),
  type TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  participant_id TEXT REFERENCES participants(id),
  round_id TEXT REFERENCES rounds(id),
  type TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS api_calls (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  participant_id TEXT NOT NULL REFERENCES participants(id),
  round_id TEXT NOT NULL REFERENCES rounds(id),
  turn_id TEXT NOT NULL,
  stage_id TEXT NOT NULL,
  agent_role TEXT NOT NULL,
  agent_personality TEXT,
  request_json TEXT NOT NULL,
  response_json TEXT,
  error_json TEXT,
  latency_ms INTEGER NOT NULL,
  created_at TEXT NOT NULL
);
`);

ensureColumn("rounds", "stage_timings_json", "TEXT");
ensureColumn("messages", "target_mode", "TEXT");
ensureColumn("messages", "target_agent", "TEXT");

export function nowIso() {
  return new Date().toISOString();
}

export function json(value) {
  return JSON.stringify(value ?? null);
}

export function parseJson(value, fallback = null) {
  if (value === undefined || value === null) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function getStudyCount() {
  return db.prepare("SELECT COUNT(*) AS n FROM participants").get().n;
}

export function createParticipant({ id, language, groupId, mappingId, consent, userAgent }) {
  db.prepare(`
    INSERT INTO participants (id, created_at, language, group_id, mapping_id, consent_json, user_agent)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, nowIso(), language, groupId, mappingId, json(consent), userAgent || null);
}

export function createRound(round) {
  db.prepare(`
    INSERT INTO rounds (id, participant_id, round_index, task_id, condition, team_label, mapping_json)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    round.id,
    round.participantId,
    round.roundIndex,
    round.taskId,
    round.condition,
    round.teamLabel,
    json(round.mapping)
  );
}

export function getParticipant(id) {
  const row = db.prepare("SELECT * FROM participants WHERE id = ?").get(id);
  return row ? hydrateParticipant(row) : null;
}

export function getRound(id) {
  const row = db.prepare("SELECT * FROM rounds WHERE id = ?").get(id);
  return row ? hydrateRound(row) : null;
}

export function getRoundsForParticipant(participantId) {
  return db
    .prepare("SELECT * FROM rounds WHERE participant_id = ? ORDER BY round_index ASC")
    .all(participantId)
    .map(hydrateRound);
}

export function updateDemographics(participantId, demographics) {
  db.prepare("UPDATE participants SET demographics_json = ? WHERE id = ?").run(json(demographics), participantId);
}

export function markRoundStarted(roundId) {
  db.prepare("UPDATE rounds SET started_at = COALESCE(started_at, ?) WHERE id = ?").run(nowIso(), roundId);
}

export function completeRound(roundId, { finalPlan, stageNotes, stageTimings, durationMs }) {
  db.prepare(`
    UPDATE rounds
    SET completed_at = ?, final_plan = ?, stage_notes_json = ?, stage_timings_json = ?, duration_ms = ?
    WHERE id = ?
  `).run(nowIso(), finalPlan || "", json(stageNotes || {}), json(stageTimings || {}), durationMs || null, roundId);
}

export function saveRoundProgress(roundId, { stageNotes, stageTimings }) {
  const round = getRound(roundId);
  const mergedNotes = {
    ...(round?.stageNotes || {}),
    ...(stageNotes || {})
  };
  const mergedTimings = {
    ...(round?.stageTimings || {}),
    ...(stageTimings || {})
  };
  db.prepare(`
    UPDATE rounds
    SET stage_notes_json = ?, stage_timings_json = ?
    WHERE id = ?
  `).run(json(mergedNotes), json(mergedTimings), roundId);
}

export function maybeCompleteParticipant(participantId) {
  const rows = db
    .prepare("SELECT completed_at FROM rounds WHERE participant_id = ? ORDER BY round_index")
    .all(participantId);
  if (rows.length > 0 && rows.every((row) => row.completed_at)) {
    db.prepare("UPDATE participants SET completed_at = COALESCE(completed_at, ?) WHERE id = ?").run(nowIso(), participantId);
  }
}

export function insertMessage(message) {
  db.prepare(`
    INSERT INTO messages (
      participant_id, round_id, turn_id, stage_id, actor_type, agent_role,
      agent_personality, target_mode, target_agent, content, language, model, token_estimate, created_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    message.participantId,
    message.roundId,
    message.turnId,
    message.stageId,
    message.actorType,
    message.agentRole || null,
    message.agentPersonality || null,
    message.targetMode || null,
    message.targetAgent || null,
    message.content,
    message.language,
    message.model || null,
    message.tokenEstimate || null,
    nowIso()
  );
}

export function getMessagesForRound(roundId, limit = 80) {
  return db
    .prepare("SELECT * FROM messages WHERE round_id = ? ORDER BY id ASC LIMIT ?")
    .all(roundId, limit)
    .map((row) => ({
      id: row.id,
      participantId: row.participant_id,
      roundId: row.round_id,
      turnId: row.turn_id,
      stageId: row.stage_id,
      actorType: row.actor_type,
      agentRole: row.agent_role,
      agentPersonality: row.agent_personality,
      targetMode: row.target_mode,
      targetAgent: row.target_agent,
      content: row.content,
      language: row.language,
      model: row.model,
      tokenEstimate: row.token_estimate,
      createdAt: row.created_at
    }));
}

export function getMessagesForTurn(roundId, turnId) {
  return db
    .prepare("SELECT * FROM messages WHERE round_id = ? AND turn_id = ? ORDER BY id ASC")
    .all(roundId, turnId)
    .map((row) => ({
      actorType: row.actor_type,
      agentRole: row.agent_role,
      agentPersonality: row.agent_personality,
      targetMode: row.target_mode,
      targetAgent: row.target_agent,
      content: row.content,
      language: row.language,
      model: row.model,
      stageId: row.stage_id,
      turnId: row.turn_id,
      createdAt: row.created_at
    }));
}

export function insertQuestionnaire({ participantId, roundId, type, payload }) {
  db.prepare(`
    INSERT INTO questionnaires (participant_id, round_id, type, payload_json, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(participantId, roundId || null, type, json(payload), nowIso());
}

export function insertEvent({ participantId, roundId, type, payload }) {
  db.prepare(`
    INSERT INTO events (participant_id, round_id, type, payload_json, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(participantId || null, roundId || null, type, json(payload || {}), nowIso());
}

export function insertApiCall(call) {
  db.prepare(`
    INSERT INTO api_calls (
      participant_id, round_id, turn_id, stage_id, agent_role, agent_personality,
      request_json, response_json, error_json, latency_ms, created_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    call.participantId,
    call.roundId,
    call.turnId,
    call.stageId,
    call.agentRole,
    call.agentPersonality || null,
    json(call.request),
    call.response ? json(call.response) : null,
    call.error ? json(call.error) : null,
    call.latencyMs,
    nowIso()
  );
}

export function adminDump() {
  return {
    exportedAt: nowIso(),
    participants: db.prepare("SELECT * FROM participants ORDER BY created_at").all().map(hydrateParticipant),
    rounds: db.prepare("SELECT * FROM rounds ORDER BY participant_id, round_index").all().map(hydrateRound),
    messages: db.prepare("SELECT * FROM messages ORDER BY id").all(),
    questionnaires: db.prepare("SELECT * FROM questionnaires ORDER BY id").all(),
    events: db.prepare("SELECT * FROM events ORDER BY id").all(),
    apiCalls: db.prepare("SELECT * FROM api_calls ORDER BY id").all()
  };
}

function hydrateParticipant(row) {
  return {
    id: row.id,
    createdAt: row.created_at,
    language: row.language,
    groupId: row.group_id,
    mappingId: row.mapping_id,
    consent: parseJson(row.consent_json, {}),
    demographics: parseJson(row.demographics_json, null),
    completedAt: row.completed_at,
    withdrawn: Boolean(row.withdrawn)
  };
}

function hydrateRound(row) {
  return {
    id: row.id,
    participantId: row.participant_id,
    roundIndex: row.round_index,
    taskId: row.task_id,
    condition: row.condition,
    teamLabel: row.team_label,
    mapping: parseJson(row.mapping_json, {}),
    startedAt: row.started_at,
    completedAt: row.completed_at,
    finalPlan: row.final_plan,
    stageNotes: parseJson(row.stage_notes_json, {}),
    stageTimings: parseJson(row.stage_timings_json, {}),
    durationMs: row.duration_ms
  };
}

function ensureColumn(table, column, type) {
  const existing = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!existing.some((row) => row.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
  }
}
