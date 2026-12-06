export function drawTimeline(all, selected, tip) {
  const svg = d3.select("#timeline"); svg.selectAll("*").remove();
  const { width: w, height: h } = svg.node().getBoundingClientRect(), m = { t: 24, r: 14, b: 24, l: 34 };
  svg.append("text").attr("x", m.l).attr("y", 14).attr("font-size", 12).attr("fill", "currentColor").text("Incidents per year");
  const x = d3.scalePoint(all.map(d => d.year), [m.l, w - m.r]).padding(.3);
  const y = d3.scaleLinear([0, Math.max(1, d3.max(all, d => d.n))], [h - m.b, m.t]).nice();
  svg.append("g").attr("class", "axis").attr("transform", `translate(0,${h - m.b})`).call(d3.axisBottom(x));
  svg.append("g").attr("class", "axis").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4));
  const line = d3.line().x(d => x(d.year)).y(d => y(d.n));
  const draw = (data, c) => {
    svg.append("path").datum(data).attr("fill", "none").attr("stroke", c).attr("stroke-width", 2.5).attr("d", line);
    svg.selectAll(null).data(data).join("circle").attr("cx", d => x(d.year)).attr("cy", d => y(d.n)).attr("r", 4).attr("fill", c)
      .on("mousemove", (e, d) => tip.show(e, `${d.year}: ${d.n}`)).on("mouseleave", tip.hide);
  };
  draw(all, "#aab2bd"); if (selected) draw(selected, "#ff6f61");
}
