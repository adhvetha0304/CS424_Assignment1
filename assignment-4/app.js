const $ = id => document.getElementById(id);

const colors = {
    blue: "#93B5E8",
    lavender: "#C4B5E8",
    mint: "#A8DCC8",
    gold: "#F2D58A",
    coral: "#E7A39A",
    slate: "#5D7092",
    selection: "#4F46A5",
    grid: "#E2E8F0"
};

const noiseColors = {
    Quiet: colors.mint,
    Moderate: colors.gold,
    Loud: colors.coral
};

let data;

const state = {
    selected: null,
    noiseSpace: "Gym",
    noiseLevel: "All",
    focusSpace: "All",
    sessionA: 5,
    sessionB: 6,
    excludedSession: 0
};

function mean(values) {
    return values.length
        ? values.reduce((a, b) => a + b, 0) / values.length
        : null;
}

function median(values) {
    if (!values.length) return null;
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2
        ? sorted[mid]
        : (sorted[mid - 1] + sorted[mid]) / 2;
}

function format(value) {
    return value === null ? "—" : value.toFixed(2);
}

function signed(value) {
    return value > 0 ? `+${value}` : String(value);
}

function escapeText(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function matchingSessions() {
    if (state.noiseLevel === "All") {
        return new Set(data.sessions.map(s => s.id));
    }

    return new Set(data.observations.filter(row =>
        row.space === state.noiseSpace &&
        row.noise_level === state.noiseLevel
    ).map(row => row.session_id));
}

function activeRows() {
    const sessions = matchingSessions();

    return data.observations.filter(row =>
        sessions.has(row.session_id) &&
        (state.focusSpace === "All" || row.space === state.focusSpace)
    );
}

function isActive(row) {
    return matchingSessions().has(row.session_id) &&
        (state.focusSpace === "All" || row.space === state.focusSpace);
}

function opacity(row) {
    if (row.observation_id === state.selected) return 1;
    return isActive(row) ? 1 : 0.24;
}

const heatBins = [
    {max: 0, label: "0", color: "#F1F5F9"},
    {max: 2, label: "1–2", color: "#DFEAF9"},
    {max: 5, label: "3–5", color: "#BDD3F1"},
    {max: 8, label: "6–8", color: "#93B5E8"},
    {max: 11, label: "9–11", color: "#648DC5"},
    {max: 14, label: "12–14", color: "#365D96"}
];

function heatColor(value) {
    return (heatBins.find(bin => value <= bin.max) ||
        heatBins[heatBins.length - 1]).color;
}

function svg(width, height, content) {
    return `<svg viewBox="0 0 ${width} ${height}"
        xmlns="http://www.w3.org/2000/svg">${content}</svg>`;
}

function text(x, y, value, size = 13, anchor = "start", weight = "normal") {
    return `<text x="${x}" y="${y}" font-size="${size}"
        text-anchor="${anchor}" font-weight="${weight}">
        ${escapeText(value)}</text>`;
}

function tooltip(row) {
    return escapeText(
        `${row.space} | ${row.session_label} | ` +
        `${row.people_count} people | ${row.noise_level}`
    );
}

function markAttributes(row) {
    const selected = row.observation_id === state.selected;

    return `class="mark${selected ? " selected" : ""}"
        data-observation="${row.observation_id}"
        tabindex="0" role="button"
        aria-pressed="${selected}"
        aria-label="${tooltip(row)}"`;
}

function populateSelect(id, options, value) {
    $(id).innerHTML = options.map(option =>
        `<option value="${escapeText(option.value)}">
        ${escapeText(option.label)}</option>`
    ).join("");

    $(id).value = value;
}

function setupControls() {
    const spaces = data.spaces.map(space => ({
        value: space,
        label: space
    }));

    const sessions = data.sessions.map(session => ({
        value: session.id,
        label: session.label
    }));

    populateSelect("noise-space", spaces, state.noiseSpace);

    populateSelect("noise-level", [
        {value: "All", label: "All noise levels"},
        ...data.noise_levels.map(level => ({
            value: level,
            label: level
        }))
    ], state.noiseLevel);

    populateSelect("focus-space", [
        {value: "All", label: "All spaces"},
        ...spaces
    ], state.focusSpace);

    populateSelect("session-a", sessions, state.sessionA);
    populateSelect("session-b", sessions, state.sessionB);

    $("noise-space").onchange = event => {
        state.noiseSpace = event.target.value;
        state.selected = null;
        render();
    };

    $("noise-level").onchange = event => {
        state.noiseLevel = event.target.value;
        state.selected = null;
        render();
    };

    $("focus-space").onchange = event => {
        state.focusSpace = event.target.value;
        state.selected = null;
        render();
    };

    $("session-a").onchange = event => {
        state.sessionA = Number(event.target.value);
        render();
    };

    $("session-b").onchange = event => {
        state.sessionB = Number(event.target.value);
        render();
    };


    populateSelect("exclude-session", [
        {value: 0, label: "Include all sessions"},
        ...sessions
    ], state.excludedSession);

    $("exclude-session").onchange = event => {
        state.excludedSession = Number(event.target.value);
        render();
    };

    $("reset-sensitivity").onclick = () => {
        state.excludedSession = 0;
        $("exclude-session").value = 0;
        render();
    };

    $("clear-selection").onclick = () => {
        state.selected = null;
        render();
    };

    $("reset").onclick = () => {
        Object.assign(state, {
            selected: null,
            noiseSpace: "Gym",
            noiseLevel: "All",
            focusSpace: "All",
            sessionA: 5,
            sessionB: 6,
            excludedSession: 0
        });

        setupControls();
        render();
    };
}

function bindMarks(id) {
    $(id).querySelectorAll("[data-observation]").forEach(mark => {
        const select = () => {
            state.selected = Number(mark.dataset.observation);
            render();
        };

        mark.addEventListener("click", select);

        mark.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                select();
            }
        });
    });
}

