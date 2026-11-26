// English / Hindi switch. English is the default; the choice is remembered in localStorage.
// Static text and text rendered later by the page scripts are translated in place by a MutationObserver that looks
// up each text node (and placeholder/title/aria-label/optgroup label) in the dictionary below. Long paragraphs are
// written twice in the HTML (.en-only / .hi-only); generated sentences use L(en, hi) directly.
const LANG = (() => {
  const q = (location.search.match(/[?&]lang=(hi|en)/) || [])[1];
  try { if (q) localStorage.setItem("lang", q); return (q || localStorage.getItem("lang")) === "hi" ? "hi" : "en"; } catch (e) { return q === "hi" ? "hi" : "en"; }
})();
const HI = LANG === "hi";
document.documentElement.lang = LANG;
const L = (en, hi) => HI ? hi : en;
const TERMS = window.HI_TERMS || { caste: {}, dist: {}, party: {}, var: {}, ac: {}, acn: {}, pc: {} };
const SUFFIX = s => (s.match(/\s*\((SC|ST)\)\s*$/) || [""])[0];
const acName = a => HI && TERMS.acn[a.n] ? TERMS.acn[a.n] + (SUFFIX(a.name) ? " (अ.जा.)" : "") : a.name;
const distName = d => HI ? TERMS.dist[d] || d : d;
const pcName = p => HI ? TERMS.pc[p] || p : p;
const partyName = p => HI ? TERMS.party[p] || p : p;
const casteName = c => HI ? TERMS.caste[c] || c : c;
const numHi = n => n >= 1e7 ? (n / 1e7).toFixed(2) + (HI ? " करोड़" : " crore") : n >= 1e5 ? (n / 1e5).toFixed(2) + (HI ? " लाख" : " lakh") : n.toLocaleString("en-IN");

