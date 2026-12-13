// Flight Path Workbook page template. One template for every step page.
// Spec: curriculum/DESIGN_SPEC.md. Change the spec first, then this file.
import { STAGES, STEPS, OUTPUTS, TITLE, METHOD_SENTENCE, EDUCATION_NOTICE } from "./workbook-data.mjs";

const esc = (s) => String(s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function css(fontDir) {
  const face = (file, weight, style = "normal") =>
    `@font-face{font-family:"Poppins";src:url("${fontDir}/${file}") format("truetype");font-weight:${weight};font-style:${style};}`;
  return `
${face("Poppins-Light.ttf", 300)}
${face("Poppins-LightItalic.ttf", 300, "italic")}
${face("Poppins-Regular.ttf", 400)}
${face("Poppins-Medium.ttf", 500)}
${face("Poppins-SemiBold.ttf", 600)}
${face("Poppins-Bold.ttf", 700)}
:root{
  --black:#050505; --orange:#E95C03; --white:#FFFFFF;
  --rule:rgba(5,5,5,.38);   /* writing lines: a tint of brand black */
  --hair:rgba(5,5,5,.16);   /* page furniture hairlines */
  --col:0.46875in; --gut:0.125in;
  --rail:calc(2*var(--col) + var(--gut));
}
@page{size:8.5in 11in;margin:0;}
*{box-sizing:border-box;margin:0;padding:0;}
html,body{background:var(--white);}
body{font-family:"Poppins",sans-serif;color:var(--black);font-size:12pt;line-height:1.45;
  -webkit-print-color-adjust:exact;print-color-adjust:exact;}
.page{width:8.5in;height:11in;padding:0.75in;position:relative;overflow:hidden;
  display:flex;flex-direction:column;page-break-after:always;}

/* Header: stage marker */
.marker{display:flex;justify-content:space-between;align-items:center;height:0.3in;}
.stage{font-weight:600;font-size:11pt;letter-spacing:.12em;text-transform:uppercase;}
.stage .n{color:var(--orange);}
.dots{display:flex;align-items:center;gap:0.2in;}
.group{display:flex;gap:0.07in;}
.dot{width:0.11in;height:0.11in;border-radius:50%;border:1px solid var(--black);}
.dot.on{background:var(--orange);border-color:var(--orange);}
.of{font-weight:300;font-size:11pt;margin-left:0.05in;}

/* Focal block */
.hero{margin-top:0.42in;}
.num{font-weight:700;font-size:54pt;line-height:.9;color:var(--orange);letter-spacing:-.02em;}
.name{font-weight:700;font-size:28pt;line-height:1.15;margin-top:0.14in;}
.sentence{font-weight:400;font-size:13pt;line-height:1.5;margin-top:0.12in;
  max-width:calc(10*var(--col) + 9*var(--gut));}

/* Sections: label rail plus content on the 12 column grid */
.sec{display:grid;grid-template-columns:var(--rail) 1fr;column-gap:var(--gut);margin-top:0.3in;}
.label{font-weight:700;font-size:11pt;letter-spacing:.12em;text-transform:uppercase;padding-top:.02in;}
.finish{border-top:2pt solid var(--orange);padding-top:0.14in;}
.finish .label{color:var(--orange);}
.done{font-size:13pt;}
.done b{font-weight:600;}

.tasks{list-style:none;}
.tasks li{display:grid;grid-template-columns:0.2in 1fr;column-gap:0.14in;align-items:start;font-size:12pt;}
.tasks li + li{margin-top:0.11in;}
.box{width:0.17in;height:0.17in;border:1.5pt solid var(--orange);border-radius:2pt;margin-top:.04in;}

.track{display:flex;align-items:center;gap:0.12in;}
.track .t{display:flex;flex-direction:column;align-items:center;gap:.03in;font-size:11pt;font-weight:300;}
.track .t .box{margin-top:0;width:0.24in;height:0.24in;}
.fieldlabel{font-weight:300;font-style:italic;font-size:11pt;}

table.ruled{width:100%;border-collapse:collapse;margin-top:0.18in;table-layout:fixed;}
.tasks li span:last-child,.sentence{text-wrap:pretty;}
table.ruled th{font-weight:500;font-size:11pt;text-align:left;padding:0 0 .05in;border-bottom:1pt solid var(--black);}
table.ruled td{height:0.375in;border-bottom:.75pt solid var(--rule);}
table.ruled th + th, table.ruled td + td{padding-left:var(--gut);}

.line{display:flex;align-items:flex-end;gap:0.12in;height:0.4in;margin-top:0.02in;}
.line .fieldlabel{white-space:nowrap;}
.line .rule{flex:1;border-bottom:.75pt solid var(--rule);height:1px;}

/* Field grids, dated boxes, notes */
.grid{display:grid;column-gap:0.3in;}
.dated{display:grid;grid-template-columns:repeat(4,1fr);column-gap:0.2in;row-gap:0.16in;margin-top:0.16in;}
.dated .d{display:flex;align-items:flex-end;gap:0.08in;height:0.34in;}
.dated .box{margin-top:0;flex:none;}
.dated .w{font-weight:300;font-size:11pt;white-space:nowrap;}
.dated .rule{flex:1;border-bottom:.75pt solid var(--rule);}
.track + .line,.track + .grid,.line + .track,.grid + .track{margin-top:0.18in;}
.track .t.wide{min-width:0.7in;}
.line + table.ruled{margin-top:0.1in;}
.note{font-weight:300;font-style:italic;font-size:11pt;margin-top:0.22in;}

/* Gate pages */
.kicker{font-weight:700;font-size:11pt;letter-spacing:.12em;text-transform:uppercase;color:var(--orange);}
.checks{list-style:none;}
.checks li{display:grid;grid-template-columns:0.2in 1fr;column-gap:0.14in;font-size:13pt;}
.checks li + li{margin-top:0.16in;}
.checks .ans{grid-column:2;border-bottom:.75pt solid var(--rule);height:0.36in;}

/* Cover and back page */
.cover{justify-content:center;align-items:center;text-align:center;}
.cover .logo{width:3in;height:auto;display:block;}
.cover .title{font-weight:700;font-size:34pt;line-height:1.1;margin-top:0.5in;}
.cover .sub{font-size:14pt;line-height:1.5;margin-top:0.2in;max-width:5.2in;}
.cover .owner{width:4.6in;margin-top:0.9in;text-align:left;}
.cover .rule2{width:1in;border-top:2pt solid var(--orange);margin-top:0.35in;}
.back{justify-content:center;align-items:center;text-align:center;}
.back .logo{height:0.9in;width:auto;display:block;}
.back .habit{font-weight:600;font-size:16pt;line-height:1.4;margin-top:0.45in;max-width:5.4in;}
.back .legal{font-weight:300;font-style:italic;font-size:11pt;line-height:1.5;margin-top:0.4in;max-width:5.4in;}

/* Overview */
.overview svg{display:block;margin-top:0.3in;}
.overview svg text{font-family:"Poppins",sans-serif;}

/* Footer: always at least 0.18in below the last content */
.page > .sec:last-of-type{margin-bottom:0.18in;}
/* Footer */
.foot{margin-top:auto;position:relative;display:flex;align-items:center;justify-content:space-between;
  border-top:.75pt solid var(--hair);padding-top:0.12in;}
.brand{display:flex;align-items:center;gap:0.12in;font-weight:300;font-size:11pt;}
.brand img{height:0.2in;width:auto;display:block;}
.pg{font-weight:500;font-size:11pt;}
`;
}

function dotRow(isOn) {
  return STAGES.map((s) =>
    `<div class="group">${s.steps.map((n) => `<span class="dot${isOn(n) ? " on" : ""}"></span>`).join("")}</div>`
  ).join("");
}

function marker(stepNo) {
  const stageIndex = STAGES.findIndex((s) => s.steps.includes(stepNo));
  const stage = STAGES[stageIndex];
  return `<header class="marker">
  <div class="stage"><span class="n">Stage ${stageIndex + 1}</span> · ${esc(stage.name)}</div>
  <div class="dots" aria-label="Step ${stepNo} of 12">${dotRow((n) => n === stepNo)}<span class="of">Step ${stepNo} of 12</span></div>
</header>`;
}

function gateMarker(stageIndex) {
  const stage = STAGES[stageIndex];
  return `<header class="marker">
  <div class="stage"><span class="n">Stage ${stageIndex + 1}</span> · ${esc(stage.name)}</div>
  <div class="dots" aria-label="Stage ${stageIndex + 1} gate">${dotRow((n) => stage.steps.includes(n))}<span class="of">Stage gate</span></div>
</header>`;
}

function field(f) {
  if (f.type === "track") {
    const items = f.items || Array.from({ length: f.count }, (_, i) => String(i + 1));
    const boxes = items.map((t) =>
      `<div class="t${t.length > 2 ? " wide" : ""}"><span class="box"></span>${esc(t)}</div>`).join("");
    return `<div class="track"><span class="fieldlabel">${esc(f.label)}</span>${boxes}</div>`;
  }
  if (f.type === "lines") {
    const cells = f.labels.map((l) => field({ type: "line", label: l })).join("");
    return `<div class="grid" style="grid-template-columns:repeat(${f.cols},1fr)">${cells}</div>`;
  }
  if (f.type === "dated") {
    const cells = Array.from({ length: f.count }, (_, i) =>
      `<div class="d"><span class="box"></span><span class="w">${esc(f.label)} ${i + 1}</span><span class="rule"></span></div>`).join("");
    return `<div class="dated">${cells}</div>`;
  }
  if (f.type === "table") {
    const head = f.columns.map((c) => `<th>${esc(c)}</th>`).join("");
    const row = `<tr>${f.columns.map(() => "<td></td>").join("")}</tr>`;
    const cols = f.columns.map((_, i) => `<col style="width:${f.widths ? f.widths[i] + "%" : "auto"}">`).join("");
    return `<table class="ruled"><colgroup>${cols}</colgroup><thead><tr>${head}</tr></thead><tbody>${row.repeat(f.rows)}</tbody></table>`;
  }
  if (f.type === "line") {
    return `<div class="line"><span class="fieldlabel">${esc(f.label)}</span><span class="rule"></span></div>`;
  }
  throw new Error(`Unknown field type: ${f.type}`);
}

export function footer(pageNo, logoSrc) {
  return `<footer class="foot">
  <div class="brand"><img src="${logoSrc}" alt="Financial Flight Mode">Financial Flight Mode · The Flight Path Workbook</div>
  <div class="pg">${pageNo}</div>
</footer>`;
}

export function stepPage(stepNo, step, { pageNo, logoSrc }) {
  return `<section class="page">
${marker(stepNo)}
<div class="hero">
  <div class="num">${String(stepNo).padStart(2, "0")}</div>
  <h1 class="name">${esc(step.name)}</h1>
  <p class="sentence">${esc(step.sentence)}</p>
</div>
<div class="sec finish"><div class="label">Finish line</div><p class="done"><b>Done when:</b> ${esc(step.doneWhen)}</p></div>
<div class="sec"><div class="label">Tasks</div>
  <ol class="tasks">${step.tasks.map((t) => `<li><span class="box"></span><span>${esc(t)}</span></li>`).join("")}</ol>
</div>
<div class="sec"><div class="label">Write in</div><div>${step.writeIn.map(field).join("")}${step.note ? `<p class="note">${esc(step.note)}</p>` : ""}</div></div>
${footer(pageNo, logoSrc)}
</section>`;
}

export function gatePage(stageIndex, { pageNo, logoSrc }) {
  const stage = STAGES[stageIndex];
  const items = stage.checklist.map((c) =>
    `<li><span class="box"></span><span>${esc(c)}</span>${stage.answerLines ? '<span class="ans"></span>' : ""}</li>`).join("");
  const writeIn = stage.writeIn
    ? `<div class="sec"><div class="label">Write in</div><div>${stage.writeIn.map(field).join("")}</div></div>` : "";
  return `<section class="page">
${gateMarker(stageIndex)}
<div class="hero">
  <div class="kicker">Stage ${stageIndex + 1} gate</div>
  <h1 class="name">${esc(stage.name)}: ${esc(stage.purpose)}.</h1>
  ${stage.intro ? `<p class="sentence">${esc(stage.intro)}</p>` : ""}
</div>
<div class="sec finish"><div class="label">Finish line</div><ul class="checks">${items}</ul></div>
${writeIn}
${footer(pageNo, logoSrc)}
</section>`;
}

export function coverPage({ coverLogoSrc }) {
  return `<section class="page cover">
<img class="logo" src="${coverLogoSrc}" alt="Financial Flight Mode">
<h1 class="title">${esc(TITLE)}</h1>
<span class="rule2"></span>
<p class="sub">${esc(METHOD_SENTENCE)}</p>
<div class="owner">${field({ type: "line", label: "This workbook belongs to" })}${field({ type: "line", label: "Start date" })}</div>
</section>`;
}

export function backPage({ coverLogoSrc }) {
  return `<section class="page back">
<img class="logo" src="${coverLogoSrc}" alt="Financial Flight Mode">
<p class="habit">Review weekly. Correct one thing at a time. Stay in command.</p>
<p class="legal">${esc(EDUCATION_NOTICE)}</p>
</section>`;
}

// Overview: the 12 steps as one path down the page, grouped by stage,
// with hairlines on the left joining each output to the steps that use it.
export function overviewPage({ pageNo, logoSrc }) {
  const W = 672, X = 172, R = 11, ROW = 40, HEAD = 30;
  const y = {};
  let cur = 6, parts = [];
  STAGES.forEach((st, i) => {
    cur += HEAD;
    parts.push(`<text x="${X - R}" y="${cur - 10}" font-size="11pt" font-weight="700" letter-spacing="1.3" fill="#E95C03">STAGE ${i + 1} · ${esc(st.name.toUpperCase())}</text>`);
    st.steps.forEach((n) => { y[n] = cur + ROW / 2; cur += ROW; });
  });
  const H = cur + 6;
  const arcs = [];
  for (const [from, { usedBy }] of Object.entries(OUTPUTS)) {
    for (const to of usedBy) {
      const y1 = y[from], y2 = y[to], d = Math.min(150, 16 + (y2 - y1) * 0.24);
      arcs.push(`<path d="M ${X - R} ${y1} C ${X - R - d} ${y1}, ${X - R - d} ${y2}, ${X - R} ${y2}" fill="none" stroke="#050505" stroke-width="0.6" stroke-opacity="0.75"/>`);
    }
  }
  const spine = `<line x1="${X}" y1="${y[1]}" x2="${X}" y2="${y[12]}" stroke="#050505" stroke-width="0.75" stroke-opacity="0.25"/>`;
  const nodes = Object.keys(STEPS).map(Number).map((n) => `
<circle cx="${X}" cy="${y[n]}" r="${R}" fill="#E95C03"/>
<text x="${X}" y="${y[n] + 4.5}" text-anchor="middle" font-size="11pt" font-weight="600" fill="#FFFFFF">${n}</text>
<text x="${X + 22}" y="${y[n] + 5}" font-size="12pt" font-weight="600" fill="#050505">${esc(STEPS[n].name)}</text>
${OUTPUTS[n] ? `<text x="${W}" y="${y[n] + 5}" text-anchor="end" font-size="11pt" font-weight="300" font-style="italic" fill="#050505">${esc(OUTPUTS[n].output)}</text>` : ""}`).join("");
  return `<section class="page overview">
<header class="marker">
  <div class="stage"><span class="n">The Flight Path</span></div>
  <div class="dots" aria-label="Twelve steps">${dotRow(() => false)}<span class="of">12 steps</span></div>
</header>
<div class="hero">
  <h1 class="name">Twelve steps. Four stages.</h1>
  <p class="sentence">Each step gives you something a later step uses. The lines show where your work carries forward.</p>
</div>
<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="The twelve steps of the Flight Path">${arcs.join("")}${spine}${parts.join("")}${nodes}</svg>
${footer(pageNo, logoSrc)}
</section>`;
}

export function documentHTML(pages, fontDir) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>The Flight Path Workbook</title><style>${css(fontDir)}</style></head>
<body>${pages.join("\n")}</body></html>`;
}