function renderSummary() {
    const rows = activeRows();
    const sessions = matchingSessions();

    $("observation-count").textContent = rows.length;
    $("space-count").textContent = new Set(rows.map(r => r.space)).size;
    $("session-count").textContent = new Set(rows.map(r => r.session_id)).size;
    $("mean-count").textContent = format(mean(rows.map(r => r.people_count)));

    let status = state.noiseLevel === "All"
        ? "All noise conditions"
        : `${state.noiseSpace}: ${state.noiseLevel}`;

    status += ` | ${sessions.size} of 7 matching sessions`;
    status += ` | ${rows.length} of 28 observations in focus`;

    if (state.focusSpace !== "All") {
        status += ` | Focus: ${state.focusSpace}`;
    }

    if (state.selected !== null) {
        status += ` | Selected observation: ${state.selected}`;
    }

    $("selection-status").textContent = status;
}

function renderHeatmap() {
    const left = 160;
    const top = 58;
    const cellWidth = 118;
    const cellHeight = 72;
    const sessions = matchingSessions();

    let content = "";

    data.sessions.forEach((session, i) => {
        const x = left + i * cellWidth;
        const row = data.observations.find(r =>
            r.session_id === session.id
        );

        const compared = session.id === state.sessionA ||
            session.id === state.sessionB;

        content += `<rect x="${x + 3}" y="4" width="${cellWidth - 6}"
            height="48" rx="5"
            fill="${compared ? "#E9E3F6" : "#F1F5F9"}"
            opacity="${sessions.has(session.id) ? 1 : 0.45}"/>`;

        content += text(x + cellWidth / 2, 19,
            `S${session.id} · ${row.date.slice(5)}`, 13, "middle", "bold");

        content += text(x + cellWidth / 2, 37,
            row.time, 11, "middle");

        if (session.id === state.excludedSession) {
            content += `<rect x="${x + 3}" y="4"
                width="${cellWidth - 6}" height="48"
                rx="5" fill="none" stroke="#B45309"
                stroke-width="2.5" stroke-dasharray="5 3"/>`;
        }

        if (session.id === state.sessionA) {
            content += text(x + 11, 50, "A", 10, "start", "bold");
        }

        if (session.id === state.sessionB) {
            content += text(x + cellWidth - 11, 50, "B", 10, "end", "bold");
        }
    });

    data.spaces.forEach((space, i) => {
        content += text(5, top + i * cellHeight + 38,
            space, 13, "start", "bold");
    });

    data.observations.forEach(row => {
        const x = left + (row.session_id - 1) * cellWidth;
        const y = top + data.spaces.indexOf(row.space) * cellHeight;
        const selected = row.observation_id === state.selected;

        content += `<g opacity="${opacity(row)}">`;

        content += `<rect ${markAttributes(row)}
            x="${x + 3}" y="${y + 3}"
            width="${cellWidth - 6}" height="${cellHeight - 6}"
            rx="5" fill="${heatColor(row.people_count)}"
            stroke="${selected ? colors.selection : "#DCE5EF"}"
            stroke-width="${selected ? 3 : 1}">
            <title>${tooltip(row)}</title></rect>`;

        content += `<g pointer-events="none">`;

        content += `<text x="${x + cellWidth / 2}" y="${y + 27}"
            text-anchor="middle" font-size="21" font-weight="bold"
            style="fill:${row.people_count >= 12 ? "#FFFFFF" : "#334155"}">
            ${row.people_count}</text>`;

        content += `<rect x="${x + 19}" y="${y + 38}"
            width="${cellWidth - 38}" height="21" rx="4"
            fill="${noiseColors[row.noise_level]}"/>`;

        content += text(x + cellWidth / 2, y + 53,
            row.noise_level, 11, "middle");

        content += "</g></g>";
    });

    $("heatmap").innerHTML = svg(995, 355, content);

    $("heatmap-legend").innerHTML =
        heatBins.map(bin =>
            `<span class="legend-item">
                <span class="swatch" style="background:${bin.color}"></span>
                ${bin.label}
            </span>`
        ).join("") +
        `<span>People count · A/B = comparison sessions</span>` +
        `<span>Muted cells = outside current focus</span>
        <span>Dashed amber header = sensitivity exclusion</span>`;

    bindMarks("heatmap");
}

