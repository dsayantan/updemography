// Map hover details and district view, shared by the three maps.
// State view: name, district and the headline numbers. District view (a district chosen, or zoomed in): fuller detail,
// and every constituency is labelled on the map. Needs common.js, i18n.js, data/map.js; uses data/history.js and
// data/state.js when the page loads them.
const MT = (() => {
  const H = () => window.HIST || {};
  const bare = a => acName(a).replace(/\s*\((SC|ST|अ\.जा\.)\)\s*$/, "");
  const P = p => p ? partyBadge(p) : "–";
  const row = (k, v) => `<div class="tr"><span>${k}</span><span>${v}</span></div>`;

  function head(a, deep) {
    const res = a.reserved && a.reserved !== "None" ? L(`${a.reserved}-reserved`, a.reserved === "SC" ? "अ.जा. आरक्षित" : "अ.ज.जा. आरक्षित") : "";
    const sub = [L(`${a.dist} district`, `${distName(a.dist)} ज़िला`)];
    if (deep) sub.push(L(`${a.pc} Lok Sabha`, `${pcName(a.pc)} लोकसभा`)), res && sub.push(res);
    return `<b>${a.n} · ${esc(bare(a))}</b><span class="sec">${esc(sub.join(" · "))}</span>`;
  }
  // Election lines. 2022 and LS 2024 always; margins, runner-up and 2012/2017 in district view.
  function elect(a, deep) {
    const h = H()[a.n];
    if (!deep) return row("2022", P(a.ae2022.party)) + row(L("LS 2024", "लोस 2024"), P(a.ls2024.leader));
    const e22 = h && h.e["2022"];
    const mg = e22 && e22[4] ? L(` by ${e22[5] ? "~" : ""}${fmt(e22[4])}`, ` ${e22[5] ? "~" : ""}${fmt(e22[4])} से`) : "";
    let out = row("2022", `${P(a.ae2022.party)} ${esc(a.ae2022.winner || "")}<span class="muted">${esc(mg)}${a.ae2022.runner_party ? L(" over ", ", हारी: ") : ""}</span>${a.ae2022.runner_party ? P(a.ae2022.runner_party) : ""}`);
    out += row(L("LS 2024", "लोस 2024"), `${P(a.ls2024.leader)} <span class="muted">${L("led, then", "आगे, फिर")}</span> ${P(a.ls2024.second)}`);
    return out + past(a);
  }
  function past(a) {
    const h = H()[a.n], ys = h ? ["2017", "2012"].filter(y => h.e[y]) : [];
    return ys.length ? row(L("Earlier", "पहले"), ys.map(y => `${y} ${P(h.e[y][1])}`).join(" ")) : "";
  }
  // Electoral-roll profile (only where data/state.js is loaded).
  function roll(n, deep) {
    const s = window.STATE && window.STATE.acs[n]; if (!s) return "";
    const mus = pct(s.r.M || 0, s.n);
    if (!deep) return row(L("Voters", "मतदाता"), `${numHi(s.n)} · ${L("Muslim", "मुस्लिम")} ${p1(mus)}`);
    const top = topCastes(s.k, 12, ["Unknown", "Muslim (other/unknown)"]).filter(([k]) => !/unspecified/.test(k)).slice(0, 3);
    return row(L("Voters 2027", "मतदाता 2027"), `${numHi(s.n)} ${L("in", "—")} ${fmt(s.booths)} ${L("booths", "बूथ")}`)
      + row(L("Women · 18–29", "महिलाएं · 18–29"), `${p1(pct(s.g[1], s.n))} · ${p1(pct(s.a[0], s.n))}`)
      + row(L("Muslim · Sikh", "मुस्लिम · सिख"), `${p1(mus)} · ${p1(pct(s.r.S || 0, s.n))}`)
      + (top.length ? row(L("Top castes", "प्रमुख जातियाँ"), top.map(([k, v]) => `${esc(casteName(k))} ${p1(pct(v, s.n))}`).join(", ")) : "");
  }
  function sir(n) {
    const h = H()[n]; if (!h || !h.sir) return "";
    const [d, f, ad, de] = h.sir;
    return row(L("SIR 2026", "एसआईआर 2026"), `+${fmt(ad)} / −${fmt(de)} <span class="muted">(${numHi(d)} → ${numHi(f)})</span>`);
  }
  // Full tooltip: head, the page's own lines (extra), then the shared lines.
  function tip(a, deep, extra = "", { rollRows = true, sirRow = true, electRows = true } = {}) {
    return `<div class="notr mt">${head(a, deep)}${extra}${deep && rollRows ? roll(a.n, deep) : ""}${electRows ? elect(a, deep) : ""}${deep && sirRow ? sir(a.n) : ""}
      ${deep ? "" : `<div class="muted hint">${L("Choose a district for more detail", "अधिक जानकारी के लिए ज़िला चुनें")}</div>`}</div>`;
  }

  // District view: zoom the map to the district and label its constituencies.
  const NS = "http://www.w3.org/2000/svg";
  // Roomiest point inside a constituency (approximate pole of inaccessibility on a grid) and its clearance.
  function inner(p) {
    const b = p.getBBox(), N = 16, ins = [], outs = [];
    for (let i = -1; i <= N; i++) for (let j = -1; j <= N; j++) {
      const x = b.x + (i + .5) * b.width / N, y = b.y + (j + .5) * b.height / N;
      (i >= 0 && j >= 0 && i < N && j < N && p.isPointInFill(new DOMPoint(x, y)) ? ins : outs).push([x, y]);
    }
    let best = [b.x + b.width / 2, b.y + b.height / 2, Math.min(b.width, b.height) / 4];
    ins.forEach(([x, y]) => { const d = Math.min(...outs.map(([u, v]) => Math.hypot(u - x, v - y))); if (d > best[2]) best = [x, y, d]; });
    return best;
  }
  function labels(g, paths, list) {
    g.querySelectorAll("g.lbl").forEach(x => x.remove());
    if (!list.length) return;
    const lg = document.createElementNS(NS, "g"); lg.setAttribute("class", "lbl");
    const base = bbox(paths, list)[2] / 42;
    list.forEach(a => {
      const [x, y, clear] = inner(paths[a.n]), name = bare(a), t = document.createElementNS(NS, "text");
      const fit = 2.6 * clear / (name.length * 0.55);
      t.setAttribute("x", x); t.setAttribute("y", y); t.style.fontSize = Math.min(base, Math.max(base * 0.6, fit)) + "px";
      t.textContent = name; lg.appendChild(t);
    });
    g.appendChild(lg);
  }
  const raise = g => { const lg = g.querySelector("g.lbl"); if (lg) g.appendChild(lg); };
  function bbox(paths, list) {
    const bb = list.map(a => paths[a.n].getBBox()), pad = 20;
    const x0 = Math.min(...bb.map(b => b.x)), y0 = Math.min(...bb.map(b => b.y));
    const x1 = Math.max(...bb.map(b => b.x + b.width)), y1 = Math.max(...bb.map(b => b.y + b.height));
    return [x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad];
  }
  // For maps without their own zoom: show the district (or the whole state) and label it.
  function district(svg, g, paths, dist) {
    const M = window.MAP, list = dist ? M.acs.filter(a => a.dist === dist) : [];
    const vb = list.length ? bbox(paths, list) : [0, 0, M.w, M.h];
    svg.setAttribute("viewBox", vb.join(" ")); labels(g, paths, list);
  }
  document.head.insertAdjacentHTML("beforeend", `<style>
#tip .mt .tr{display:grid;grid-template-columns:auto 1fr;gap:8px;margin-top:3px;align-items:baseline}
#tip .mt .tr>span:first-child{color:var(--text-secondary);white-space:nowrap}
#tip .mt .sec{display:block;color:var(--text-secondary);margin-bottom:3px}
#tip .mt .hint{margin-top:5px;font-size:11px}
#tip .mt .badge{font-size:11px;padding:0 6px}
svg g.lbl{pointer-events:none}
svg g.lbl text{text-anchor:middle;dominant-baseline:middle;font-weight:650;fill:var(--text-primary);
  paint-order:stroke;stroke:var(--surface-1);stroke-width:.25em;stroke-linejoin:round}
</style>`);
  return { tip, past, labels, raise, bbox, district };
})();
