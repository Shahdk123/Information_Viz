// Single source of truth for filters + selection. Synced to the URL query so a view can be shared/bookmarked.
export const state = { yearMin: 2024, yearMax: 2026, failure: "all", severity: "all", selected: null, topN: 25 };
const subs = [];
export const subscribe = f => subs.push(f);

export function loadFromURL() {
  const p = new URLSearchParams(location.search);
  for (const k of ["yearMin", "yearMax", "topN"]) if (p.has(k) && !isNaN(+p.get(k))) state[k] = +p.get(k);
  for (const k of ["failure", "severity", "selected"]) if (p.has(k)) state[k] = p.get(k);
}
function saveToURL() {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(state)) if (v !== null && v !== "all") p.set(k, v);
  history.replaceState(null, "", p.toString() ? "?" + p : location.pathname);
}
export function update(patch) { Object.assign(state, patch); saveToURL(); subs.forEach(f => f()); }