function renderDistribution() {
    const left = 140;
    const right = 600;
    const top = 50;
    const rowHeight = 82;
    const x = value => left + value / 14 * (right - left);

    let content = "";

    for (let value = 0; value <= 14; value += 2) {
        content += `<line x1="${x(value)}" y1="15"
            x2="${x(value)}" y2="345"
            stroke="${colors.grid}"/>`;

        content += text(x(value), 365, value, 11, "middle");
    }

    data.spaces.forEach((space, i) => {
        const y = top + i * rowHeight;
        const rows = data.observations.filter(r => r.space === space);
        const focused = activeRows().filter(r => r.space === space);
        const values = focused.map(r => r.people_count);

        content += text(3, y + 4, space, 12);

        if (values.length) {
            content += `<line x1="${x(Math.min(...values))}" y1="${y}"
                x2="${x(Math.max(...values))}" y2="${y}"
                stroke="${colors.slate}" stroke-width="3"/>`;

            const middle = x(median(values));

            content += `<path d="M ${middle} ${y - 9}
                L ${middle + 6} ${y}
                L ${middle} ${y + 9}
                L ${middle - 6} ${y} Z"
                fill="${colors.slate}" opacity="0.8"/>`;
        }

        rows.forEach(row => {
            const group = rows.filter(r =>
                r.people_count === row.people_count
            );

            const position = group.findIndex(r =>
                r.observation_id === row.observation_id
            );

            const cy = y + (position - (group.length - 1) / 2) * 14;
            const selected = row.observation_id === state.selected;

            content += `<circle ${markAttributes(row)}
                cx="${x(row.people_count)}" cy="${cy}"
                r="${selected ? 6.5 : 5}"
                fill="${noiseColors[row.noise_level]}"
                stroke="${selected ? colors.selection : colors.slate}"
                stroke-width="${selected ? 3 : 1}"
                opacity="${opacity(row)}">
                <title>${tooltip(row)}</title></circle>`;
        });
    });

    content += text(370, 386, "People count", 12, "middle");

    $("distribution").innerHTML = svg(620, 398, content) +
        `<div class="legend">
            ${data.noise_levels.map(level =>
                `<span class="legend-item">
                    <span class="swatch"
                    style="background:${noiseColors[level]}"></span>
                    ${level}
                </span>`
            ).join("")}
            <span>Diamond = median</span>
            <span>Line = range</span><span>Repeated counts stacked vertically</span>
        </div>`;

    bindMarks("distribution");
}

