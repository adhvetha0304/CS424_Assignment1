# Development Log

## December 5, 2026 - Data preparation and design

Reviewed the previous assignments and Assignment 3 evaluation results.

The final interface will extend the existing occupancy heatmap with a linked occupancy distribution, session comparison, noise highlighting and observation details.

The processed dataset was copied without changing the original records. A Python script converts the CSV into JSON for the interface and validates observation IDs, session coverage, space coverage, people counts and noise categories.

Validation results:
- 28 unique observations
- 7 sessions
- 4 spaces with 7 observations each
- 20 Quiet, 5 Moderate and 3 Loud observations
- Sum of recorded people counts: 75

The original CSV and its Assignment 4 copy are byte-for-byte identical.

Two pre-existing untracked files outside assignment-4 were identified and left untouched.

No substantive technical challenges have been encountered at this stage.

## Dashboard implementation

Implemented three complementary views using HTML, CSS, JavaScript and SVG:

- Occupancy heatmap with noise labels
- Occupancy distribution with individual observations, medians and ranges
- Two-session comparison with calculated differences

The heatmap design and noise-based session highlighting extend the previous assignments. Native SVG was chosen instead of Vega-Lite for direct control over shared selections and chart rendering without additional dependencies.

All views use the same observation IDs. A shared state object manages observation selection, noise conditions, space focus and comparison sessions.

The comparison view includes all four spaces independently of the noise focus. This allows two complete sessions to be compared while investigating a separate noise condition.

## Technical challenge 1: Overlapping observations

### Problem

During the initial browser inspection, observations with identical people counts partially overlapped in the distribution chart. This made individual observations harder to distinguish and select.

### Initial approach

The original implementation used session order to assign vertical offsets to observations within each space. Although this preserved their horizontal positions, adjacent observations with equal counts could still overlap.

### Alternatives

Horizontal jitter would separate observations but would also visually shift their actual people counts. Aggregating repeated observations into one mark would reduce overlap but make individual selection and contextual details less direct.

### Resolution

Observations are grouped by space and people count. Repeated counts receive deterministic vertical offsets with 14 SVG units between points. The space rows were also given additional vertical room.

The horizontal position still represents the exact recorded people count. Each observation retains its unique ID and remains individually selectable.

### Verification and lessons

The updated distribution was inspected in the browser. Repeated counts were visually separated, and baseline summary statistics remained unchanged.

This showed that point placement affects interaction as well as appearance. For a small dataset, retaining individual observations is useful because their contextual notes can explain differences that aggregate statistics cannot.

The vertical offsets are for separation only and do not encode time or another measured variable.

## Technical challenge 2: Consistent heatmap color encoding

### Problem

The initial heatmap assigned occupancy counts to discrete color shades, but the legend displayed individual numeric values rather than the intervals represented by those shades.

This made the relationship between the legend and the actual encoding less explicit.

### Initial approach

The original color function divided counts into palette positions using a scaled numeric index. The legend was constructed separately using representative values.

### Alternatives

A continuous color scale could represent occupancy intensity, but explicit intervals are easier to interpret for this small integer-valued dataset. Maintaining separate legend thresholds would also introduce the possibility of inconsistencies.

### Resolution

The revised implementation defines a single heatBins array containing the upper bound, label and color for each interval.

Both the heatmap and legend use this array. The intervals are 0, 1-2, 3-5, 6-8, 9-11 and 12-14.

Exact people counts remain visible inside every cell.

### Verification and lessons

JavaScript syntax validation passed. Browser inspection confirmed that the updated legend displayed the intended intervals and that the heatmap retained the correct numeric values.

The main lesson was to derive the legend and visual encoding from the same definition rather than maintaining two separate mappings.

The intervals are based on the observed count range in this dataset.

Both visualization refinements are included in commit d530014.

## Browser verification

The following checks were performed using the running application:

| Test | Observed result |
| --- | --- |
| Initial dashboard | 28 observations, 4 spaces, 7 sessions, mean 2.68 |
| Quiet Gym condition | Sessions 2, 4 and 6 highlighted; 12 observations in focus |
| Conditional mean | 1.92 |
| Heatmap selection | Observation 8 selected in the heatmap and distribution |
| Reverse selection | Observation 11 selected from the distribution and highlighted in the heatmap |
| Selection outside focus | Details updated while the focused observation count remained unchanged |
| Empty noise category | Undefined statistics displayed as a dash |
| No matching sessions | Study Lounge 1 and Loud returned zero observations |
| Reset | Original observation counts and mean restored |
| Session 5 and 6 comparison | Total recorded counts of 19 and 3; change of -16 |
| Revised heatmap legend | Explicit count intervals displayed |
| Revised distribution | Repeated counts visually separated |

Further regression checks are required for individual stacked point selection, comparison session changes and keyboard interaction.

## Reproducible analysis

Created analysis/findings.py to calculate findings independently from the JavaScript interface using the original processed CSV.

The analysis includes:

- Space-level occupancy distributions and sensitivity checks
- Matched comparisons across observation sessions
- Noise category statistics and contextual exceptions
- October 1 session comparisons
- Time-of-day sampling limitations

All analytical assertions passed. Results were saved to analysis/results.json.

The analysis is recorded in commit 8f42648.

## Final manual regression tests

Additional browser tests were performed after the visualization refinements.

| Test | Observed result |
| --- | --- |
| Reverse session comparison | S6 to S5: total count increased from 3 to 19, change +16, percentage change 533.3% |
| Identical session comparison | S5 to S5: all differences zero, percentage change 0.0% |
| Space focus | Gym: 7 observations, 1 space, 7 sessions, mean 3.71 |
| Stacked point selection | Observation 15 selected in the distribution and corresponding S4 Gym cell highlighted |
| Observation details | Two people, Quiet, exercising, treadmill walking |
| Clear selection | Selection removed while Gym focus remained active |
| Keyboard selection | Observation 2 selected using keyboard interaction |
| Final reset | 28 observations, 4 spaces, 7 sessions, mean 2.68 |

The observed results matched the expected results. The manual tests confirmed that selection, filtering, session comparison and reset behavior continued to work after the visualization refinements.

Screenshots were captured during testing.

## Extra Credit: Sensitivity Analysis

Added an interactive leave-one-session-out analysis to examine the robustness of the occupancy findings.

The implementation calculates original and adjusted means, percentage changes, rankings, minimum and maximum adjusted means, and influential sessions. Tied influential sessions are retained. The excluded session is indicated in the heatmap without changing the original dashboard statistics.

During initial browser testing, the new section appeared without populated controls. Opening the dashboard directly through the forwarded port and refreshing resolved the issue.

### Verification

| Test | Result |
| --- | --- |
| JavaScript syntax | Passed |
| S3 exclusion | Gym mean 2.67; change -28.21% |
| S5 exclusion | Common Area mean 4.17; change -25.21% |
| Heatmap coordination | Excluded S5 header outlined in amber |
| Restored baseline | Seven sessions, 28 observations and zero changes |
| Independent mean and percentage calculations | All eight scenarios passed |
| Ranking calculations | All eight scenarios passed |
| Leave-one-session-out ranges | All four spaces passed |
| Influential session calculations | All four spaces passed |
| Screenshot verification | Four valid PNG files |

The JavaScript calculations were compared against independent Python calculations using the same observation dataset. The occupancy ranking remained unchanged across all seven single-session exclusions.

The sensitivity analysis measures robustness within the observed dataset rather than population-level uncertainty.
