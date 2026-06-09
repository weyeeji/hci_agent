#!/usr/bin/env python3
"""Analyze the CHI agent personality study SQLite database.

The script uses only the Python standard library so it can run on a server
without a separate data-science environment. It exports clean CSV files and a
Markdown summary with descriptive statistics, paired within-subject contrasts,
and optional blind-rating reliability if a ratings CSV is provided.
"""

import argparse
import csv
import itertools
import json
import math
import random
import sqlite3
from collections import defaultdict
from pathlib import Path
from statistics import mean, median, pstdev, stdev


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--db", default="data/experiment.sqlite", help="Path to experiment SQLite database")
    parser.add_argument("--out", default="analysis/output", help="Output directory")
    parser.add_argument("--ratings", default=None, help="Optional blind ratings CSV")
    parser.add_argument("--bootstrap", type=int, default=5000, help="Bootstrap iterations for paired CI")
    args = parser.parse_args()

    db_path = Path(args.db)
    if not db_path.exists():
      raise SystemExit(f"Database not found: {db_path}")

    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)

    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row

    participants = rows(conn, "SELECT * FROM participants ORDER BY created_at")
    rounds = rows(conn, "SELECT * FROM rounds ORDER BY participant_id, round_index")
    questionnaires = rows(conn, "SELECT * FROM questionnaires ORDER BY id")
    messages = rows(conn, "SELECT * FROM messages ORDER BY id")
    api_calls = rows(conn, "SELECT * FROM api_calls ORDER BY id")

    export_participants(out_dir / "participants.csv", participants)
    export_rounds(out_dir / "rounds.csv", rounds)
    export_messages(out_dir / "messages.csv", messages)
    export_questionnaire_long(out_dir / "questionnaire_long.csv", questionnaires, rounds)
    export_api_calls(out_dir / "api_calls.csv", api_calls)

    summary = []
    summary.append("# CHI Agent Personality Study Analysis\n")
    summary.append(f"Database: `{db_path}`\n")
    summary.append(f"Participants: **{len(participants)}**\n")
    completed = [p for p in participants if p["completed_at"]]
    summary.append(f"Completed participants: **{len(completed)}**\n")
    summary.append("\n## Assignment Balance\n")
    summary.extend(assignment_balance(participants, rounds))
    summary.append("\n## Post-task Likert Descriptives\n")
    likert_records = post_task_likert(questionnaires, rounds)
    summary.extend(likert_descriptives(likert_records))
    summary.append("\n## Within-subject Paired Contrasts\n")
    summary.extend(paired_contrasts(likert_records, iterations=args.bootstrap))
    summary.append("\n## Comparative Choices\n")
    summary.extend(comparative_summary(questionnaires, rounds))
    summary.append("\n## Interaction Log Overview\n")
    summary.extend(message_summary(messages, rounds, api_calls))
    summary.append("\n## Agent Targeting Overview\n")
    summary.extend(targeting_summary(messages, rounds))
    summary.append("\n## Stage Timing Overview\n")
    summary.extend(stage_timing_summary(rounds))

    if args.ratings:
        ratings_path = Path(args.ratings)
        if ratings_path.exists():
            summary.append("\n## Blind Rating Reliability\n")
            summary.extend(blind_rating_summary(ratings_path))
        else:
            summary.append(f"\n## Blind Rating Reliability\nRatings file not found: `{ratings_path}`\n")

    summary.append("\n## Notes for Paper Writing\n")
    summary.append("- Treat p-values as exploratory. The planned N is small; emphasize effect sizes, confidence intervals, and qualitative mechanisms.\n")
    summary.append("- Reverse-code `style_only` and `mental_demand` only when computing composite scales. Keep raw values visible in appendices.\n")
    summary.append("- Report exclusions transparently, including incomplete rounds, API failures, and participants who entered identifiable or unusable content.\n")
    summary.append("- Use `questionnaire_long.csv` and `messages.csv` for qualitative coding and evidence matrices.\n")

    (out_dir / "summary.md").write_text("".join(summary), encoding="utf-8")
    print(f"Wrote analysis outputs to {out_dir}")


def rows(conn, query):
    return [dict(row) for row in conn.execute(query)]


def parse_json(value, fallback=None):
    if value is None:
        return fallback
    try:
        return json.loads(value)
    except json.JSONDecodeError:
        return fallback