function renderTable(id, headers, rows) {
    $(id).innerHTML = `<div class="table-wrap"><table>
        <thead><tr>${headers.map(header =>
            `<th scope="col">${escapeText(header)}</th>`
        ).join("")}</tr></thead>
        <tbody>${rows.map(row =>
            `<tr>${row.map(value =>
                `<td>${escapeText(value)}</td>`
            ).join("")}</tr>`
        ).join("")}</tbody></table></div>`;
}

function renderSpaceStatistics() {
    const rows = activeRows();

    renderTable("space-statistics",
        ["Space", "n", "Mean", "Median", "Range"],
        data.spaces.map(space => {
            const values = rows.filter(r => r.space === space)
                .map(r => r.people_count);

            return [
                space,
                values.length,
                format(mean(values)),
                format(median(values)),
                values.length
                    ? `${Math.min(...values)}–${Math.max(...values)}`
                    : "—"
            ];
        })
    );
}

function renderDetails() {
    const row = data.observations.find(r =>
        r.observation_id === state.selected
    );

    $("clear-selection").disabled = !row;

    if (!row) {
        $("details").innerHTML =
            "<p>Select a heatmap cell or distribution point.</p>";
        return;
    }

    const fields = [
        ["Space", row.space],
        ["Session", row.session_label],
        ["Day", row.day_of_week],
        ["Time period", row.time_period],
        ["People count", row.people_count],
        ["Noise", row.noise_level],
        ["Activity", row.main_activity]
    ];

    $("details").innerHTML = `<dl>${fields.map(([label, value]) =>
        `<dt>${escapeText(label)}</dt><dd>${escapeText(value)}</dd>`
    ).join("")}</dl>
    <div class="notes">
        <strong>Context notes</strong>
        <p>${escapeText(row.context_notes || "No additional notes recorded.")}</p>
    </div>
    <p>${isActive(row) ? "Within current focus." : "Outside current focus."}</p>`;
}

function comparisonRows() {
    return data.spaces.map(space => {
        const a = data.observations.find(r =>
            r.space === space && r.session_id === state.sessionA
        );

        const b = data.observations.find(r =>
            r.space === space && r.session_id === state.sessionB
        );

        return {space, a, b, change: b.people_count - a.people_count};
    });
}

