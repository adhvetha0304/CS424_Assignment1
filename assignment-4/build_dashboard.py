import csv
import json
from pathlib import Path
from collections import Counter

BASE = Path(__file__).resolve().parent
SOURCE = BASE / "data/shared_spaces_processed.csv"
OUTPUT = BASE / "data/observations.json"

SPACES = [
    "Study Lounge 1",
    "Study Lounge 2",
    "Gym",
    "Common Area"
]

NOISE_LEVELS = ["Quiet", "Moderate", "Loud"]

def load_data():
    with SOURCE.open(newline="", encoding="utf-8-sig") as f:
        rows = list(csv.DictReader(f))

    for row in rows:
        for field in ["observation_id", "session_id", "people_count"]:
            row[field] = int(row[field])

    return sorted(rows, key=lambda row: (
        row["session_id"], SPACES.index(row["space"])
    ))

def validate_data(rows):
    assert len(rows) == 28
    assert len({r["observation_id"] for r in rows}) == 28
    assert {r["session_id"] for r in rows} == set(range(1, 8))
    assert {r["space"] for r in rows} == set(SPACES)
    assert all(r["people_count"] >= 0 for r in rows)
    assert all(r["noise_level"] in NOISE_LEVELS for r in rows)

    for session in range(1, 8):
        subset = [r for r in rows if r["session_id"] == session]
        assert len(subset) == 4
        assert {r["space"] for r in subset} == set(SPACES)
        assert len({r["session_label"] for r in subset}) == 1
        assert len({r["date"] for r in subset}) == 1
        assert len({r["time"] for r in subset}) == 1

def main():
    rows = load_data()
    validate_data(rows)

    sessions = [
        {
            "id": session,
            "label": next(r["session_label"] for r in rows
                          if r["session_id"] == session)
        }
        for session in range(1, 8)
    ]

    data = {
        "spaces": SPACES,
        "noise_levels": NOISE_LEVELS,
        "sessions": sessions,
        "observations": rows
    }

    OUTPUT.write_text(
        json.dumps(data, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8"
    )

    assert json.loads(OUTPUT.read_text(encoding="utf-8")) == data

    print("All data validation checks passed")
    print("Observations:", len(rows))
    print("Unique observations:", len({r["observation_id"] for r in rows}))
    print("Sessions:", len(sessions))
    print("Observations per space:", dict(Counter(r["space"] for r in rows)))
    print("Noise distribution:", dict(Counter(r["noise_level"] for r in rows)))
    print("Total people count:", sum(r["people_count"] for r in rows))
    print("Generated:", OUTPUT.relative_to(BASE))

if __name__ == "__main__":
    main()
