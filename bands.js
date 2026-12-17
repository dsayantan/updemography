// Page chooser: five illustrated bands (Booth Atlas, Booth-wise Voting Trends, SIR 2026, Notices, Claims and objections), current page highlighted.
// bands(el, current) renders; bandsAC(n) points the links at constituency n.
const BANDS = [
  { id: "atlas", href: "index.html", cls: "atl", k: "Demography · 2027 roll", t: "Booth Atlas",
    d: "Religion, caste, sex and age of voters in every constituency and booth.",
    dh: "हर क्षेत्र और बूथ के मतदाताओं का धर्म, जाति, लिंग और आयु।",
    svg: `<path d="M8 16l24-8 26 8 30-8v50l-30 8-26-8-24 8z" fill="#fff" opacity=".95"/>
      <path d="M32 8v50M58 16v50" stroke="#1baf7a" stroke-width="1.5" opacity=".5"/>
      <path d="M14 40c8-6 14 4 22-2s12-10 20-4 12 2 18-2" fill="none" stroke="#9ec5f4" stroke-width="3"/>
      <g fill="#0e5e5a"><circle cx="22" cy="28" r="4"/><circle cx="46" cy="24" r="4"/><circle cx="72" cy="30" r="4"/></g>
      <path d="M58 6c-7 0-12 5-12 11 0 9 12 20 12 20s12-11 12-20c0-6-5-11-12-11z" fill="#e34948" stroke="#fff" stroke-width="2"/>
      <circle cx="58" cy="17" r="4.5" fill="#fff"/>` },
  { id: "f20", href: "form20.html", cls: "f20", k: "Form 20 · 2022 & 2024", t: "Booth-wise Voting Trends",
    d: "How every booth voted, side by side with its religion, caste, sex and age mix.",
    dh: "हर बूथ ने कैसे वोट दिया — उसके धर्म, जाति, लिंग और आयु के साथ।",
    svg: `<rect x="60" y="40" width="9" height="26" rx="2" fill="#fff" opacity=".45"/><rect x="72" y="28" width="9" height="38" rx="2" fill="#fff" opacity=".65"/><rect x="84" y="12" width="9" height="54" rx="2" fill="#fff" opacity=".9"/>
      <rect x="21" y="6" width="20" height="27" rx="2" fill="#fff" transform="rotate(-8 31 20)"/>
      <path d="M25 19l4 5 8-10" fill="none" stroke="#6250d6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" transform="rotate(-8 31 20)"/>
      <rect x="6" y="32" width="50" height="34" rx="4" fill="#fff"/><rect x="17" y="31" width="28" height="5" rx="2" fill="#2e1f6b"/>
      <rect x="14" y="46" width="34" height="9" rx="2" fill="#8a7cf0" opacity=".55"/>` },
  { id: "sir", href: "sir.html", cls: "sir", k: "SIR 2026 · draft → final", t: "Who was added, who was deleted",
    d: "The 2026 revision of the voter list, seat by seat: additions and deletions by sex, age and religion.",
    dh: "2026 मतदाता सूची पुनरीक्षण, सीटवार: लिंग, आयु और धर्म के अनुसार जोड़े और हटाए गए नाम।",
    svg: `<rect x="10" y="6" width="46" height="60" rx="4" fill="#fff"/>
      <g fill="#256abf" opacity=".8"><circle cx="19" cy="18" r="4"/><circle cx="19" cy="32" r="4"/><circle cx="19" cy="46" r="4"/></g>
      <g fill="#9ec5f4"><rect x="27" y="15" width="22" height="3" rx="1.5"/><rect x="27" y="20" width="15" height="3" rx="1.5"/><rect x="27" y="29" width="22" height="3" rx="1.5"/>
      <rect x="27" y="34" width="15" height="3" rx="1.5"/><rect x="27" y="43" width="22" height="3" rx="1.5"/><rect x="27" y="48" width="15" height="3" rx="1.5"/></g>
      <path d="M14 33h38" stroke="#e34948" stroke-width="2.5"/>
      <circle cx="70" cy="22" r="13" fill="#1baf7a" stroke="#fff" stroke-width="2.5"/><path d="M70 15v14M63 22h14" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="74" cy="52" r="13" fill="#e34948" stroke="#fff" stroke-width="2.5"/><path d="M67 52h14" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>` },
  { id: "stat", href: "statutory.html", cls: "stat", k: "Forms 9–11B · Oct 2025 – Dec 2026", t: "Claims and objections",
    d: "Every application to add a name and every objection, seat by seat: who objected, to whom, and what happened.",
    dh: "हर सीट पर नाम जोड़ने के आवेदन और आपत्तियाँ: किसने आपत्ति की, किस पर, और क्या हुआ।",
    svg: `<rect x="8" y="8" width="44" height="56" rx="4" fill="#fff"/>
      <g fill="#f3b38f"><rect x="15" y="17" width="30" height="3" rx="1.5"/><rect x="15" y="25" width="24" height="3" rx="1.5"/><rect x="15" y="33" width="30" height="3" rx="1.5"/><rect x="15" y="41" width="20" height="3" rx="1.5"/></g>
      <circle cx="68" cy="24" r="13" fill="#1baf7a" stroke="#fff" stroke-width="2.5"/><path d="M68 17v14M61 24h14" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="72" cy="52" r="13" fill="#e34948" stroke="#fff" stroke-width="2.5"/><path d="M72 45v9" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/><circle cx="72" cy="59" r="1.8" fill="#fff"/>` },
  { id: "notice", href: "notices.html", cls: "ntc", k: "SIR 2026 · notices", t: "Who was served a notice",
    d: "Voters served an SIR notice, seat by seat: how many, why, and their sex, age and religion.",
    dh: "एसआईआर नोटिस पाने वाले मतदाता, सीटवार: कितने, क्यों, और उनका लिंग, आयु और धर्म।",
    svg: `<rect x="10" y="10" width="52" height="40" rx="4" fill="#fff"/><path d="M10 14l26 20 26-20" fill="none" stroke="#b8336a" stroke-width="2.5"/>
      <g fill="#f2a7c4"><rect x="16" y="56" width="40" height="3" rx="1.5"/><rect x="16" y="62" width="28" height="3" rx="1.5"/></g>
      <circle cx="72" cy="22" r="13" fill="#f2b705" stroke="#fff" stroke-width="2.5"/><path d="M72 15v9" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/><circle cx="72" cy="29" r="1.8" fill="#fff"/>` },
];
document.head.insertAdjacentHTML("beforeend", `<style>
.bands{display:flex;flex-direction:column;gap:10px}
.bands.row{display:grid;grid-template-columns:repeat(5,1fr);gap:12px}
.band{display:grid;grid-template-columns:96px 1fr;gap:12px;align-items:center;padding:12px 14px;border-radius:12px;color:#fff;text-decoration:none;
  box-shadow:0 2px 10px rgba(0,0,0,.12);transition:transform .15s,box-shadow .15s;position:relative;outline-offset:3px}
.band:hover{transform:translateY(-2px);box-shadow:0 6px 18px rgba(0,0,0,.2)}
.band.atl{background:linear-gradient(135deg,#0b4a46,#138a6e 60%,#1baf7a)}
.band.sir{background:linear-gradient(135deg,#0d366b,#256abf 60%,#3987e5)}
.band.f20{background:linear-gradient(135deg,#2e1f6b,#6250d6 65%,#8a7cf0)}
.band.ntc{background:linear-gradient(135deg,#5c1238,#a8306a 60%,#d14d8b)}
.band.stat{background:linear-gradient(135deg,#6b2a12,#c2541f 60%,#eb6834)}
.band svg{width:96px;height:72px;display:block}
.band .k{font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;opacity:.85;font-weight:600}
.band b{display:block;font-size:16px;line-height:1.25;margin:2px 0 3px}
.band span.d{font-size:12px;opacity:.92;line-height:1.4;display:block}
.band .go{display:inline-block;margin-top:6px;font-size:12px;font-weight:650;background:rgba(255,255,255,.18);padding:2px 10px;border-radius:10px}
.band.cur{outline:2.5px solid #fff;outline-offset:-6px}
.band.cur .go{background:#fff;color:#111}
.bands.small .band,.bands.row .band{grid-template-columns:56px 1fr;padding:8px 12px}
.bands.small .band svg,.bands.row .band svg{width:56px;height:42px}
.bands.small span.d,.bands.row span.d{display:none}
.bands.small .band b,.bands.row .band b{font-size:14px}
.bands.small .go,.bands.row .go{margin-top:2px}
@media (max-width:1400px){ .bands.row{grid-template-columns:repeat(3,1fr)} }
@media (max-width:1000px){ .bands.row{grid-template-columns:repeat(2,1fr)} }
@media (max-width:760px){ .bands.row{grid-template-columns:1fr;gap:8px} }
</style>`);
function bands(el, current) {
  el.classList.add("bands");
  el.innerHTML = BANDS.map(b => `<a class="band ${b.cls} ${b.id === current ? "cur" : ""}" data-b="${b.id}" href="${b.href}"${b.id === current ? ' aria-current="page"' : ""}>
    <svg viewBox="0 0 96 72" aria-hidden="true">${b.svg}</svg>
    <div><span class="k">${b.k}</span><b>${b.t}</b><span class="d notr">${L(b.d, b.dh)}</span>
    <span class="go">${b.id === current ? "You are here" : "Open →"}</span></div></a>`).join("");
}
function bandsAC(n) {
  document.querySelectorAll(".band[data-b]").forEach(a => {
    const b = BANDS.find(x => x.id === a.dataset.b);
    a.href = b.href + (n ? `#ac=${n}` : "");
  });
}