def export_participants(path, participants):
    fieldnames = [
        "id", "created_at", "language", "group_id", "mapping_id",
        "completed_at", "role", "field", "llm_experience", "language_comfort"
    ]
    with path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        for p in participants:
            demographics = parse_json(p.get("demographics_json"), {}) or {}
            writer.writerow({
                "id": p["id"],
                "created_at": p["created_at"],
                "language": p["language"],
                "group_id": p["group_id"],
                "mapping_id": p["mapping_id"],
                "completed_at": p["completed_at"],
                "role": demographics.get("role", ""),
                "field": demographics.get("field", ""),
                "llm_experience": demographics.get("llmExperience", ""),
                "language_comfort": demographics.get("languageComfort", "")
            })


def export_rounds(path, rounds):
    fieldnames = [
        "id", "participant_id", "round_index", "task_id", "condition",
        "team_label", "mapping_json", "started_at", "completed_at",
        "duration_ms", "stage_timings_json", "final_plan_length", "final_plan"
    ]
    with path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        for r in rounds:
            writer.writerow({
                "id": r["id"],
                "participant_id": r["participant_id"],
                "round_index": r["round_index"],
                "task_id": r["task_id"],
                "condition": r["condition"],
                "team_label": r["team_label"],
                "mapping_json": r["mapping_json"],
                "started_at": r["started_at"],
                "completed_at": r["completed_at"],
                "duration_ms": r["duration_ms"],
                "stage_timings_json": r.get("stage_timings_json") or "",
                "final_plan_length": len(r["final_plan"] or ""),
                "final_plan": r["final_plan"] or ""
            })


def export_messages(path, messages):
    fieldnames = [
        "id", "participant_id", "round_id", "turn_id", "stage_id",
        "actor_type", "agent_role", "agent_personality", "target_mode", "target_agent", "language",
        "model", "token_estimate", "created_at", "content"
    ]
    with path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        for m in messages:
            writer.writerow({field: m.get(field) for field in fieldnames})


def export_api_calls(path, calls):
    fieldnames = [
        "id", "participant_id", "round_id", "turn_id", "stage_id",
        "agent_role", "agent_personality", "latency_ms", "created_at",
        "has_error", "error_message"
    ]
    with path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        for call in calls:
            error = parse_json(call.get("error_json"), {}) or {}
            writer.writerow({
                "id": call["id"],
                "participant_id": call["participant_id"],
                "round_id": call["round_id"],
                "turn_id": call["turn_id"],
                "stage_id": call["stage_id"],
                "agent_role": call["agent_role"],
                "agent_personality": call["agent_personality"],
                "latency_ms": call["latency_ms"],
                "created_at": call["created_at"],
                "has_error": bool(call.get("error_json")),
                "error_message": error.get("message", "")
            })


def export_questionnaire_long(path, questionnaires, rounds):
    round_by_id = {r["id"]: r for r in rounds}
    fieldnames = [
        "participant_id", "round_id", "round_index", "condition", "team_label",
        "task_id", "questionnaire_type", "measure_family", "item_id",
        "agent_role", "value", "created_at"
    ]
    with path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        for q in questionnaires:
            payload = parse_json(q["payload_json"], {}) or {}
            round_info = round_by_id.get(q["round_id"], {})
            if q["type"] == "post_task":
                for item_id, value in (payload.get("likert") or {}).items():
                    writer.writerow(base_questionnaire_row(q, round_info, "likert", item_id, "", value))
                for role, traits in (payload.get("perAgent") or {}).items():
                    for trait_id, value in traits.items():
                        writer.writerow(base_questionnaire_row(q, round_info, "per_agent", trait_id, role, value))
                if payload.get("comments"):
                    writer.writerow(base_questionnaire_row(q, round_info, "comment", "comments", "", payload.get("comments")))
            elif q["type"] == "comparative":
                for item_id, value in (payload.get("choices") or {}).items():
                    writer.writerow(base_questionnaire_row(q, round_info, "comparative", item_id, "", value))
                if payload.get("styleSubstance"):
                    writer.writerow(base_questionnaire_row(q, round_info, "comment", "style_substance", "", payload.get("styleSubstance")))


def base_questionnaire_row(q, round_info, family, item_id, role, value):
    return {
        "participant_id": q["participant_id"],
        "round_id": q["round_id"],
        "round_index": round_info.get("round_index", ""),
        "condition": round_info.get("condition", ""),
        "team_label": round_info.get("team_label", ""),
        "task_id": round_info.get("task_id", ""),
        "questionnaire_type": q["type"],
        "measure_family": family,
        "item_id": item_id,
        "agent_role": role,
        "value": value,
        "created_at": q["created_at"]
    }


