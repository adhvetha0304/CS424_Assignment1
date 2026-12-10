import json
import math
import subprocess
from pathlib import Path
from statistics import mean

root = Path(__file__).resolve().parents[1]
data = json.loads((root / "data/observations.json").read_text())
code = (root / "app.js").read_text().rstrip()

assert code.endswith("init();")
code = code[:-len("init();")]

script = code + "\ndata = " + json.dumps(data) + ";\n" + """
const scenarios = [0, ...data.sessions.map(s => s.id)].map(id => {
    state.excludedSession = id;
    return {excluded: id, rows: sensitivityResults()};
});

console.log(JSON.stringify({
    scenarios,
    robustness: robustnessResults()
}));
"""

actual = json.loads(subprocess.check_output(
    ["node", "-"], input=script, text=True
))

spaces = data["spaces"]
observations = data["observations"]
sessions = [s["id"] for s in data["sessions"]]

def averages(excluded):
    return {
        space: mean(
            r["people_count"] for r in observations
            if r["space"] == space and r["session_id"] != excluded
        )
        for space in spaces
    }

def ranks(values):
    return {
        space: 1 + sum(v > values[space] for v in values.values())
        for space in spaces
    }

def check(a, b):
    assert math.isclose(a, b, abs_tol=1e-9), (a, b)

baseline = averages(0)
original_ranks = ranks(baseline)

assert len(actual["scenarios"]) == len(sessions) + 1
assert {s["excluded"] for s in actual["scenarios"]} == {0, *sessions}

for scenario in actual["scenarios"]:
    excluded = scenario["excluded"]
    expected = averages(excluded)
    expected_ranks = ranks(expected)

    assert len(scenario["rows"]) == len(spaces)
    assert {r["space"] for r in scenario["rows"]} == set(spaces)

    for row in scenario["rows"]:
        space = row["space"]
        change = expected[space] - baseline[space]

        check(row["original"], baseline[space])
        check(row["adjusted"], expected[space])
        check(row["change"], change)
        check(row["percent"], change / baseline[space] * 100)

        assert row["originalRank"] == original_ranks[space]
        assert row["adjustedRank"] == expected_ranks[space]

    label = f"Exclude S{excluded}" if excluded else "All sessions"
    print(f"PASS: {label} | Rankings:",
          "Unchanged" if expected_ranks == original_ranks else "Changed")

assert len(actual["robustness"]) == len(spaces)
assert {r["space"] for r in actual["robustness"]} == set(spaces)

for row in actual["robustness"]:
    space = row["space"]
    values = {s: averages(s)[space] for s in sessions}
    changes = {s: abs(v - baseline[space]) for s, v in values.items()}
    maximum = max(changes.values())

    influential = [
        s for s, v in changes.items()
        if math.isclose(v, maximum, abs_tol=1e-9)
    ]

    check(row["minimum"], min(values.values()))
    check(row["maximum"], max(values.values()))
    check(row["maxInfluence"], maximum)
    assert sorted(row["influentialSessions"]) == sorted(influential)

    print(f"PASS: {space} | "
          f"Range: {min(values.values()):.2f}-{max(values.values()):.2f} | "
          f"Influential: {influential}")

print("\nAll sensitivity analysis checks passed")