const DICT = {
  // header, navigation
  "Uttar Pradesh booth atlas": "उत्तर प्रदेश बूथ एटलस", "SSR draft roll 2027": "एसएसआर प्रारूप मतदाता सूची 2027",
  "403 assembly constituencies": "403 विधानसभा क्षेत्र", "1.74 lakh booths": "1.74 लाख बूथ", "Uttar Pradesh": "उत्तर प्रदेश",
  "Booth-wise Voting Trends": "बूथवार मतदान रुझान", "SIR 2026: draft vs final": "एसआईआर 2026: प्रारूप बनाम अंतिम",
  "Find constituency…": "निर्वाचन क्षेत्र खोजें…", "Toggle light/dark": "लाइट/डार्क बदलें", "Shade by": "रंग का आधार",
  "← Map": "← नक्शा", "← Booth atlas map": "← बूथ एटलस नक्शा", "Booth atlas": "बूथ एटलस", "SIR 2026": "एसआईआर 2026",
  "Loading…": "लोड हो रहा है…", "Previous constituency": "पिछला क्षेत्र", "Next constituency": "अगला क्षेत्र",
  "Zoom in": "ज़ूम इन", "Zoom out": "ज़ूम आउट", "Reset zoom": "ज़ूम रीसेट",
  // map modes
  "Religion (estimated)": "धर्म (अनुमानित)", "Caste category (estimated)": "जाति श्रेणी (अनुमानित)", "Caste (estimated)": "जाति (अनुमानित)",
  "Election results": "चुनाव परिणाम", "Electors": "मतदाता", "Muslim %": "मुस्लिम %", "Hindu %": "हिंदू %", "Sikh %": "सिख %",
  "Upper caste %": "सवर्ण %", "OBC %": "ओबीसी %", "SC % (under-counted)": "अनुसूचित जाति % (कम गिनती)", "ST %": "अनुसूचित जनजाति %", "SC %": "अनुसूचित जाति %",
  "Caste unknown %": "जाति अज्ञात %", "One caste % …": "एक जाति % …", "Assembly 2022 winner": "विधानसभा 2022 विजेता",
  "Lok Sabha 2024 leader in segment": "लोकसभा 2024 में खंड में आगे", "Voters (2027 draft)": "मतदाता (2027 प्रारूप)", "Women %": "महिला %",
  "Age 18–29 %": "आयु 18–29 %", "Age 60+ %": "आयु 60+ %", "All districts": "सभी ज़िले",
  "Map of Uttar Pradesh assembly constituencies": "उत्तर प्रदेश विधानसभा क्षेत्रों का नक्शा",
  "7 equal-count groups": "7 बराबर संख्या वाले समूह",
  "Click a constituency to see its religion and caste profile here.": "धर्म और जाति प्रोफ़ाइल देखने के लिए किसी निर्वाचन क्षेत्र पर क्लिक करें।",
  "Double-click it, or use the button in this panel, to open its booth-by-booth page.": "बूथवार पेज खोलने के लिए डबल-क्लिक करें या इस पैनल के बटन का उपयोग करें।",
  // categories, religion, gender
  "Upper caste": "सवर्ण", "OBC": "ओबीसी", "SC": "अनुसूचित जाति", "ST": "अनुसूचित जनजाति", "Jain": "जैन", "Muslim": "मुस्लिम", "Sikh": "सिख",
  "Christian": "ईसाई", "Ambiguous surname": "अस्पष्ट उपनाम", "Unknown": "अज्ञात", "Hindu": "हिंदू", "Men": "पुरुष", "Women": "महिलाएं",
  "Third gender": "तृतीय लिंग", "Others": "अन्य", "Muslims": "मुसलमान",
  // AC side panel / page
  "District": "ज़िला", "Lok Sabha seat": "लोकसभा सीट", "Reserved": "आरक्षित", "No": "नहीं", "Assembly 2022": "विधानसभा 2022",
  "Lok Sabha 2024": "लोकसभा 2024", "Lok Sabha 2024:": "लोकसभा 2024:", "led this segment": "इस खंड में आगे रही", "Voters 2027": "मतदाता 2027",
  "Open booth-level page →": "बूथ-स्तरीय पेज खोलें →", "Religion": "धर्म", "estimated from names": "नामों से अनुमानित",
  "Caste category": "जाति श्रेणी", "estimated from surnames": "उपनामों से अनुमानित",
  "SC is under-counted: most SC voters carry no caste surname.": "अनुसूचित जाति की गिनती कम है: अधिकांश अनुसूचित जाति मतदाताओं के नाम में जाति उपनाम नहीं होता।",
  "Largest caste groups": "सबसे बड़े जाति समूह", "% of all voters": "सभी मतदाताओं का %", "Age": "आयु", "Gender": "लिंग",
  "LS 2024 lead:": "लोकसभा 2024 बढ़त:", "voters": "मतदाता", "booths": "बूथ", "women": "महिलाएं", "aged 18–29": "आयु 18–29",
  "Muslim (est.)": "मुस्लिम (अनु.)", "OBC surname (est.)": "ओबीसी उपनाम (अनु.)", "caste identified": "जाति पहचानी गई",
  "Caste groups": "जाति समूह", "Top 20 surnames": "शीर्ष 20 उपनाम", "own last name, else the relative's": "अपना उपनाम, अन्यथा संबंधी का",
  "Booths": "बूथ", "Filter by booth no., locality or surname…": "बूथ संख्या, मोहल्ला या उपनाम से छाँटें…", "Extra caste column": "अतिरिक्त जाति कॉलम",
  "Download CSV": "CSV डाउनलोड करें", "Click a column header to sort. Shading: darker = higher share within this constituency.":
    "क्रमबद्ध करने के लिए कॉलम शीर्षक पर क्लिक करें। गहरा रंग = इस क्षेत्र में अधिक हिस्सा।",
  "SC is heavily under-counted:": "अनुसूचित जाति की गिनती बहुत कम है:",
  "most SC voters write no caste surname and appear under Unknown or Singh/Gautam/Bharti (ambiguous). Read SC % as a floor, not an estimate.":
    "अधिकांश अनुसूचित जाति मतदाता जाति उपनाम नहीं लिखते और अज्ञात या सिंह/गौतम/भारती (अस्पष्ट) में आते हैं। अनुसूचित जाति % को न्यूनतम मानें, अनुमान नहीं।",
  "Booth": "बूथ", "Localities": "मोहल्ले", "Voters": "मतदाता", "Men %": "पुरुष %", "Caste mix": "जाति मिश्रण", "Upper %": "सवर्ण %",
  "Muslim grp %": "मुस्लिम समूह %", "Unknown/ambig. %": "अज्ञात/अस्पष्ट %", "Largest caste": "सबसे बड़ी जाति", "Top 10 surnames": "शीर्ष 10 उपनाम",
  // SIR page
  "draft vs final roll": "प्रारूप बनाम अंतिम मतदाता सूची", "draft 6 Jan 2026 → final 10 Apr 2026": "प्रारूप 6 जनवरी 2026 → अंतिम 10 अप्रैल 2026",
  "share of each list": "प्रत्येक सूची में हिस्सा", "Deletions by code": "कोड अनुसार नाम हटाए गए",
  "printed on the deleted entry in the final roll": "अंतिम सूची में हटाई गई प्रविष्टि पर छपा", "estimated": "अनुमानित",
  "Change": "बदलाव", "Net change % of draft": "शुद्ध बदलाव (प्रारूप का %)", "Added % of draft": "जोड़े गए (प्रारूप का %)",
  "Deleted % of draft": "हटाए गए (प्रारूप का %)", "Who was added": "किसे जोड़ा गया", "Women % of added": "जोड़े गए में महिलाएं %",
  "Muslim % of added": "जोड़े गए में मुस्लिम %", "Age 18–29 % of added": "जोड़े गए में आयु 18–29 %", "Who was deleted": "किसे हटाया गया",
  "Women % of deleted": "हटाए गए में महिलाएं %", "Muslim % of deleted": "हटाए गए में मुस्लिम %", "Roll composition change (points)": "सूची की संरचना में बदलाव (अंक)",
  "Women %: final − draft": "महिला %: अंतिम − प्रारूप", "Muslim %: final − draft": "मुस्लिम %: अंतिम − प्रारूप",
  "Map of SIR draft-to-final change by assembly constituency": "विधानसभा क्षेत्रवार एसआईआर प्रारूप से अंतिम बदलाव का नक्शा",
  "Click a constituency on the map or a row in the table to see its draft → final change.": "प्रारूप → अंतिम बदलाव देखने के लिए नक्शे पर किसी क्षेत्र या तालिका की पंक्ति पर क्लिक करें।",
  "Filter constituency / district…": "क्षेत्र / ज़िला छाँटें…", "Voters, draft roll": "मतदाता, प्रारूप सूची", "Voters, final roll": "मतदाता, अंतिम सूची",
  "Entries corrected (#)": "सुधारी गई प्रविष्टियाँ (#)", "Women among added": "जोड़े गए में महिलाएं", "Muslims among added": "जोड़े गए में मुस्लिम",
  "Draft": "प्रारूप", "Added": "जोड़े गए", "Deleted": "हटाए गए", "Final": "अंतिम", "added": "जोड़े गए", "deleted": "हटाए गए", "draft": "प्रारूप", "final": "अंतिम",
  "expired (dead)": "मृत", "shifted": "स्थानांतरित", "repeated / duplicate": "दोहराव / डुप्लिकेट", "code as printed": "छपा हुआ कोड", "unclear code": "अस्पष्ट कोड",
  "Draft roll": "प्रारूप सूची", "Final roll": "अंतिम सूची", "Net change": "शुद्ध बदलाव", "Corrected (#)": "सुधारे गए (#)", "LS 2024 lead": "लोकसभा 2024 बढ़त",
  "Booth-level page (2027 roll) →": "बूथ-स्तरीय पेज (2027 सूची) →", "AC": "क्र.", "Constituency": "निर्वाचन क्षेत्र", "Final ": "अंतिम",
  "Net %": "शुद्ध %", "Added %": "जोड़े गए %", "Deleted %": "हटाए गए %", "18–29 % of added": "जोड़े गए में 18–29 %",
  "Women % change": "महिला % बदलाव", "Muslim % change": "मुस्लिम % बदलाव", "AE 2022": "विस 2022", "LS 2024": "लोस 2024",
  // Form 20 page
  "Assembly 2022 and Lok Sabha 2024 polling-station results with booth demographics": "विधानसभा 2022 और लोकसभा 2024 के मतदान-केंद्रवार परिणाम, बूथ जनसांख्यिकी के साथ",
  "Form 20 available": "फ़ॉर्म 20 उपलब्ध", "2022 assembly": "2022 विधानसभा", "2024 Lok Sabha": "2024 लोकसभा", "Result (booth totals)": "परिणाम (बूथ योग)",
  "2022 winner": "2022 विजेता", "2024 segment leader": "2024 खंड में आगे", "How groups voted (estimated)": "समूहों ने कैसे वोट दिया (अनुमानित)",
  "SP support among Muslims, 2022": "मुसलमानों में सपा समर्थन, 2022", "BJP support among non-Muslims, 2022": "गैर-मुसलमानों में भाजपा समर्थन, 2022",
  "SP support among Muslims, 2024": "मुसलमानों में सपा समर्थन, 2024", "BJP support among non-Muslims, 2024": "गैर-मुसलमानों में भाजपा समर्थन, 2024",
  "SP share vs Muslim % (r), 2022": "सपा वोट बनाम मुस्लिम % (r), 2022", "SP share vs Muslim % (r), 2024": "सपा वोट बनाम मुस्लिम % (r), 2024",
  "Map of UP assembly constituencies by Form 20 data": "फ़ॉर्म 20 डेटा अनुसार उत्तर प्रदेश विधानसभा क्षेत्रों का नक्शा",
  "Click a constituency to see its Form 20, how its booths voted and a short note.": "फ़ॉर्म 20, बूथों का मतदान और संक्षिप्त टिप्पणी देखने के लिए किसी क्षेत्र पर क्लिक करें।",
  "available": "उपलब्ध", "available (check)": "उपलब्ध (जाँचें)", "scanned image only": "केवल स्कैन की गई छवि", "conversion looks wrong": "रूपांतरण गलत लगता है",
  "not found": "नहीं मिला", "scanned only": "केवल स्कैन", "grey = no Form 20": "धूसर = फ़ॉर्म 20 नहीं", "grey = no estimate": "धूसर = अनुमान नहीं",
  "Note": "टिप्पणी", "No Form 20 is available for this constituency.": "इस क्षेत्र का कोई फ़ॉर्म 20 उपलब्ध नहीं है।",
  "Group estimates come from booth-to-booth variation, not from surveys.": "समूह अनुमान बूथों के बीच के अंतर से निकाले गए हैं, सर्वेक्षण से नहीं।",
  "Form 20 and booth table ↓": "फ़ॉर्म 20 और बूथ तालिका ↓", "no data": "डेटा नहीं",
  "The district published it only as a scanned image, which has not been converted.": "ज़िले ने इसे केवल स्कैन छवि के रूप में प्रकाशित किया, जिसे अभी परिवर्तित नहीं किया गया है।",
  "The Form 20 could not be found on the CEO UP or district websites.": "फ़ॉर्म 20 सीईओ यूपी या ज़िले की वेबसाइटों पर नहीं मिला।", "Published PDF": "प्रकाशित PDF",
  "This converted Form 20 looks wrong": "यह परिवर्तित फ़ॉर्म 20 गलत लगता है", "Candidates": "उम्मीदवार", "booth (EVM) votes": "बूथ (ईवीएम) वोट",
  "How groups voted": "समूहों ने कैसे वोट दिया", "estimated from booth variation": "बूथों के अंतर से अनुमानित",
  "Vote share vs booth demographics": "वोट हिस्सा बनाम बूथ जनसांख्यिकी",
  "correlation r across booths · cell: r (change in vote share per +10 pts of the group)": "बूथों में सहसंबंध r · खाना: r (समूह के हर +10 अंक पर वोट हिस्से में बदलाव)",
  "Vote %": "वोट %", "Votes": "वोट", "Filter polling station…": "मतदान केंद्र छाँटें…", "Polling stations": "मतदान केंद्र", "Valid votes (booths)": "वैध वोट (बूथ)",
  "Turnout (booths)": "मतदान (बूथ)", "NOTA": "नोटा", "PS": "क्र.", "Polling station": "मतदान केंद्र", "Lead": "आगे", "Valid": "वैध", "Turnout %": "मतदान %",
  "Ambig. %": "अस्पष्ट %", "No caste %": "बिना जाति %", "All": "कुल",
  "Not estimated: this Form 20 failed the checks.": "अनुमान नहीं: यह फ़ॉर्म 20 जाँच में विफल रहा।", "Too few booths could be matched to the roll.": "बहुत कम बूथ मतदाता सूची से मिलाए जा सके।",
  "Not computed: this Form 20 failed the checks.": "गणना नहीं: यह फ़ॉर्म 20 जाँच में विफल रहा।", "Not enough matched booths.": "पर्याप्त बूथ नहीं मिलाए जा सके।",
  "Vote shares do not move with the Muslim share of booths clearly enough here (all fits R² below 0.1), so support by religion is not estimated.":
    "यहाँ वोट हिस्सा बूथों के मुस्लिम हिस्से के साथ पर्याप्त स्पष्ट रूप से नहीं बदलता (सभी R² 0.1 से कम), इसलिए धर्म अनुसार समर्थन का अनुमान नहीं लगाया गया।",
  "2024 polling station = 2024 roll part with the same number": "2024 मतदान केंद्र = उसी संख्या वाला 2024 मतदाता सूची भाग",
  "2022 stations placed on the 2024 roll parts by position along the cumulative electorate (approximate)": "2022 के केंद्रों को संचयी मतदाता क्रम के आधार पर 2024 सूची भागों पर रखा गया (अनुमानित)",
  // banner + intro
  "About this constituency": "इस निर्वाचन क्षेत्र के बारे में",
  "Open →": "खोलें →", "You are here": "आप यहाँ हैं", "Booth Atlas": "बूथ एटलस", "Demography · 2027 roll": "जनसांख्यिकी · 2027 सूची", "official result": "आधिकारिक परिणाम", "draft → final": "प्रारूप → अंतिम", "Who was added, who was deleted": "किसे जोड़ा गया, किसे हटाया गया", "Form 20": "फ़ॉर्म 20",
};
// patterns: [regex, replacement(match...)]; tr() is applied to captured labels where useful
const PAT = [
  [/^(.+)\*$/, (m, x) => { const h = TERMS.caste[x + " (unspecified)"]; return h ? h.replace(" (अनिर्दिष्ट)", "*") : null; }],
  [/^(\d+) · (.+)$/, (m, n, x) => `${n} · ${tr(x) ?? x}`],
  [/^· (.+)$/, (m, x) => "· " + (tr(x) ?? x)],
  [/^(.+) district$/, (m, d) => `${TERMS.dist[d] || d} ज़िला`],
  [/^(.+) LS$/, (m, p) => `${TERMS.pc[p] || p} लोकसभा`],
  [/^(.+) %$/, (m, x) => { const h = tr(x); return h == null ? null : h + " %"; }],
  [/^(.+):$/, (m, x) => { const h = tr(x); return h == null ? null : h + ":"; }],
  [/^(.*?[^\d\s.,%+−-]) ([+−-]?[\d.,]+%?)$/, (m, x, v) => { const h = tr(x); return h == null ? null : h + " " + v; }],
  [/^([\d,.]+) voters$/, "$1 मतदाता"], [/^([\d,]+) votes$/, "$1 वोट"],
  [/^([\d,]+) in ([\d,]+) booths$/, "$2 बूथों में $1"],
  [/^\(runner-up (.*)\)$/, "(उपविजेता $1)"], [/^\(next (.*)\)$/, "(दूसरे $1)"],
  [/^beat (.+)$/, "ने $1 को हराया"], [/^led this segment, (.+) second$/, "इस खंड में आगे, $1 दूसरे स्थान पर"],
  [/^(\d+) of (\d+)$/, "$2 में से $1"], [/^No data for AC (\d+)$/, "क्षेत्र $1 का डेटा नहीं"],
  [/^([+−-]?[\d.]+) pts$/, "$1 अंक"], [/^([\d.]+) L$/, "$1 लाख"], [/^([\d.]+) cr$/, "$1 करोड़"],
  [/^Net change \((.+)\)$/, "शुद्ध बदलाव ($1)"], [/^Added \((.+) of draft\)$/, "जोड़े गए (प्रारूप का $1)"],
  [/^Deleted \((.+) of draft\)$/, "हटाए गए (प्रारूप का $1)"], [/^(.+) \((.+) of draft\)$/, "$1 (प्रारूप का $2)"],
  [/^Draft ([\d,]+) → final ([\d,]+) \((.+)\)$/, "प्रारूप $1 → अंतिम $2 ($3)"], [/^Added ([\d,]+)$/, "जोड़े गए $1"], [/^deleted ([\d,]+)$/, "हटाए गए $1"],
  [/^Form 20 (\d{4})$/, "फ़ॉर्म 20 $1"], [/^(\d+) seats$/, "$1 सीटें"], [/^margin ([\d,–]+)$/, "अंतर $1"],
  [/^Loading (.+)…$/, "लोड हो रहा है $1…"], [/^Winner: (.+)$/, "विजेता: $1"], [/^Led segment: (.+)$/, "खंड में आगे: $1"],
  [/^Margin over (.+)$/, "$1 पर अंतर"], [/^([\d,]+) stations$/, "$1 केंद्र"], [/^fit R² ([\d.]+)$/, "फ़िट R² $1"],
  [/^(Assembly 2022|Lok Sabha 2024) · no data$/, (m, y) => tr(y) + " · डेटा नहीं"],
  [/^led in (\d+) booths$/, "$1 बूथों में आगे"], [/^about (\d+)% \(estimate\)$/, "लगभग $1% (अनुमान)"],
  [/^(.+) among (non-Muslim|Muslim) voters$/, (m, p, g) => `${g === "Muslim" ? "मुस्लिम" : "गैर-मुस्लिम"} मतदाताओं में ${p}`],
  [/^([+-][\d.]+) pts vote share per \+10 pts of the group$/, "समूह के हर +10 अंक पर वोट हिस्से में $1 अंक"],
  [/^the group varies little between booths \(sd ([\d.]+) pts\)$/, "समूह बूथों में बहुत कम बदलता है (sd $1 अंक)"],
  [/^Source notes: (.+)$/, "स्रोत टिप्पणियाँ: $1"],
  [/^Average Muslim share of booths ([\d.]+%)\. Shown only where the fit R² is at least 0\.1; values are clipped to 0–100 %\.$/,
    "बूथों का औसत मुस्लिम हिस्सा $1। केवल वहीं दिखाया गया जहाँ R² कम से कम 0.1 है; मान 0–100 % तक सीमित हैं।"],
  [/^Muslim share hardly varies between booths here \(average ([\d.]+%)\), so support by religion cannot be estimated from booth results\.$/,
    "यहाँ बूथों के बीच मुस्लिम हिस्सा बहुत कम बदलता है (औसत $1), इसलिए बूथ परिणामों से धर्म अनुसार समर्थन का अनुमान नहीं लगाया जा सकता।"],
  [/^Blue: the party does better in booths with more of that group; red: worse\. \|r\| above 0\.5 is a strong pattern\. (.+)\.$/,
    (m, how) => `नीला: उस समूह की अधिकता वाले बूथों में पार्टी बेहतर करती है; लाल: बदतर। |r| 0.5 से ऊपर मज़बूत संबंध है। ${tr(how) ?? how}।`],
];
function tr(s) {
  const t = s.trim();
  if (!t || !/[A-Za-z]/.test(t)) return null;
  let h = DICT[t] ?? TERMS.caste[t] ?? TERMS.dist[t] ?? TERMS.ac[t] ?? TERMS.var[t];
  if (h == null && t.includes(" · ")) {
    const parts = t.split(" · "), ps = parts.map(x => tr(x) ?? x);
    if (ps.some((x, i) => x !== parts[i])) h = ps.join(" · ");
  }
  if (h == null) for (const [re, f] of PAT) {
    const m = t.match(re); if (!m) continue;
    const r = typeof f === "string" ? t.replace(re, f) : f(...m);
    if (r != null) { h = r; break; }
  }
  return h == null ? null : s.replace(t, h);
}
const ATTRS = ["placeholder", "title", "aria-label", "label"];
const SKIP = "script,style,textarea,.notr,.hi-only,[translate=no]";
function fixText(nd) {
  if (nd.__tr === nd.data) return;
  const p = nd.parentElement; if (!p || p.closest(SKIP)) return;
  const h = tr(nd.data); if (h != null) nd.data = h;
  nd.__tr = nd.data;
}
function fixEl(el) {
  if (el.closest(SKIP)) return;
  for (const a of ATTRS) { const v = el.getAttribute(a); if (v) { const h = tr(v); if (h != null) el.setAttribute(a, h); } }
}
function walk(root) {
  if (root.nodeType === 3) return fixText(root);
  if (root.nodeType !== 1) return;
  fixEl(root); root.querySelectorAll("*").forEach(fixEl);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let nd;
  while ((nd = w.nextNode())) fixText(nd);
}
const CSS = `html:not([lang=hi]) .hi-only{display:none!important} html[lang=hi] .en-only{display:none!important}
#lang{font-weight:600}`;
document.head.insertAdjacentHTML("beforeend", `<style>${CSS}</style>`);
document.addEventListener("DOMContentLoaded", () => {
  const th = document.getElementById("theme");
  if (th) {
    const b = document.createElement("button"); b.id = "lang"; b.className = "notr";
    b.textContent = HI ? "English" : "हिन्दी"; b.title = HI ? "Switch to English" : "हिन्दी में देखें";
    b.onclick = () => { try { localStorage.setItem("lang", HI ? "en" : "hi"); } catch (e) {} location.reload(); };
    th.before(b);
  }
  if (!HI) return;
  if (window.MAP) window.MAP.acs.forEach(a => { TERMS.ac[a.name] = acName(a); });
  walk(document.body);
  new MutationObserver(ms => { for (const m of ms) {
    if (m.type === "characterData") fixText(m.target);
    else if (m.type === "attributes") fixEl(m.target);
    else m.addedNodes.forEach(walk);
  } }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
});
