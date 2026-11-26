// Short introduction of a constituency from its roll profile (window.STATE) and election history (window.HIST).
// Needs common.js, i18n.js, data/map.js, data/state.js, data/history.js.
const INTRO = (() => {
  const ST = window.STATE.acs, H = window.HIST || {}, acs = window.MAP.acs;
  const ids = Object.keys(ST);
  const sum = f => ids.reduce((s, k) => s + f(ST[k]), 0);
  const N = sum(s => s.n);
  const state = { n: N / ids.length, fem: 100 * sum(s => s.g[1]) / N, mus: 100 * sum(s => s.r.M || 0) / N,
    young: 100 * sum(s => s.a[0]) / N, ratio: 1000 * sum(s => s.g[1]) / sum(s => s.g[0]) };
  const musRank = Object.fromEntries(ids.map(k => [k, pct(ST[k].r.M || 0, ST[k].n)]).sort((a, b) => b[1] - a[1]).map(([k], i) => [k, i + 1]));
  const pcSegs = {}; acs.forEach(a => (pcSegs[a.pc] = (pcSegs[a.pc] || 0) + 1));
  const SKIPC = ["Unknown", "Muslim (other/unknown)", "Sikh", "Christian", "Jain"];
  const P = p => L(p, partyName(p));
  const ord = n => L(n + (n % 10 === 1 && n % 100 !== 11 ? "st" : n % 10 === 2 && n % 100 !== 12 ? "nd" : n % 10 === 3 && n % 100 !== 13 ? "rd" : "th"), n + "वाँ");
  const f1 = x => x.toFixed(1) + "%";

  return function intro(n) {
    const a = acs.find(x => x.n === n), s = ST[n], h = H[n];
    if (!a || !s) return "";
    const nm = acName(a).replace(/\s*\((SC|ST|अ\.जा\.)\)\s*$/, ""), dist = distName(a.dist), pc = pcName(a.pc);
    const res = a.reserved && a.reserved !== "None" ? a.reserved : "";
    const out = [];
    // 1. where
    out.push(L(`${nm} (assembly constituency ${n}) is ${res ? `a seat reserved for ${res === "SC" ? "Scheduled Castes" : "Scheduled Tribes"}` : "a general (unreserved) seat"} in ${dist} district, one of the ${pcSegs[a.pc] || 5} assembly segments of the ${pc} Lok Sabha constituency.`,
      `${nm} (विधानसभा क्षेत्र ${n}) ${dist} ज़िले की ${res ? (res === "SC" ? "अनुसूचित जाति के लिए आरक्षित" : "अनुसूचित जनजाति के लिए आरक्षित") : "सामान्य (अनारक्षित)"} सीट है और ${pc} लोकसभा क्षेत्र के ${pcSegs[a.pc] || 5} विधानसभा खंडों में से एक है।`));
    // 2. people
    const fem = pct(s.g[1], s.n), ratio = Math.round(1000 * s.g[1] / s.g[0]), mus = pct(s.r.M || 0, s.n), sikh = pct(s.r.S || 0, s.n), young = pct(s.a[0], s.n);
    const size = s.n > state.n * 1.15 ? L("larger than", "से बड़ा") : s.n < state.n * 0.85 ? L("smaller than", "से छोटा") : L("close to", "के आसपास");
    out.push(L(`The 2027 draft roll lists ${numHi(s.n)} voters in ${fmt(s.booths)} booths, ${size} the state average of ${numHi(Math.round(state.n))}. Women are ${f1(fem)} of voters (${ratio} per 1,000 men; state ${Math.round(state.ratio)}), and ${f1(young)} are aged 18–29 (state ${f1(state.young)}).`,
      `2027 की प्रारूप मतदाता सूची में ${fmt(s.booths)} बूथों में ${numHi(s.n)} मतदाता हैं, जो राज्य औसत ${numHi(Math.round(state.n))} ${size} है। मतदाताओं में ${f1(fem)} महिलाएं हैं (प्रति 1,000 पुरुषों पर ${ratio}; राज्य ${Math.round(state.ratio)}), और ${f1(young)} की आयु 18–29 वर्ष है (राज्य ${f1(state.young)})।`));
    const kind = mus >= 50 ? L("a Muslim-majority seat", "मुस्लिम-बहुल सीट") : mus >= 30 ? L("a seat with a large Muslim minority", "बड़ी मुस्लिम आबादी वाली सीट")
      : mus >= 15 ? L("a seat with a sizeable Muslim minority", "उल्लेखनीय मुस्लिम आबादी वाली सीट") : L("a predominantly Hindu seat", "मुख्यतः हिंदू आबादी वाली सीट");
    let rel = L(`By name-based estimate about ${f1(mus)} of voters are Muslim (${ord(musRank[n])} highest of 403; state ${f1(state.mus)}), making it ${kind}.`,
      `नामों के आधार पर अनुमानतः ${f1(mus)} मतदाता मुस्लिम हैं (403 में ${ord(musRank[n])} सबसे अधिक; राज्य ${f1(state.mus)}), यानी यह ${kind} है।`);
    if (sikh >= 3) rel += " " + L(`Sikhs are about ${f1(sikh)}.`, `सिख लगभग ${f1(sikh)} हैं।`);
    out.push(rel);
    const top = topCastes(s.k, 30, SKIPC).filter(([k]) => !/unspecified/.test(k)).slice(0, 3);
    if (top.length) out.push(L(`The largest caste groups identifiable from surnames are ${top.map(([k, v]) => `${k} (${f1(pct(v, s.n))})`).join(", ")}; caste could not be read for many voters, so these are lower bounds.`,
      `उपनामों से पहचाने जा सकने वाले सबसे बड़े जाति समूह ${top.map(([k, v]) => `${casteName(k)} (${f1(pct(v, s.n))})`).join(", ")} हैं; बहुत से मतदाताओं की जाति पढ़ी नहीं जा सकी, इसलिए ये न्यूनतम आँकड़े हैं।`));
    // 3. elections
    if (h) {
      const yrs = ["2012", "2017", "2022"].filter(y => h.e[y]);
      const one = y => { const [w, p, r, rp, m, approx] = h.e[y];
        const mg = m ? L(` by ${approx ? "about " : ""}${fmt(m)} votes`, ` ${approx ? "लगभग " : ""}${fmt(m)} वोटों से`) : "";
        return L(`in ${y} ${w} (${p}) won${mg} over ${r} (${rp})`, `${y} में ${w} (${P(p)}) ने ${r} (${P(rp)}) को${mg} हराया`); };
      out.push(L(`Election history: ${yrs.map(one).join("; ")}.`, `चुनावी इतिहास: ${yrs.map(one).join("; ")}।`));
      const ps = yrs.map(y => h.e[y][1]);
      let pat = "";
      if (ps.length === 3 && ps.every(p => p === ps[0])) pat = L(`The ${ps[0]} has won all three assembly elections since 2012.`, `${P(ps[0])} ने 2012 से तीनों विधानसभा चुनाव जीते हैं।`);
      else if (ps.length === 3 && ps[1] === ps[2]) pat = L(`The ${ps[2]} has held it since 2017.`, `2017 से यह सीट ${P(ps[2])} के पास है।`);
      else if (ps.length === 3 && new Set(ps).size === 3) pat = L("The seat has changed hands at every election since 2012.", "2012 से हर चुनाव में यह सीट बदली है।");
      else if (ps.length === 3) pat = L(`It went ${ps.join(" → ")} over the three elections.`, `तीन चुनावों में यह ${ps.map(P).join(" → ")} रही।`);
      const close = yrs.filter(y => h.e[y][4] != null && h.e[y][4] < 3000);
      if (close.length) pat += " " + L(`The ${close.join(" and ")} contest${close.length > 1 ? "s were" : " was"} decided by fewer than 3,000 votes.`, `${close.join(" और ")} का मुकाबला 3,000 से कम वोटों से तय हुआ।`);
      const [ld, sc] = h.ls;
      pat += " " + L(`In the 2024 Lok Sabha election the ${ld} led in this segment, with the ${sc} second${ps.length && ps[ps.length - 1] !== ld ? ` — a different party from the 2022 assembly winner` : ""}.`,
        `2024 लोकसभा चुनाव में इस खंड में ${P(ld)} आगे रही और ${P(sc)} दूसरे स्थान पर${ps.length && ps[ps.length - 1] !== ld ? ` — 2022 के विधानसभा विजेता से अलग पार्टी` : ""}।`);
      out.push(pat.trim());
      // booth pattern
      const fy = h.f24 ? ["2024", h.f24] : h.f22 ? ["2022", h.f22] : null;
      if (fy) {
        const best = Object.entries(fy[1][4]).filter(([, r]) => r != null).sort((x, y) => Math.abs(y[1]) - Math.abs(x[1]))[0];
        if (best && Math.abs(best[1]) >= 0.5 && mus >= 5) out.push(L(`At booth level in ${fy[0]}, the ${best[0]} vote ${best[1] > 0 ? "rose" : "fell"} clearly with the Muslim share of booths (r = ${best[1].toFixed(2)}); see Booth-wise Voting Trends.`,
          `${fy[0]} में बूथ स्तर पर ${P(best[0])} का वोट बूथों के मुस्लिम हिस्से के साथ स्पष्ट रूप से ${best[1] > 0 ? "बढ़ा" : "घटा"} (r = ${best[1].toFixed(2)}); बूथवार मतदान रुझान देखें।`));
      }
      if (h.sir) { const [d, f, ad, de] = h.sir;
        out.push(L(`In the 2026 SIR, the final roll added ${fmt(ad)} and deleted ${fmt(de)} names compared with the draft (${numHi(d)} → ${numHi(f)}).`,
          `2026 एसआईआर में अंतिम सूची में प्रारूप की तुलना में ${fmt(ad)} नाम जोड़े और ${fmt(de)} हटाए गए (${numHi(d)} → ${numHi(f)})।`)); }
    }
    return `<div class="card intro notr"><h3>${L("About this constituency", "इस निर्वाचन क्षेत्र के बारे में")}</h3>${out.map(t => `<p>${esc(t)}</p>`).join("")}
      <p class="note" style="margin:0">${L("Generated from the electoral roll and published results; religion and caste are estimates from names.", "मतदाता सूची और प्रकाशित परिणामों से तैयार; धर्म और जाति नामों से अनुमानित हैं।")}</p></div>`;
  };
})();