def assignment_balance(participants, rounds):
    lines = []
    group_counts = count_by(participants, "group_id")
    mapping_counts = count_by(participants, "mapping_id")
    condition_counts = count_by(rounds, "condition")
    task_counts = count_by(rounds, "task_id")
    lines.append(markdown_counts("Participants by group", group_counts))
    lines.append(markdown_counts("Participants by role-personality mapping", mapping_counts))
    lines.append(markdown_counts("Rounds by condition", condition_counts))
    lines.append(markdown_counts("Rounds by task", task_counts))
    return lines


def count_by(records, key):
    counts = defaultdict(int)
    for record in records:
        counts[record.get(key)] += 1
    return dict(sorted(counts.items()))


def markdown_counts(title, counts):
    body = ", ".join(f"`{key}`={value}" for key, value in counts.items())
    return f"- {title}: {body}\n"


def post_task_likert(questionnaires, rounds):
    round_by_id = {r["id"]: r for r in rounds}
    records = []
    for q in questionnaires:
        if q["type"] != "post_task":
            continue
        payload = parse_json(q["payload_json"], {}) or {}
        round_info = round_by_id.get(q["round_id"])
        if not round_info:
            continue
        for item_id, value in (payload.get("likert") or {}).items():
            try:
                numeric = float(value)
            except (TypeError, ValueError):
                continue
            records.append({
                "participant_id": q["participant_id"],
                "round_id": q["round_id"],
                "condition": round_info["condition"],
                "task_id": round_info["task_id"],
                "round_index": round_info["round_index"],
                "item_id": item_id,
                "value": numeric
            })
    return records


def likert_descriptives(records):
    lines = []
    grouped = defaultdict(list)
    for record in records:
        grouped[(record["item_id"], record["condition"])].append(record["value"])
    lines.append("| Item | Condition | N | Mean | SD | Median |\n")
    lines.append("|---|---:|---:|---:|---:|---:|\n")
    for (item_id, condition), values in sorted(grouped.items()):
        lines.append(
            f"| {item_id} | {condition} | {len(values)} | {mean(values):.2f} | {sample_sd(values):.2f} | {median(values):.2f} |\n"
        )
    if not grouped:
        lines.append("No post-task Likert records found.\n")
    return lines


def paired_contrasts(records, iterations=5000):
    lines = []
    by_participant_item = defaultdict(dict)
    for record in records:
        by_participant_item[(record["participant_id"], record["item_id"])][record["condition"]] = record["value"]

    diffs_by_item = defaultdict(list)
    for (_participant, item_id), values in by_participant_item.items():
        if "personality" in values and "neutral" in values:
            diffs_by_item[item_id].append(values["personality"] - values["neutral"])

    lines.append("| Item | Pairs | Mean Diff P-N | 95% Bootstrap CI | Cohen dz | Wilcoxon exact p | Rank-biserial |\n")
    lines.append("|---|---:|---:|---:|---:|---:|---:|\n")
    for item_id, diffs in sorted(diffs_by_item.items()):
        if not diffs:
            continue
        ci_low, ci_high = bootstrap_ci(diffs, iterations)
        dz = cohens_dz(diffs)
        p, rb = wilcoxon_exact(diffs)
        lines.append(
            f"| {item_id} | {len(diffs)} | {mean(diffs):.2f} | [{ci_low:.2f}, {ci_high:.2f}] | {dz:.2f} | {p:.3f} | {rb:.2f} |\n"
        )
    if not diffs_by_item:
        lines.append("No paired records found yet.\n")
    return lines


def comparative_summary(questionnaires, rounds):
    round_lookup = defaultdict(dict)
    for r in rounds:
        round_lookup[r["participant_id"]][r["team_label"].lower().replace(" ", "")] = r["condition"]

    counts = defaultdict(lambda: defaultdict(int))
    condition_counts = defaultdict(lambda: defaultdict(int))
    for q in questionnaires:
        if q["type"] != "comparative":
            continue
        payload = parse_json(q["payload_json"], {}) or {}
        for item_id, choice in (payload.get("choices") or {}).items():
            counts[item_id][choice] += 1
            condition = round_lookup[q["participant_id"]].get(choice)
            if condition:
                condition_counts[item_id][condition] += 1
            elif choice == "same_unsure":
                condition_counts[item_id]["same_unsure"] += 1

    lines = ["| Item | Team 1 | Team 2 | Same/Unsure | Personality chosen | Neutral chosen |\n"]
    lines.append("|---|---:|---:|---:|---:|---:|\n")
    for item_id in sorted(counts):
        lines.append(
            f"| {item_id} | {counts[item_id].get('team1', 0)} | {counts[item_id].get('team2', 0)} | {counts[item_id].get('same_unsure', 0)} | {condition_counts[item_id].get('personality', 0)} | {condition_counts[item_id].get('neutral', 0)} |\n"
        )
    if not counts:
        lines.append("No comparative survey records found.\n")
    return lines


