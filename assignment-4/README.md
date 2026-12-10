# Assignment 4: Findings

## Shared Spaces: Occupancy, Noise and Activity

CS 424 - Visualization & Visual Analytics

## Project Overview

This project explores how four shared spaces are used and how occupancy, noise and activity vary across observation sessions. The dataset contains 28 observations collected across Study Lounge 1, Study Lounge 2, the Gym and the Common Area over seven sessions.

In Assignments 1-3, I collected the data, explored different visualization designs and evaluated static and interactive visualizations with participants. For Assignment 4, I combined these ideas into an interactive interface that allows users to compare spaces, explore noise conditions and investigate changes between sessions.

My main goal was to understand whether the observed patterns were consistent across sessions and what contextual information could help explain them.

## Running the Application

**[Open the live dashboard](https://adhvetha0304.github.io/CS424_Assignment1/assignment-4/index.html)**

The dashboard can be accessed directly through GitHub Pages without installing any packages.

The application uses Python, HTML, CSS, JavaScript and SVG. Python 3 and a modern browser are required. No additional packages need to be installed.

From the root of the repository, run:

```bash
python assignment-4/build_dashboard.py
python -m http.server 8000 --directory assignment-4
```

For local execution, open `http://localhost:8000` after starting the server.

For GitHub Codespaces, use:

```bash
python -m http.server 8000 --bind 0.0.0.0 --directory assignment-4
```

Open port 8000 from the Ports tab.

To reproduce the numerical findings, run:

```bash
python assignment-4/analysis/findings.py
```

The calculated results are saved in [analysis/results.json](analysis/results.json).

## Task 1: Final Visual Analytics Interface

The core interface includes three complementary visualizations that use the same dataset, with an additional sensitivity analysis described in the extra credit section.

![Dashboard overview](figures/dashboard_overview.png)

*Figure 1. Dashboard showing all 28 observations.*

### Visualizations

**Occupancy heatmap:** Each row represents a space and each column represents a session. Blue color intensity represents people count, with exact values displayed inside the cells. Noise categories are shown using colored labels. This view helps identify patterns across spaces and sessions.

**Occupancy distribution:** Each point represents an observation, with horizontal position showing people count and color showing noise level. Diamonds represent medians and horizontal lines represent ranges. Repeated counts are stacked vertically to prevent overlap. A table provides the sample size, mean, median and range for each space.

![Occupancy distribution](figures/occupancy_distribution.png)

*Figure 2. Occupancy distributions across the four spaces.*

**Session comparison:** This is a new feature beyond Assignment 3. Users can select any two sessions and compare their people counts using grouped bars, numerical differences, totals and percentage changes. The selected sessions are marked A and B in the heatmap.

The heatmap preserves session context, the distribution shows differences and variability across spaces, and the comparison chart supports direct comparisons between sessions.

### Coordinated Interactions

| Interaction | Behavior |
| --- | --- |
| Observation selection | Highlights the same observation across the applicable charts and updates the details panel. |
| Noise highlighting | Highlights observations in sessions where the reference space meets the selected noise condition. |
| Space focus | Emphasizes the selected space and updates the focused statistics. |
| Session comparison | Updates the comparison chart and the A/B indicators in the heatmap. |
| Details on demand | Shows the selected observation's date, time, count, noise, activity and contextual notes. |
| Clear selection and reset | Clears an individual selection or restores the default interface. |

For example, selecting Quiet as the Gym's noise condition highlights S2, S4 and S6 across all four spaces. Selecting the Common Area observation in S2 then highlights the corresponding point in the distribution and displays its details.

![Coordinated interaction](figures/linked_interaction..png)

*Figure 3. Quiet Gym sessions with the Common Area observation in S2 selected.*

All charts share observation IDs and interaction state. The comparison chart includes all four spaces independently of the noise focus so that complete sessions can still be compared.

### Improvements Based on Assignment 3

Assignment 3 involved 10 participants and 40 task records. Both visualization conditions achieved 100% accuracy, but completion times differed.

| Task | Static mean time (s) | Interactive mean time (s) |
| --- | ---: | ---: |
| Task A | 52.2 | 30.7 |
| Task B | 17.8 | 20.8 |
| Overall | 35.0 | 25.75 |

Based on the evaluation, the final interface includes three main improvements:

1. **Direct noise labels:** Some participants found switching between the heatmap and reference table inconvenient. Noise categories are now displayed directly inside each cell, reducing the need to look elsewhere for this information.
2. **Session comparison:** The interactive condition was faster for Task A but did not show the same advantage for Task B. I added a comparison chart to make occupancy comparisons more direct and reduce manual calculations.
3. **Clearer controls:** Some participants needed time to become familiar with the interface. Short instructions, labeled controls and a visible selection status were added to make the interactions easier to understand.

I retained noise highlighting because the evaluation suggested that it was useful for conditional comparisons. However, learning effects and participant differences influenced the results. Since I did not conduct another user study, I cannot conclude that the final interface improves completion times.

Previous interface: [Assignment 3 interactive visualization](https://adhvetha0304.github.io/CS424_Assignment1/assignment3/visualization/interactive.html).

## Task 2: Findings

### Finding 1: Higher occupancy in the Common Area and Gym was not entirely driven by peak observations

**Question:** Were the Common Area and Gym generally more occupied during the recorded sessions, or were their higher averages mainly caused by unusually busy observations?

**Process:** I compared the heatmap, distribution chart, medians and mean counts with all observations included. I then used the analysis script to calculate the means after removing each space's maximum observation. I also removed S5 from all four spaces to examine the effect of excluding the session with the event-related observation.

| Space | Mean | Median | Range | Empty sessions |
| --- | ---: | ---: | --- | ---: |
| Study Lounge 1 | 0.43 | 0 | 0-1 | 4 |
| Study Lounge 2 | 1.00 | 1 | 0-2 | 3 |
| Gym | 3.71 | 3 | 0-10 | 1 |
| Common Area | 5.57 | 5 | 1-14 | 0 |

The Common Area had the highest mean and median, followed by the Gym. It also had a higher count than the Gym in five of seven sessions, an equal count in one session and a lower count in one session.

To check the influence of peak observations, I calculated the following:

| Space | Original mean | Without maximum | Without S5 |
| --- | ---: | ---: | ---: |
| Study Lounge 1 | 0.43 | 0.33 | 0.50 |
| Study Lounge 2 | 1.00 | 0.83 | 1.17 |
| Gym | 3.71 | 2.67 | 3.50 |
| Common Area | 5.57 | 4.17 | 4.17 |

The ordering of the four spaces remained unchanged in both comparisons.

**Interpretation:** The higher recorded usage of the Common Area and Gym was not entirely explained by their busiest observations. Figure 2 shows the original distributions, and the sensitivity calculations can be reproduced using [findings.py](analysis/findings.py).

**Limitations:** The spaces have different purposes and may have different capacities. A higher people count does not necessarily indicate greater crowding. Removing each space's maximum can also remove different sessions, which is why I included the matched S5 exclusion. These results describe the seven observed sessions rather than typical long-term usage.

### Finding 2: Similar people counts can have different noise conditions

**Question:** Does noise increase with occupancy, or can similar people counts be associated with different noise levels?

**Process:** I examined the noise statistics with all observations included. I then focused on the Gym and selected the two distribution points representing two people to compare their noise classifications and contextual notes.

![Noise statistics](figures/noise_statistics.png)

*Figure 4. People count statistics by noise category.*

| Noise | Observations | Mean count | Median | Range |
| --- | ---: | ---: | ---: | --- |
| Quiet | 20 | 1.10 | 1 | 0-4 |
| Moderate | 5 | 4.20 | 5 | 2-5 |
| Loud | 3 | 10.67 | 10 | 8-14 |

Higher people counts were generally associated with louder noise levels. However, the Quiet and Moderate ranges overlapped.

Two Gym observations showed an interesting difference:

| Session | People count | Noise | Context |
| --- | ---: | --- | --- |
| S4 | 2 | Quiet | Treadmill walking |
| S7 | 2 | Moderate | Background gym music; weekend |

![Quiet Gym observation](figures/gym_quiet.png)

*Figure 5. Gym observation 15 with two people and Quiet noise.*

![Moderate Gym observation](figures/gym_moderate.png)

*Figure 6. Gym observation 25 with two people and Moderate noise.*

Both observations had the same people count and general activity category but different noise classifications.

I also selected Quiet as the Gym's noise condition. Across the three matching sessions, the Gym had a mean count of 1.67 while the Common Area had a mean of 4.33. The Common Area in S2 was Loud, with eight people playing table tennis and pool, as shown in Figure 3.

**Interpretation:** People count alone does not fully explain noise. Background sound and activity may also matter. Additionally, a Quiet condition in one space does not necessarily mean that other spaces are quiet.

**Limitations:** Noise was recorded using observational categories rather than measured in decibels. There were only three Loud observations, and all study lounge observations were Quiet. The data therefore cannot establish the independent effects of occupancy, activity or background music on noise.

### Finding 3: The October 1 occupancy decrease was concentrated in the Common Area and Gym

**Question:** Did occupancy change equally across all four spaces between the two October 1 observations?

**Process:** I selected S5 at 6 PM as the reference session and S6 at 9 PM as the comparison session. I examined the grouped bars, calculated differences and contextual notes for both sessions.

![Session comparison](figures/session_comparison.png)

*Figure 7. Comparison of the two October 1 sessions.*

| Space | 6 PM | 9 PM | Change |
| --- | ---: | ---: | ---: |
| Study Lounge 1 | 0 | 1 | +1 |
| Study Lounge 2 | 0 | 1 | +1 |
| Gym | 5 | 0 | -5 |
| Common Area | 14 | 1 | -13 |
| Total recorded count | 19 | 3 | -16 |

Percentage change = (3 - 19) / 19 x 100 = -84.2%

The combined recorded count decreased from 19 to 3. The Common Area and Gym together accounted for a decrease of 18, while both study lounges gained one person.

The S5 notes mention an event and people coming and going in the Common Area. The S6 notes mention heavy rain, an empty Gym and one person reading in the Common Area.

**Interpretation:** Occupancy did not change equally across the four spaces. The largest decreases occurred in the Common Area and Gym.

**Limitations:** The event, weather and time of day may help explain the difference, but the observations cannot establish causality. Since the sessions were recorded at separate times, I also cannot determine whether individuals moved between spaces or left the building.

### Question the Dataset Could Not Resolve

Is the Gym generally busier in the morning than in the evening?

| Time period | Sessions | Mean Gym count |
| --- | ---: | ---: |
| Morning | 1 | 10.00 |
| Afternoon | 1 | 2.00 |
| Evening | 5 | 2.80 |

The highest Gym count occurred during the morning session. However, there was only one morning observation compared with five evening observations.

Although the morning count was higher, there is not enough evidence to conclude that the Gym is typically busier in the morning. More repeated and balanced observations across different times and days would be needed.

All three findings and the sampling statistics can be reproduced using [findings.py](analysis/findings.py) and [results.json](analysis/results.json).

## Task 3: Project Evolution

### Assignment 1: Data Collection

I initially wanted to understand how shared spaces were used and how occupancy and environmental conditions varied. I collected people counts, noise categories, activities and contextual notes.

The data collection made me realize that people counts alone were not enough to explain how a space was being used. The notes became useful for understanding unusual observations. The small sample and uneven observation schedule also limited the questions I could answer.

[Assignment 1 report](../data/assignment.md)

### Assignment 2: Visualization Design

I explored different designs, including occupancy distributions, session comparisons and relationships between occupancy, noise and activity.

![Earlier distribution design](../assignment2/figures/alternatives/alternative_a_distribution.png)

*Figure 8. Distribution design from Assignment 2.*

The distribution was useful for comparing spaces, but the heatmap preserved session information more clearly.

![Earlier heatmap](../assignment2/figures/iterations/iteration2.png)

*Figure 9. Heatmap iteration from Assignment 2.*

For the final interface, I combined these ideas instead of choosing only one design.

[Assignment 2 report and design iterations](../assignment2/assignment2.md)

### Assignment 3: Evaluation

The evaluation showed that interaction was more helpful for some tasks than others. The interactive condition was faster for the noise-constrained task but not for the occupancy comparison task.

![Task completion times](../assignment3/analysis/task_type_times.png)

*Figure 10. Completion times by task and condition.*

Participant variation and learning effects also influenced the results. Based on this evaluation, I kept noise highlighting, added direct noise labels and developed a separate comparison view.

[Assignment 3 evaluation report](../assignment3/assignment3.md)

### Assignment 4: Integrated Exploration

The final assignment brought the earlier designs into one coordinated interface.

My questions also became more specific. Instead of only identifying the busiest space, I investigated whether the occupancy rankings remained after removing peak observations. I also examined cases where the same people count was associated with different noise conditions.

The final findings showed why both numerical summaries and individual contextual notes are important when exploring this dataset.

## Task 4: Development Process and Individual Contributions

### Implementation

The final application uses native SVG and JavaScript instead of Vega-Lite. This allows direct control over mark placement and coordinated selections without external visualization libraries.

The original processed CSV was preserved and converted to JSON using a Python script. Each observation has a unique ID that connects the charts and details panel. A shared state object manages selections, noise conditions, space focus and comparison sessions.

### Technical Challenge 1: Overlapping Distribution Points

The initial distribution used vertical offsets based on session order. During browser inspection, some observations with identical counts still overlapped, making individual selection difficult.

Horizontal jitter was an alternative, but it would move points away from their actual people counts. Combining repeated observations into one mark would make individual contextual notes harder to access.

The revised implementation groups observations by space and people count and separates repeated values vertically by 14 SVG units. This preserves their horizontal positions while improving readability. The vertical offsets do not represent another data attribute.

The revised chart was inspected in the browser, and individual selection of the two Gym observations with a count of two was verified.

This helped me understand how mark placement can affect both the readability and interaction of a visualization.

### Technical Challenge 2: Heatmap Color and Legend Consistency

The initial heatmap used discrete color shades, but the legend displayed representative values instead of the actual count intervals.

A continuous scale was considered, but discrete intervals were retained because the dataset contains a small range of integer counts.

The revised implementation uses one array to define the interval boundaries, colors and labels for both the chart and legend.

The intervals are 0, 1-2, 3-5, 6-8, 9-11 and 12-14. Exact counts remain visible inside each cell.

JavaScript syntax validation and browser inspection confirmed that the updated mapping displayed correctly.

I learned that keeping the legend and encoding definitions together reduces inconsistencies.

Both refinements are recorded in [commit d530014](https://github.com/adhvetha0304/CS424_Assignment1/commit/d530014). Additional details about the development process are available in [DEVELOPMENT.md](DEVELOPMENT.md).

### Testing

| Test | Observed result |
| --- | --- |
| Dataset validation | 28 unique observations across seven sessions |
| Quiet Gym condition | Three matching sessions and 12 observations |
| Linked selection | Corresponding observation highlighted across views |
| Selection outside focus | Details updated without changing focused statistics |
| Repeated count selection | Individual Gym observations selected correctly |
| Gym focus | Seven observations, mean 3.71 |
| Empty condition | Zero observations and undefined statistics displayed correctly |
| Reverse comparison | Change +16, percentage change 533.3% |
| Identical sessions | Zero differences |
| Clear selection | Focus retained |
| Reset | Default statistics restored |

![Empty focus test](figures/empty_focus.png)

*Figure 11. Zero matching observations when selecting Loud for Study Lounge 1.*

The numerical results were also checked independently using the Python analysis script. These were manual browser tests and data validation checks, not a second participant evaluation.

### Individual Contributions

This is an individual project. My contributions included data collection, visualization design, participant evaluation, dashboard development, data analysis, application testing and project documentation.

The main stages of development are documented through the following Git commits.

| Commit | Contribution |
| --- | --- |
| [c601f14](https://github.com/adhvetha0304/CS424_Assignment1/commit/c601f14) | Data preparation and validation |
| [d530014](https://github.com/adhvetha0304/CS424_Assignment1/commit/d530014) | Dashboard and coordinated interactions |
| [8f42648](https://github.com/adhvetha0304/CS424_Assignment1/commit/8f42648) | Reproducible findings |
| [babd309](https://github.com/adhvetha0304/CS424_Assignment1/commit/babd309) | Technical challenges and testing |
| [77292f1](https://github.com/adhvetha0304/CS424_Assignment1/commit/77292f1) | Screenshots and regression results |
| [9533ffa](https://github.com/adhvetha0304/CS424_Assignment1/commit/9533ffa) | Final report and project evolution |
| [422be30](https://github.com/adhvetha0304/CS424_Assignment1/commit/422be30) | Interactive sensitivity analysis and validation |

### Project Files

| File | Purpose |
| --- | --- |
| [index.html](index.html) | Application structure |
| [styles.css](styles.css) | Interface styling |
| [app.js](app.js) | Visualizations and interactions |
| [build_dashboard.py](build_dashboard.py) | Data preparation and validation |
| [Processed CSV](data/shared_spaces_processed.csv) | Processed observation records |
| [observations.json](data/observations.json) | Application data |
| [findings.py](analysis/findings.py) | Reproducible analysis |
| [results.json](analysis/results.json) | Numerical results |
| [figures](figures/) | Supporting screenshots |
| [DEVELOPMENT.md](DEVELOPMENT.md) | Development process and testing |
| [test_sensitivity.py](tests/test_sensitivity.py) | Sensitivity validation |

## Extra Credit: Interactive Sensitivity Analysis

To investigate Finding 1 further, I added an interactive sensitivity analysis that examines how individual observation sessions affect average occupancy and space rankings.

Users can exclude any one of the seven sessions using a dropdown. The interface recalculates the mean people count for each space and displays the original and adjusted means, absolute and percentage changes, and changes in rankings. The excluded session is outlined in amber in the heatmap.

![Sensitivity analysis excluding S5](figures/sensitivity_s5.png)

*Figure 12. Occupancy comparison after excluding the October 1 evening event session.*

Excluding S5 reduces the Common Area mean from 5.57 to 4.17, a decrease of 25.21%. However, the Common Area remains the highest-ranked space.

![Sensitivity analysis excluding S3](figures/sensitivity_s3.png)

*Figure 13. Occupancy comparison after excluding the September 29 morning session.*

Excluding S3 reduces the Gym mean from 3.71 to 2.67, a decrease of 28.21%.

### Leave-One-Session-Out Analysis

The interface also calculates the results of excluding each session separately and identifies the sessions with the greatest absolute influence on each space's mean.

| Space | Lowest mean | Highest mean | Most influential sessions |
| --- | ---: | ---: | --- |
| Study Lounge 1 | 0.33 | 0.50 | S1, S4, S6 |
| Study Lounge 2 | 0.83 | 1.17 | S1, S2, S3, S4, S5, S7 |
| Gym | 2.67 | 4.33 | S3 |
| Common Area | 4.17 | 6.33 | S5 |

The ranking remained unchanged across all seven individual session exclusions. This provides additional evidence that the original occupancy ranking was not dependent on a single observation session.

![Linked heatmap indicator](figures/sensitivity_linked.png)

*Figure 14. The dashed amber outline identifies the excluded session in the heatmap.*

The sensitivity analysis is independent of the noise and space focus controls so that all four spaces are compared using the same set of sessions. Users can restore the original results without changing the dataset.

The calculations were validated by comparing the JavaScript results with independent Python calculations for all eight scenarios, including the original baseline. All mean, percentage change, ranking and influence checks passed.

Additional verification: [Restored baseline](figures/sensitivity_reset.png).

To reproduce the sensitivity validation with Python and Node.js installed, run `python assignment-4/tests/test_sensitivity.py`.

**Limitations:** This analysis evaluates the influence of removing one observed session at a time. It does not provide confidence intervals, establish statistical significance or account for multiple simultaneous exclusions. The limited sampling schedule still prevents conclusions about long-term occupancy patterns.

## Conclusion

This project helped me move from collecting and visualizing data to investigating patterns using coordinated visualizations.

The findings showed that the Common Area and Gym had higher recorded usage even after removing peak observations, similar occupancy levels could have different noise conditions, and occupancy changes were not uniform across spaces.

The final interface supports these comparisons while preserving access to individual observations. More balanced sampling, capacity information and direct noise measurements would help answer the remaining questions.
