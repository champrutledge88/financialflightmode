// Flight Path Workbook page template. One template for every step page.
// Spec: curriculum/DESIGN_SPEC.md. Change the spec first, then this file.
import { STAGES } from "./workbook-data.mjs";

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
table.ruled col.c0{width:46%;} table.ruled col.c1{width:22%;}
.tasks li span:last-child,.sentence{text-wrap:pretty;}
table.ruled th{font-weight:500;font-size:11pt;text-align:left;padding:0 0 .05in;border-bottom:1pt solid var(--black);}
table.ruled td{height:0.375in;border-bottom:.75pt solid var(--rule);}
table.ruled th + th, table.ruled td + td{padding-left:var(--gut);}

.line{display:flex;align-items:flex-end;gap:0.12in;height:0.4in;margin-top:0.02in;}
.line .fieldlabel{white-space:nowrap;}
.line .rule{flex:1;border-bottom:.75pt solid var(--rule);height:1px;}

/* Footer */
.foot{margin-top:auto;display:flex;align-items:center;justify-content:space-between;
  border-top:.75pt solid var(--hair);padding-top:0.12in;}
.brand{display:flex;align-items:center;gap:0.12in;font-weight:300;font-size:11pt;}
.brand img{height:0.2in;width:auto;display:block;}
.pg{font-weight:500;font-size:11pt;}
`;
}

function marker(stepNo) {
  const stageIndex = STAGES.findIndex((s) => s.steps.includes(stepNo));
  const stage = STAGES[stageIndex];
  const groups = STAGES.map((s) =>
    `<div class="group">${s.steps.map((n) => `<span class="dot${n === stepNo ? " on" : ""}"></span>`).join("")}</div>`
  ).join("");
  return `<header class="marker">
  <div class="stage"><span class="n">Stage ${stageIndex + 1}</span> · ${esc(stage.name)}</div>
  <div class="dots" aria-label="Step ${stepNo} of 12">${groups}<span class="of">Step ${stepNo} of 12</span></div>
</header>`;
}

function field(f) {
  if (f.type === "track") {
    const boxes = Array.from({ length: f.count }, (_, i) =>
      `<div class="t"><span class="box"></span>${i + 1}</div>`).join("");
    return `<div class="track"><span class="fieldlabel">${esc(f.label)}</span>${boxes}</div>`;
  }
  if (f.type === "table") {
    const head = f.columns.map((c) => `<th>${esc(c)}</th>`).join("");
    const row = `<tr>${f.columns.map(() => "<td></td>").join("")}</tr>`;
    const cols = f.columns.map((_, i) => `<col class="c${i}">`).join("");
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
<div class="sec"><div class="label">Write in</div><div>${step.writeIn.map(field).join("")}</div></div>
${footer(pageNo, logoSrc)}
</section>`;
}

export function documentHTML(pages, fontDir) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>The Flight Path Workbook</title><style>${css(fontDir)}</style></head>
<body>${pages.join("\n")}</body></html>`;
}
