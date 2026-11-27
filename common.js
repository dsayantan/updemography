// Shared helpers: colors by entity, number formatting, bar charts, tooltip, theme toggle.
const CAT = [ // caste category: fixed slot order (validated adjacent order), stacked in this order
  ["GEN", "Upper caste", "--s1"], ["OBC", "OBC", "--s2"], ["SC", "SC", "--s3"], ["ST", "ST", "--s4"],
  ["JAIN", "Jain", "--s5"], ["MUS", "Muslim", "--s6"], ["SIKH", "Sikh", "--s7"], ["CHR", "Christian", "--s8"],
  ["AMB", "Ambiguous surname", "--amb"], ["UNK", "Unknown", "--unk"]];
const REL = [["H", "Hindu", "--s1"], ["J", "Jain", "--s5"], ["M", "Muslim", "--s6"], ["S", "Sikh", "--s7"], ["C", "Christian", "--s8"], ["U", "Unknown", "--unk"]];
const PARTY = { BJP: "#f28a1e", SP: "#d1232a", INC: "#18a0e0", BSP: "#2b3f97", RLD: "#0e8a3c", ADS: "#7a3fb8", SBSP: "#d4b300",
  NISHAD: "#e0527e", JDL: "#6f8b2b", "ASP(KR)": "#1d2f6e", AITC: "#1fb14a" };
const AGE = ["18–29", "30–39", "40–59", "60+"];
const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const fmt = n => n == null ? "–" : n.toLocaleString("en-IN");
const pct = (a, b) => b ? (100 * a / b) : 0;
const p1 = x => (Math.round(x * 10) / 10).toFixed(1) + "%";
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const partyBadge = p => p ? `<span class="badge" style="background:${PARTY[p] || "#777"}">${esc(p)}</span>` : "–";

// Horizontal bars: rows = [[label, value, colorVar?]], total for %; shows % and count in tooltip.
function hbars(el, rows, total, color = "--s1") {
  const max = Math.max(...rows.map(r => r[1]), 1);
  el.innerHTML = `<div class="hb">${rows.map(r => `
    <div class="l" title="${esc(r[0])}">${esc(r[0])}</div>
    <div class="t" data-tip="<b>${esc(r[0])}</b>${fmt(r[1])} voters · ${p1(pct(r[1], total))}"><div class="b" style="width:${100 * r[1] / max}%;background:var(${r[2] || color})"></div></div>
    <div class="v">${p1(pct(r[1], total))}</div>`).join("")}</div>`;
}
// One stacked bar with legend. parts = [[key,label,colorVar,value]]
function stacked(el, parts, total, { legend = true, height } = {}) {
  const vis = parts.filter(p => p[3] > 0);
  el.innerHTML = `<div class="stk" ${height ? `style="height:${height}px"` : ""}>${vis.map(p =>
    `<i style="flex:${p[3]};background:var(${p[2]})" data-tip="<b>${esc(p[1])}</b>${fmt(p[3])} · ${p1(pct(p[3], total))}"></i>`).join("")}</div>` +
    (legend ? `<div class="legend">${vis.map(p => `<span><i style="background:var(${p[2]})"></i>${esc(p[1])} ${p1(pct(p[3], total))}</span>`).join("")}</div>` : "");
}
// Tooltip for any element carrying data-tip
(function () {
  const tip = document.createElement("div"); tip.id = "tip"; let own = false; document.addEventListener("DOMContentLoaded", () => document.body.appendChild(tip));
  document.addEventListener("mousemove", e => {
    const t = e.target.closest && e.target.closest("[data-tip]");
    if (!t) { if (own) { tip.style.display = "none"; own = false; } return; } // leave map tooltips (showTip) alone
    own = true; tip.innerHTML = t.dataset.tip; tip.style.display = "block";
    const w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = Math.min(e.clientX + 14, innerWidth - w - 8) + "px";
    tip.style.top = (e.clientY + 14 + h > innerHeight ? e.clientY - h - 10 : e.clientY + 14) + "px";
  });
  window.showTip = (html, x, y) => { own = false; tip.innerHTML = html; tip.style.display = "block";
    const w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = (x + 14 + w > innerWidth - 8 ? Math.max(8, x - w - 14) : x + 14) + "px";
    tip.style.top = Math.max(8, y + 14 + h > innerHeight - 8 ? y - h - 10 : y + 14) + "px"; };
  window.hideTip = () => tip.style.display = "none";
})();
function themeToggle(btn) {
  const root = document.documentElement;
  try { const t = localStorage.getItem("theme"); if (t) root.dataset.theme = t; } catch (e) {}
  btn.onclick = () => {
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
    window.dispatchEvent(new Event("themechange"));
  };
}
// Top castes for a total object (excluding the catch-all buckets)
function topCastes(k, n = 12, skip = ["Unknown"]) {
  return Object.entries(k).filter(([c]) => !skip.includes(c)).sort((a, b) => b[1] - a[1]).slice(0, n);
}
const CASTE_CAT = {}; // filled from data (caste -> category key)