def message_summary(messages, rounds, api_calls):
    round_by_id = {r["id"]: r for r in rounds}
    by_condition = defaultdict(lambda: defaultdict(int))
    token_by_condition = defaultdict(list)
    for m in messages:
        condition = round_by_id.get(m["round_id"], {}).get("condition", "unknown")
        by_condition[condition][m["actor_type"]] += 1
        if m.get("token_estimate"):
            token_by_condition[condition].append(float(m["token_estimate"]))
    lines = ["| Condition | User messages | Agent messages | Mean token estimate |\n"]
    lines.append("|---|---:|---:|---:|\n")
    for condition in sorted(by_condition):
        tokens = token_by_condition[condition]
        token_mean = mean(tokens) if tokens else 0
        lines.append(
            f"| {condition} | {by_condition[condition].get('user', 0)} | {by_condition[condition].get('agent', 0)} | {token_mean:.1f} |\n"
        )
    errors = [call for call in api_calls if call.get("error_json")]
    lines.append(f"\nAPI calls: **{len(api_calls)}**; API errors: **{len(errors)}**.\n")
    return lines


def targeting_summary(messages, rounds):
    round_by_id = {r["id"]: r for r in rounds}
    user_turns = []
    final_draft_turns = {}
    for message in messages:
        round_info = round_by_id.get(message["round_id"], {})
        condition = round_info.get("condition", "unknown")
        if message["actor_type"] == "user":
            user_turns.append({
                "condition": condition,
                "target_mode": message.get("target_mode") or "unknown",
                "target_agent": message.get("target_agent") or ""
            })
        elif message["actor_type"] == "agent" and (
            message.get("agent_role") == "team_synthesis" or
            message.get("target_mode") in {"final_draft", "final_team_draft"}
        ):
            key = (message["round_id"], message.get("turn_id") or message.get("id"))
            current = final_draft_turns.get(key, {
                "condition": condition,
                "content_length": 0,
                "agent_count": 0
            })
            current["agent_count"] += 1
            content_length = len(message.get("content") or "")
            if message.get("agent_role") in {"outcome_evaluator", "team_synthesis"} or content_length > current["content_length"]:
                current["content_length"] = content_length
            final_draft_turns[key] = current

    lines = ["| Condition | Target mode | Count |\n", "|---|---|---:|\n"]
    counts = defaultdict(int)
    for item in user_turns:
        counts[(item["condition"], item["target_mode"])] += 1
    if counts:
        for (condition, target_mode), count in sorted(counts.items()):
            lines.append(f"| {condition} | {target_mode} | {count} |\n")
    else:
        lines.append("No targeted user turns found.\n")

    lines.append("\n| Condition | Final draft requests | Mean draft length |\n")
    lines.append("|---|---:|---:|\n")
    draft_by_condition = defaultdict(list)
    for item in final_draft_turns.values():
        draft_by_condition[item["condition"]].append(item["content_length"])
    if draft_by_condition:
        for condition, lengths in sorted(draft_by_condition.items()):
            lines.append(f"| {condition} | {len(lengths)} | {mean(lengths):.1f} |\n")
    else:
        lines.append("No final draft requests found.\n")
    return lines


def stage_timing_summary(rounds):
    grouped = defaultdict(list)
    for round_info in rounds:
        timings = parse_json(round_info.get("stage_timings_json"), {}) or {}
        for stage_id, payload in timings.items():
            try:
                grouped[(round_info["condition"], stage_id)].append(float(payload.get("totalMs", 0)) / 1000)
            except (TypeError, ValueError, AttributeError):
                continue
    lines = ["| Condition | Stage | N | Mean seconds | Median seconds |\n"]
    lines.append("|---|---|---:|---:|---:|\n")
    for (condition, stage_id), values in sorted(grouped.items()):
        if values:
            lines.append(f"| {condition} | {stage_id} | {len(values)} | {mean(values):.1f} | {median(values):.1f} |\n")
    if not grouped:
        lines.append("No stage timing records found.\n")
    return lines


