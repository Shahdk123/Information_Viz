import { state, update, subscribe, loadFromURL } from "./state.js";
import { filterRows, networkData, yearlyCounts, failureCounts } from "./summaries.js";
import { drawNetwork, initColor, color } from "./network.js";
import { drawTimeline } from "./timeline.js";
import { drawFailures } from "./failures.js";
import { drawPanel } from "./panel.js";
import { drawParty, partyCounts, partyCategories } from "./responsibility.js";
import { SHORT, SEVERITIES } from "./labels.js";

const tipEl = document.getElementById("tip");
const tip = { show(e, t) { tipEl.textContent = t; tipEl.style.opacity = 1; tipEl.style.left = e.clientX + 12 + "px"; tipEl.style.top = e.clientY + 12 + "px"; },
              hide() { tipEl.style.opacity = 0; } };

const data = (await d3.csv("data/incidents.csv", d => ({ ...d, year: +d.year, has_exact_date: d.has_exact_date === "True",
  types: (d.all_types || "").split(";").filter(Boolean) })));
const years = d3.range(d3.min(data, d => d.year), d3.max(data, d => d.year) + 1);
const codes = [...new Set(data.flatMap(d => d.types))].sort((a, b) => d3.ascending(SHORT[a], SHORT[b]));
initColor(codes);
const partyCats = partyCategories(data);
Object.assign(state, { yearMin: years[0], yearMax: years.at(-1) });
loadFromURL();   // restore shared filter state from the URL, then validate it
state.yearMin = Math.max(years[0], state.yearMin); state.yearMax = Math.min(years.at(-1), state.yearMax);
if (state.failure !== "all" && !codes.includes(state.failure)) state.failure = "all";
if (state.severity !== "all" && !SEVERITIES.includes(state.severity)) state.severity = "all";

const fill = (id, opts, val) => d3.select(id).selectAll("option").data(opts).join("option")
  .attr("value", d => d.v).text(d => d.t).property("selected", d => d.v === val);
const yo = years.map(y => ({ v: y, t: y }));
fill("#yearMin", yo, state.yearMin); fill("#yearMax", yo, state.yearMax);
fill("#failure", [{ v: "all", t: "All failure types" }, ...codes.map(c => ({ v: c, t: SHORT[c] || c }))], state.failure);
fill("#severity", [{ v: "all", t: "All levels" }, ...SEVERITIES.map(s => ({ v: s, t: s }))], state.severity);
d3.select("#topN").property("value", state.topN); d3.select("#topNOut").text(state.topN);
d3.select("#legend").selectAll("span").data(codes).join("span").html(d => `<i style="background:${color(d)}"></i>${SHORT[d] || d}`);

const on = (id, key, f = v => v) => d3.select(id).on("change", e => update({ [key]: f(e.target.value) }));
on("#yearMin", "yearMin", Number); on("#yearMax", "yearMax", Number); on("#failure", "failure"); on("#severity", "severity");
d3.select("#topN").on("input", e => { d3.select("#topNOut").text(e.target.value); update({ topN: +e.target.value }); });
d3.select("#reset").on("click", () => {
  d3.select("#yearMin").property("value", years[0]); d3.select("#yearMax").property("value", years.at(-1));
  d3.select("#failure").property("value", "all"); d3.select("#severity").property("value", "all");
  update({ yearMin: years[0], yearMax: years.at(-1), failure: "all", severity: "all", selected: null });
});

function render() {
  const rows = filterRows(data, state);
  if (state.selected && !rows.some(d => d.company === state.selected)) state.selected = null; // selection no longer in view
  const sel = state.selected ? rows.filter(d => d.company === state.selected) : null;
  const named = rows.filter(d => d.company).length;
  d3.select("#coverage").text(`${rows.length} incidents in view; ${rows.length - named} name no company and appear only in the timeline and failure chart. ` +
    `${rows.filter(d => !d.has_exact_date).length} research records have a year but no exact date.`);
  drawNetwork(networkData(rows, state.topN), tip);
  drawTimeline(yearlyCounts(rows, years), sel && yearlyCounts(sel, years), tip);
  drawFailures(failureCounts(rows, codes), sel && failureCounts(sel, codes), tip);
  drawParty(partyCounts(rows, partyCats), sel && partyCounts(sel, partyCats), tip);
  drawPanel(rows, state.selected);
}
subscribe(render); render();
addEventListener("resize", render);

// Self-check: unfiltered browser counts must equal the preprocessing script's nodes.json (see console).
fetch("data/nodes.json").then(r => r.json()).then(n => {
  const mine = d3.rollup(data.filter(d => d.company), v => v.length, d => d.company);
  const bad = n.companies.filter(c => mine.get(c.company) !== c.incident_count);
  console.log(bad.length ? "COUNT MISMATCH vs nodes.json" : `Counts match nodes.json (${n.companies.length} companies)`, bad);
});
