import csv
import json
from pathlib import Path
from statistics import mean, median
from collections import Counter

BASE = Path(__file__).resolve().parent.parent

with (BASE / "data/shared_spaces_processed.csv").open(
    newline="", encoding="utf-8-sig"
) as f:
    rows = list(csv.DictReader(f))

for row in rows:
    for field in ["observation_id", "session_id", "people_count"]:
        row[field] = int(row[field])

spaces = [
    "Study Lounge 1",
    "Study Lounge 2",
    "Gym",
    "Common Area"
]

assert len(rows) == 28
assert len({r["observation_id"] for r in rows}) == 28
assert sum(r["people_count"] for r in rows) == 75

def summarize(values):
    return {
        "n": len(values),
        "mean": round(mean(values), 4) if values else None,
        "median": median(values) if values else None,
        "min": min(values) if values else None,
        "max": max(values) if values else None
    }

space_results = {}

for space in spaces:
    subset = [r for r in rows if r["space"] == space]
    counts = [r["people_count"] for r in subset]

    without_max = sorted(counts)[:-1]
    without_s5 = [
        r["people_count"] for r in subset
        if r["session_id"] != 5
    ]

    space_results[space] = {
        **summarize(counts),
        "total": sum(counts),
        "empty_sessions": counts.count(0),
        "mean_without_maximum": round(mean(without_max), 4),
        "mean_without_session_5": round(mean(without_s5), 4)
    }

common_above_gym = 0
common_equals_gym = 0
common_below_gym = 0

for session in range(1, 8):
    counts = {
        r["space"]: r["people_count"]
        for r in rows if r["session_id"] == session
    }

    difference = counts["Common Area"] - counts["Gym"]

    if difference > 0:
        common_above_gym += 1
    elif difference == 0:
        common_equals_gym += 1
    else:
        common_below_gym += 1

noise_results = {}

for level in ["Quiet", "Moderate", "Loud"]:
    values = [
        r["people_count"] for r in rows
        if r["noise_level"] == level
    ]

    noise_results[level] = summarize(values)

gym_two_people = [
    r for r in rows
    if r["space"] == "Gym" and r["people_count"] == 2
]

quiet_gym_sessions = sorted({
    r["session_id"] for r in rows
    if r["space"] == "Gym" and r["noise_level"] == "Quiet"
})

quiet_gym_results = {}

for space in spaces:
    values = [
        r["people_count"] for r in rows
        if r["space"] == space
        and r["session_id"] in quiet_gym_sessions
    ]

    quiet_gym_results[space] = summarize(values)

comparison = {}

for space in spaces:
    a = next(
        r for r in rows
        if r["session_id"] == 5 and r["space"] == space
    )

    b = next(
        r for r in rows
        if r["session_id"] == 6 and r["space"] == space
    )

    comparison[space] = {
        "session_5": a["people_count"],
        "session_6": b["people_count"],
        "change": b["people_count"] - a["people_count"],
        "session_5_notes": a["context_notes"],
        "session_6_notes": b["context_notes"]
    }

total_a = sum(v["session_5"] for v in comparison.values())
total_b = sum(v["session_6"] for v in comparison.values())

sessions = {}

for row in rows:
    sessions[row["session_id"]] = row["time_period"]

time_period_counts = dict(Counter(sessions.values()))

gym_by_period = {}

for period in ["Morning", "Afternoon", "Evening"]:
    values = [
        r["people_count"] for r in rows
        if r["space"] == "Gym" and r["time_period"] == period
    ]

    gym_by_period[period] = summarize(values)

results = {
    "dataset": {
        "observations": len(rows),
        "spaces": len(spaces),
        "sessions": len(sessions),
        "total_recorded_count": sum(r["people_count"] for r in rows),
        "overall_mean": round(mean(r["people_count"] for r in rows), 4)
    },
    "finding_1_space_usage": {
        "space_statistics": space_results,
        "matched_common_area_vs_gym": {
            "common_higher": common_above_gym,
            "equal": common_equals_gym,
            "gym_higher": common_below_gym
        }
    },
    "finding_2_noise_and_occupancy": {
        "noise_statistics": noise_results,
        "gym_observations_with_two_people": gym_two_people,
        "quiet_gym_sessions": quiet_gym_sessions,
        "conditional_space_statistics": quiet_gym_results
    },
    "finding_3_session_comparison": {
        "space_changes": comparison,
        "total_session_5": total_a,
        "total_session_6": total_b,
        "total_change": total_b - total_a,
        "percentage_change": round(
            (total_b - total_a) / total_a * 100, 4
        )
    },
    "unresolved_time_of_day_question": {
        "sessions_by_time_period": time_period_counts,
        "gym_statistics_by_time_period": gym_by_period
    }
}

assert quiet_gym_sessions == [2, 4, 6]
assert total_a == 19
assert total_b == 3
assert total_b - total_a == -16

assert noise_results["Quiet"]["n"] == 20
assert noise_results["Moderate"]["n"] == 5
assert noise_results["Loud"]["n"] == 3

assert time_period_counts == {
    "Morning": 1,
    "Afternoon": 1,
    "Evening": 5
}

output = BASE / "analysis/results.json"

output.write_text(
    json.dumps(results, indent=2, ensure_ascii=False) + "\n",
    encoding="utf-8"
)

print(json.dumps(results, indent=2, ensure_ascii=False))
print("\nAll analytical validation checks passed")
print("Saved:", output.relative_to(BASE))