function renderComparison() {
    const rows = comparisonRows();
    const left = 155;
    const scale = 39;

    let content = "";

    for (let value = 0; value <= 14; value += 2) {
        const x = left + value * scale;

        content += `<line x1="${x}" y1="15"
            x2="${x}" y2="234" stroke="${colors.grid}"/>`;

        content += text(x, 253, value, 12, "middle");
    }

    content += text(775, 12, "Change B − A", 12, "middle", "bold");

    rows.forEach((row, i) => {
        const y = 24 + i * 54;

        content += text(4, y + 22, row.space, 13);

        [row.a, row.b].forEach((observation, j) => {
            const barY = y + j * 21;
            const selected = observation.observation_id === state.selected;

            content += `<rect ${markAttributes(observation)}
                x="${left}" y="${barY}"
                width="${Math.max(3, observation.people_count * scale)}"
                height="16" rx="3"
                fill="${j === 0 ? colors.blue : colors.lavender}"
                stroke="${selected ? colors.selection : "none"}"
                stroke-width="${selected ? 3 : 0}">
                <title>${tooltip(observation)}</title></rect>`;

            content += text(
                left + observation.people_count * scale + 7,
                barY + 12, observation.people_count, 12
            );
        });

        content += text(775, y + 23,
            signed(row.change), 15, "middle", "bold");
    });

    content += text(430, 273, "People count", 12, "middle");

    $("comparison").innerHTML = svg(850, 285, content) +
        `<div class="legend">
            <span class="legend-item">
                <span class="swatch" style="background:${colors.blue}"></span>
                A: ${escapeText(data.sessions.find(s => s.id === state.sessionA).label)}
            </span>
            <span class="legend-item">
                <span class="swatch" style="background:${colors.lavender}"></span>
                B: ${escapeText(data.sessions.find(s => s.id === state.sessionB).label)}
            </span>
        </div>`;

    const totalA = rows.reduce((sum, row) => sum + row.a.people_count, 0);
    const totalB = rows.reduce((sum, row) => sum + row.b.people_count, 0);

    renderTable("comparison-summary",
        ["Space", `S${state.sessionA}`, `S${state.sessionB}`, "Change B − A"],
        [
            ...rows.map(row => [
                row.space,
                row.a.people_count,
                row.b.people_count,
                signed(row.change)
            ]),
            ["Total recorded count", totalA, totalB, signed(totalB - totalA)]
        ]
    );

    $("comparison-summary").insertAdjacentHTML("beforeend",
        `<p class="description" style="margin-top:12px">
            ${totalA
                ? `Percentage change: ${((totalB - totalA) / totalA * 100).toFixed(1)}%.`
                : "Percentage change is undefined because the reference total is zero."}
            Comparison includes all four spaces independently of the noise focus.
        </p>`
    );

    bindMarks("comparison");
}

function renderNoiseStatistics() {
    const rows = activeRows();

    renderTable("noise-statistics",
        ["Noise level", "Observations", "Mean count", "Median", "Range"],
        data.noise_levels.map(level => {
            const values = rows.filter(r => r.noise_level === level)
                .map(r => r.people_count);

            return [
                level,
                values.length,
                format(mean(values)),
                format(median(values)),
                values.length
                    ? `${Math.min(...values)}–${Math.max(...values)}`
                    : "—"
            ];
        })
    );
}


function spaceMeans(excludedSession = 0) {
    return data.spaces.map(space => {
        const values = data.observations.filter(row =>
            row.space === space &&
            row.session_id !== excludedSession
        ).map(row => row.people_count);

        return {
            space,
            n: values.length,
            mean: mean(values)
        };
    });
}

function rankedSpaces(rows) {
    const sorted = [...rows].sort((a, b) => b.mean - a.mean);

    return sorted.map((row, i) => ({
        ...row,
        rank: sorted.findIndex(r =>
            Math.abs(r.mean - row.mean) < 1e-10
        ) + 1
    }));
}

function sensitivityResults() {
    const original = rankedSpaces(spaceMeans());
    const adjusted = rankedSpaces(spaceMeans(state.excludedSession));

    return data.spaces.map(space => {
        const a = original.find(row => row.space === space);
        const b = adjusted.find(row => row.space === space);
        const change = b.mean - a.mean;

        return {
            space,
            original: a.mean,
            adjusted: b.mean,
            change,
            percent: a.mean ? change / a.mean * 100 : null,
            originalRank: a.rank,
            adjustedRank: b.rank
        };
    });
}

function robustnessResults() {
    const original = spaceMeans();

    const scenarios = data.sessions.map(session => ({
        id: session.id,
        rows: spaceMeans(session.id)
    }));

    return data.spaces.map(space => {
        const baseline = original.find(r => r.space === space).mean;

        const values = scenarios.map(scenario => {
            const value = scenario.rows.find(r => r.space === space).mean;

            return {
                session: scenario.id,
                mean: value,
                change: value - baseline
            };
        });

        const maxInfluence = Math.max(
            ...values.map(row => Math.abs(row.change))
        );

        const influential = values.filter(row =>
            Math.abs(Math.abs(row.change) - maxInfluence) < 1e-10
        );

        return {
            space,
            minimum: Math.min(...values.map(row => row.mean)),
            maximum: Math.max(...values.map(row => row.mean)),
            influentialSessions: influential.map(row => row.session),
            maxInfluence
        };
    });
}

