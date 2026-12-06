// Responsibility-party chart: incidents per value of PARTY_FIELD, grey = all companies in view, coral = selected company.
// The dataset has no "who is at fault" field, so this uses ai_involvement (confirmed / disputed / unverified / not-applicable).
// To chart another field (e.g. "real_harm_confirmed", "kind"), change PARTY_FIELD and PARTY_TITLE.
export const PARTY_FIELD = "ai_involvement";
export const PARTY_TITLE = "AI involvement in the incident";
const EMPTY = "not recorded";
const key = d => (d[PARTY_FIELD] === "" || d[PARTY_FIELD] == null) ? EMPTY : String(d[PARTY_FIELD]);

export const partyCounts = (rows, cats) => cats.map(c => ({ cat: c, n: rows.filter(d => key(d) === c).length }));
export const partyCategories = data => [...new Set(data.map(key))].sort();

export function drawParty(all, selected, tip) {
  const svg = d3.select("#party"); svg.selectAll("*").remove();
  const { width: w, height: h } = svg.node().getBoundingClientRect(), m = { t: 24, r: 14, b: 8, l: 100 };
  svg.append("text").attr("x", 8).attr("y", 14).attr("font-size", 12).attr("fill", "currentColor").text(PARTY_TITLE);
  const data = [...all].sort((a, b) => b.n - a.n);
  const y = d3.scaleBand(data.map(d => d.cat), [m.t, h - m.b]).padding(.25);
  const x = d3.scaleLinear([0, Math.max(1, d3.max(data, d => d.n))], [m.l, w - m.r]);
  svg.append("g").attr("class", "axis").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).tickSize(0)).select(".domain").remove();
  svg.selectAll("rect.a").data(data).join("rect").attr("x", m.l).attr("y", d => y(d.cat)).attr("height", y.bandwidth())
    .attr("width", d => x(d.n) - m.l).attr("fill", "#aab2bd")
    .on("mousemove", (e, d) => tip.show(e, `${d.cat}: ${d.n} (all companies in view)`)).on("mouseleave", tip.hide);
  if (selected) svg.selectAll("rect.s").data(selected.filter(d => d.n > 0)).join("rect").attr("x", m.l)
    .attr("y", d => y(d.cat) + y.bandwidth() * .25).attr("height", y.bandwidth() * .5).attr("width", d => x(d.n) - m.l).attr("fill", "#ff6f61")
    .on("mousemove", (e, d) => tip.show(e, `${d.cat}: ${d.n} (selected company)`)).on("mouseleave", tip.hide);
}
