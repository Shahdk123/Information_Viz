# Agent Incident Radar

**Who appears in AI agent security incidents?** This page shows publicly reported AI agent security records from 2024 to 2026. Companies are on the left and the failure types they were recorded with are on the right. Both sides are ordered by count. A line joins a company to each failure type it has a record for.

Information Visualization project, NYU Shanghai.
Team:Maissa Bakrari, Shahd Kamal, and Hind Aljaberi

**Live site:** TODO paste the GitHub Pages URL

## Research question
Which companies show up most often in publicly reported AI agent security incidents, which failure types connect them, and how has this changed over time?

## How to use it
- Click a company to select it. Its records open in the panel on the right, and the timeline and bars compare it with everyone else.
- Click a failure type (a square or a bar) to filter all views to that type. Click it again to clear it.
- Hover over a company or a type to see its lines.
- Use the left side to filter by year, failure type, record kind, and severity, or to change how many companies are shown. Reset clears everything.
- There is a dark and a light theme.

## What each view shows
| View | How we show it | Question it answers |
|---|---|---|
| Company and failure-type network | Circle size is records per company. Circle color is the company's most common type. Line width is records of that company and type. | Which companies appear most, and which types connect them? |
| Records per month | Position on a shared time axis. Grey is all records, the highlighted line is the selected company. | How do the counts change over time? |
| Records by failure type | Bar length from zero on one scale. Grey is all, highlight is the selected company. | Which types are biggest, and how does one company differ? |
| Detail panel | A list with date, type, kind, severity, confidence and a source link. | What does a count rest on? |

## Data
We use two Kaggle datasets, both CC BY 4.0:
- AI Agent Security and Real-World Incidents 2024-26: TODO paste Kaggle URL
- AI Agent Cybersecurity Dataset 2026 (only the four incident-style files): TODO paste Kaggle URL

`data/incidents.csv` has 242 records:
- 217 come from the first dataset: 162 incidents and 55 vulnerabilities.
- 25 are research proof-of-concepts from the second dataset. They have a year but no exact date or source link, so they show up in the year filter but not in the monthly timeline.
- 68 records have no company. They stay in the timeline and the bars but not in the network.
- By year: 9 records in 2024, 86 in 2025, and 147 in 2026.

TODO: explain why the second dataset gives 25 records and not the 47 in our proposal (what we removed or deduplicated, with counts).

We take the company from each record's title using the rules in `data/company_aliases.csv`. The `match_pattern` column is a regular expression and `company` is the cleaned name. The rule used is also saved in the `company_rule` column of each record. If a record has more than one attack code (for example `IPI;EXFIL`), it counts once per code in the failure-type views, and the first code is its main type.

## Please read this before drawing conclusions
- These are reported or cataloged records, not real risk or real incident rates.
- Companies that publish detailed post-mortems show up more, so a big circle can mean more visibility, not more danger.
- Most records are from 2026. That may be because of how the sources were built, not only because there were more attacks. 2024 has only 9 records, so its trend is weak.
- A line means a company was recorded with a failure type. It does not mean the incidents were related.
- "Records" mixes incidents, vulnerabilities, and research proofs-of-concept. The Record kind filter separates them.

## Project structure
    index.html            page layout and filters
    css/styles.css        styles
    js/state.js           filters, selected company, theme, constants
    js/summaries.js       applies filters, then computes nodes, links, monthly and type counts
    js/network.js         two-column company and failure-type diagram
    js/timeline.js        records per month
    js/failures.js        bars by failure type
    js/panel.js           record list with source links
    js/main.js            loads data, handles events, redraws all views
    data/incidents.csv    one row per record
    data/company_aliases.csv   company matching rules

How the data flows: we load `incidents.csv`, apply the filters, compute the summaries, and draw the four views. When a filter changes, everything is recomputed and the selected company is kept. Reset clears the selection.

## Run it locally
The page loads a CSV file, so it needs a web server. Opening `index.html` by double-clicking will not work.

    python3 -m http.server
    # then open http://localhost:8000

It uses D3.js v7 from cdnjs. There is no build step.

## AI assistance
We used Claude, an AI assistant, while building this project. It helped us check the project against the instructor's feedback, redo the network as two ordered columns, split the code into the files listed above, and write a first draft of this README.

TODO: add what our team did ourselves (for example: inspecting the data, choosing what to remove, writing the company rules, checking counts by hand against the raw rows).

## License
The code uses the MIT license (see `LICENSE`). The data follows each source's CC BY 4.0 terms, so please credit both Kaggle datasets.
