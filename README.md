# CS 424: Shared Spaces Visualization

This repository contains my work for CS 424 Assignments 1, 2, 3, and 4. I collected 28 observations across seven sessions in four shared spaces and used the data to explore differences in occupancy, activity, and noise levels.

The project progressed from data collection and visualization design to participant evaluation and the development of an integrated visual analytics interface.

## Assignment Write-ups

- [Assignment 1: Data Collection](data/assignment.md)
- [Assignment 2: Visualization Design](assignment2/assignment2.md)
- [Assignment 3: Interaction and Evaluation](assignment3/assignment3.md)
- [Assignment 4: Findings](assignment-4/README.md)

## Dataset

- `data/shared_spaces.csv` — Original observations collected for Assignment 1.
- `data/processed/shared_spaces_processed.csv` — Processed dataset containing additional session identifiers and labels.

## Tools Used

- Python
- Pandas
- Matplotlib
- Vega-Lite
- JavaScript
- HTML
- CSS
- SVG

## Setup and Reproduction

Python dependencies for the earlier assignments are listed in `requirements.txt`.

```bash
python -m pip install -r requirements.txt
```

## Assignment 2: Visualization Design

For Assignment 2, I explored different visualization approaches and developed an interactive visualization to compare occupancy across spaces and sessions while allowing individual observations to be examined in more detail.

The following scripts are run from the repository root, in order:

```bash
python scripts/prepare_data.py
python scripts/eda.py
python scripts/visualization_alternatives.py
python scripts/build_interactive.py
python scripts/build_iteration1.py
python scripts/build_iteration2.py
```

These scripts prepare the dataset and generate the exploratory plots, visualization alternatives, and interactive HTML files.

The exploratory plots are available in `assignment2/figures/eda/`, while the static visualization alternatives are in `assignment2/figures/alternatives/`.

The interactive versions are:

- [Initial interactive design](https://adhvetha0304.github.io/CS424_Assignment1/assignment2/visualization/alternative_c.html)
- [Iteration 1 — Individual observations](https://adhvetha0304.github.io/CS424_Assignment1/assignment2/visualization/iteration1.html)
- [Iteration 2 — Coordinated overview and details](https://adhvetha0304.github.io/CS424_Assignment1/assignment2/visualization/iteration2.html)

## Assignment 3: Interaction and Evaluation

Assignment 3 compares static and interactive versions of the shared-spaces heatmap using a study with 10 participants.

See the [Assignment 3 report](assignment3/assignment3.md) for the study design, results and limitations.

### Reproducing Assignment 3

From the repository root, run:

```bash
python assignment3/build_static.py
python assignment3/build_interactive.py
python assignment3/build_practice.py
python assignment3/analysis/analyze_results.py
```

To view the visualizations locally, start a server:

```bash
python -m http.server 8000
```

- [Static visualization](http://localhost:8000/assignment3/visualization/static.html)
- [Interactive visualization](http://localhost:8000/assignment3/visualization/interactive.html)

## Assignment 4: Final Visual Analytics Interface and Findings

Assignment 4 combines the earlier visualization designs and evaluation results into a coordinated dashboard for exploring occupancy, noise conditions and changes between observation sessions.

The final interface includes:

- Occupancy heatmap with noise labels.
- Occupancy distributions and summary statistics.
- Coordinated selection and observation details.
- Noise-based highlighting and space focus.
- Interactive session comparison.
- Sensitivity analysis to examine the influence of individual sessions on occupancy averages and rankings.

![Final dashboard](assignment-4/figures/dashboard_overview.png)

The [Assignment 4 report](assignment-4/README.md) includes the final interface, three analytical findings, project evolution, technical challenges, development history and extra credit analysis.

### Running the Final Dashboard

**[Open the live dashboard](https://adhvetha0304.github.io/CS424_Assignment1/assignment-4/index.html)**

The dashboard can be accessed directly through GitHub Pages without installing any packages.

From the repository root, run:

```bash
python assignment-4/build_dashboard.py
python -m http.server 8000 --directory assignment-4
```

For local execution, open `http://localhost:8000` after starting the server.

The Assignment 4 dashboard does not require additional Python packages or external visualization libraries.

### Reproducing the Findings

```bash
python assignment-4/analysis/findings.py
```

To validate the sensitivity analysis with Python and Node.js installed:

```bash
python assignment-4/tests/test_sensitivity.py
```

Additional implementation and testing details are available in [DEVELOPMENT.md](assignment-4/DEVELOPMENT.md).

## Limitations

The dataset contains 28 observations collected across seven sessions, with uneven coverage across dates and times. The visualizations and analytical findings describe these recorded observations rather than general occupancy patterns across all days or times.