function signedDecimal(value) {
    if (value === null) return "—";
    if (Math.abs(value) < 1e-10) return "0.00";
    return `${value > 0 ? "+" : ""}${value.toFixed(2)}`;
}

function renderSensitivity() {
    const rows = sensitivityResults();
    const robustness = robustnessResults();
    const excluded = state.excludedSession;

    const includedCount = data.sessions.length - (excluded ? 1 : 0);

    const rankingChanged = rows.some(row =>
        row.originalRank !== row.adjustedRank
    );

    $("sensitivity-status").textContent =
        `${includedCount} of ${data.sessions.length} sessions included` +
        ` | ${includedCount * data.spaces.length} observations` +
        ` | Space rankings: ${rankingChanged ? "Changed" : "Unchanged"}` +
        (excluded ? ` | Excluded: S${excluded}` : "");

    const left = 155;
    const right = 690;
    const maximum = Math.max(
        ...rows.map(row => row.original),
        ...robustness.map(row => row.maximum)
    );

    const limit = Math.ceil(maximum);
    const x = value => left + value / limit * (right - left);

    let content = "";

    for (let value = 0; value <= limit; value++) {
        content += `<line x1="${x(value)}" y1="15"
            x2="${x(value)}" y2="234" stroke="${colors.grid}"/>`;

        content += text(x(value), 253, value, 12, "middle");
    }

    rows.forEach((row, i) => {
        const y = 24 + i * 54;

        content += text(4, y + 22, row.space, 13);

        [row.original, row.adjusted].forEach((value, j) => {
            const barY = y + j * 21;

            content += `<rect x="${left}" y="${barY}"
                width="${Math.max(0, x(value) - left)}"
                height="16" rx="3"
                fill="${j === 0 ? colors.blue : colors.lavender}">
                <title>${escapeText(row.space)}: ${value.toFixed(2)}</title>
                </rect>`;

            content += text(x(value) + 7, barY + 12,
                value.toFixed(2), 12);
        });
    });

    content += text(420, 273, "Mean people count", 12, "middle");

    $("sensitivity-chart").innerHTML = svg(770, 285, content) +
        `<div class="legend">
            <span class="legend-item">
                <span class="swatch" style="background:${colors.blue}"></span>
                Original mean
            </span>
            <span class="legend-item">
                <span class="swatch" style="background:${colors.lavender}"></span>
                Adjusted mean
            </span>
        </div>`;

    renderTable("sensitivity-summary",
        ["Space", "Original mean", "Adjusted mean",
         "Change", "Change (%)", "Rank"],
        rows.map(row => [
            row.space,
            format(row.original),
            format(row.adjusted),
            signedDecimal(row.change),
            row.percent === null
                ? "—"
                : `${signedDecimal(row.percent)}%`,
            `${row.originalRank} → ${row.adjustedRank}`
        ])
    );

    renderTable("sensitivity-robustness",
        ["Space", "Lowest mean", "Highest mean",
         "Most influential session", "Maximum absolute change"],
        robustness.map(row => [
            row.space,
            format(row.minimum),
            format(row.maximum),
            row.influentialSessions.map(id => `S${id}`).join(", "),
            format(row.maxInfluence)
        ])
    );
}

function render() {
    renderSummary();
    renderHeatmap();
    renderDistribution();
    renderSpaceStatistics();
    renderDetails();
    renderComparison();
    renderNoiseStatistics();
    renderSensitivity();
}

async function init() {
    try {
        const response = await fetch("data/observations.json");

        if (!response.ok) {
            throw new Error(`Data request failed: ${response.status}`);
        }

        data = await response.json();
        setupControls();
        render();
    } catch (error) {
        $("error").hidden = false;
        $("error").textContent = error.message;
        console.error(error);
    }
}

init();