def blind_rating_summary(path):
    with path.open(newline="", encoding="utf-8") as f:
        records = list(csv.DictReader(f))
    if not records:
        return ["No blind rating records found.\n"]

    dimensions = sorted({r["dimension"] for r in records if r.get("dimension")})
    lines = ["| Dimension | Rated plans | Raters | ICC(2,k) |\n", "|---|---:|---:|---:|\n"]
    for dimension in dimensions:
        subset = [r for r in records if r.get("dimension") == dimension]
        matrix = balanced_rating_matrix(subset)
        if not matrix:
            lines.append(f"| {dimension} | insufficient | insufficient | NA |\n")
            continue
        icc = icc_2k(matrix)
        lines.append(f"| {dimension} | {len(matrix)} | {len(matrix[0])} | {icc:.3f} |\n")
    return lines


def balanced_rating_matrix(records):
    by_plan = defaultdict(dict)
    raters = sorted({r["rater_id"] for r in records if r.get("rater_id")})
    for r in records:
        try:
            by_plan[r["round_id"]][r["rater_id"]] = float(r["score"])
        except (KeyError, TypeError, ValueError):
            continue
    matrix = []
    for _plan, scores in sorted(by_plan.items()):
        if all(rater in scores for rater in raters):
            matrix.append([scores[rater] for rater in raters])
    return matrix if len(matrix) >= 2 and len(raters) >= 2 else None


def icc_2k(matrix):
    n = len(matrix)
    k = len(matrix[0])
    grand = mean(value for row in matrix for value in row)
    row_means = [mean(row) for row in matrix]
    col_means = [mean(matrix[i][j] for i in range(n)) for j in range(k)]
    ss_rows = k * sum((rm - grand) ** 2 for rm in row_means)
    ss_cols = n * sum((cm - grand) ** 2 for cm in col_means)
    ss_total = sum((matrix[i][j] - grand) ** 2 for i in range(n) for j in range(k))
    ss_error = ss_total - ss_rows - ss_cols
    ms_rows = ss_rows / (n - 1)
    ms_cols = ss_cols / (k - 1)
    ms_error = ss_error / ((n - 1) * (k - 1))
    return (ms_rows - ms_error) / (ms_rows + (ms_cols - ms_error) / n)


def sample_sd(values):
    return stdev(values) if len(values) > 1 else 0.0


def cohens_dz(diffs):
    sd = sample_sd(diffs)
    return mean(diffs) / sd if sd else 0.0


def bootstrap_ci(values, iterations):
    if len(values) == 1:
        return values[0], values[0]
    boot = []
    for _ in range(iterations):
        sample = [random.choice(values) for _ in values]
        boot.append(mean(sample))
    boot.sort()
    low = boot[int(0.025 * (iterations - 1))]
    high = boot[int(0.975 * (iterations - 1))]
    return low, high


def wilcoxon_exact(diffs):
    nonzero = [d for d in diffs if d != 0]
    n = len(nonzero)
    if n == 0:
        return 1.0, 0.0
    abs_with_index = sorted((abs(d), i, d) for i, d in enumerate(nonzero))
    ranks = [0] * n
    current_rank = 1
    i = 0
    while i < n:
        j = i
        while j < n and abs_with_index[j][0] == abs_with_index[i][0]:
            j += 1
        avg_rank = (current_rank + current_rank + (j - i) - 1) / 2
        for k in range(i, j):
            ranks[abs_with_index[k][1]] = avg_rank
        current_rank += j - i
        i = j
    w_plus = sum(rank for rank, diff in zip(ranks, nonzero) if diff > 0)
    w_minus = sum(rank for rank, diff in zip(ranks, nonzero) if diff < 0)
    total = sum(ranks)
    observed = min(w_plus, w_minus)
    all_sums = []
    for signs in itertools.product([0, 1], repeat=n):
        all_sums.append(sum(rank for rank, sign in zip(ranks, signs) if sign))
    p = sum(1 for value in all_sums if min(value, total - value) <= observed) / len(all_sums)
    rank_biserial = (w_plus - w_minus) / total if total else 0.0
    return p, rank_biserial


if __name__ == "__main__":
    main()
