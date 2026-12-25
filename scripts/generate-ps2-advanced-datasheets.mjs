import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";
import os from "os";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const OUT_DIR = path.resolve("artifacts/ahwaz-website/public/datasheets");
const PACK_PATH = path.resolve("scripts/scribd-upload-pack-ps2-advanced.md");

fs.mkdirSync(OUT_DIR, { recursive: true });

const CONFIGS = [
  // 1. Flameproof Ex d Aluminum (6DR5115 / 6DR5125) — 4 SKUs
  { wire: "1", act: "1", enc: "5", ex: "E", thread: "G", z: "", bray: true },
  { wire: "1", act: "2", enc: "5", ex: "E", thread: "G", z: "", bray: true },
  { wire: "1", act: "1", enc: "5", ex: "E", thread: "N", z: "", bray: true },
  { wire: "1", act: "2", enc: "5", ex: "E", thread: "N", z: "", bray: true },

  // 2. Flameproof Ex d 316L Stainless Steel (6DR5116 / 6DR5126) — 4 SKUs
  { wire: "1", act: "1", enc: "6", ex: "E", thread: "G", z: "", bray: false },
  { wire: "1", act: "2", enc: "6", ex: "E", thread: "G", z: "", bray: false },
  { wire: "1", act: "1", enc: "6", ex: "E", thread: "N", z: "", bray: false },
  { wire: "1", act: "2", enc: "6", ex: "E", thread: "N", z: "", bray: false },

  // 3. Aluminum Enclosure Ex i / Standard (6DR5111 / 6DR5121 & 6DR5113 / 6DR5123) — 4 SKUs
  { wire: "1", act: "1", enc: "1", ex: "E", thread: "G", z: "", bray: true },
  { wire: "1", act: "2", enc: "1", ex: "E", thread: "N", z: "", bray: true },
  { wire: "1", act: "1", enc: "3", ex: "N", thread: "G", z: "", bray: true },
  { wire: "1", act: "2", enc: "3", ex: "N", thread: "N", z: "", bray: true },

  // 4. Stainless Steel Enclosure Ex i (6DR5112 / 6DR5122) — 2 SKUs
  { wire: "1", act: "1", enc: "2", ex: "E", thread: "G", z: "", bray: false },
  { wire: "1", act: "2", enc: "2", ex: "E", thread: "N", z: "", bray: false },

  // 5. 3/4-Wire HART Legacy / Upgrade (6DR5210 / 6DR5220) — 2 SKUs
  { wire: "2", act: "1", enc: "0", ex: "E", thread: "G", z: "", bray: false },
  { wire: "2", act: "2", enc: "0", ex: "E", thread: "N", z: "", bray: false },

  // 6. Special -Z Option Suffixes (-Z M40 Cold Climate -40°C & -Z A40 SIL 2) — 4 SKUs
  { wire: "1", act: "1", enc: "5", ex: "E", thread: "N", z: "M40", bray: false },
  { wire: "1", act: "2", enc: "5", ex: "E", thread: "G", z: "M40", bray: false },
  { wire: "1", act: "1", enc: "0", ex: "E", thread: "G", z: "A40", bray: true },
  { wire: "1", act: "1", enc: "5", ex: "E", thread: "N", z: "A40", bray: false },
];

const ENC_MAP = {
  "0": { short: "Polycarbonate (Makrolon)", full: "Glass-Fiber Reinforced Polycarbonate", weight: "0.9 kg (2.0 lbs)", exDefault: "Ex i (Intrinsic Safety)" },
  "1": { short: "Aluminum (Narrow)", full: "Die-Cast Aluminum Narrow Housing", weight: "1.3 kg (2.9 lbs)", exDefault: "Ex i (Intrinsic Safety)" },
  "2": { short: "Stainless Steel (316L)", full: "Corrosion-Resistant Stainless Steel Enclosure", weight: "3.9 kg (8.6 lbs)", exDefault: "Ex i (Intrinsic Safety)" },
  "3": { short: "Aluminum (Standard)", full: "Die-Cast Aluminum Standard Housing", weight: "1.6 kg (3.5 lbs)", exDefault: "Ex i / Non-Ex" },
  "5": { short: "Flameproof Ex d Aluminum", full: "Flameproof Aluminum Enclosure (Ex d / Ex t)", weight: "5.2 kg (11.5 lbs)", exDefault: "Flameproof Ex d / Ex t" },
  "6": { short: "Flameproof Ex d 316L SS", full: "Flameproof 316L Stainless Steel Enclosure (Ex d / Ex t)", weight: "8.4 kg (18.5 lbs)", exDefault: "Flameproof Ex d / Ex t" },
};

const Z_MAP = {
  "": { label: "Standard Factory Build", note: "Standard -30°C to +80°C ambient rating" },
  "M40": { label: "Extended Low-Temperature (-40°C to +80°C)", note: "Cold-climate hardware for arctic / outdoor refineries" },
  "A40": { label: "Stainless Steel Sound Absorber", note: "Corrosion-resistant 316L exhaust muffler for harsh environments" },
};

const ITEMS = CONFIGS.map((c) => {
  const baseCode = `6DR5${c.wire}${c.act}${c.enc}-0${c.ex}${c.thread}00-0AA0`;
  const fullCode = c.z ? `${baseCode}-Z ${c.z}` : baseCode;
  const fileSlug = fullCode.replace(/\s+/g, "-");
  const brayCode = c.bray ? `6A-${baseCode}` : "";
  const isSingle = c.act === "1";
  const isG = c.thread === "G";
  const isExD = c.enc === "5" || c.enc === "6";
  const enc = ENC_MAP[c.enc];
  const zInfo = Z_MAP[c.z];

  const exLabel = isExD
    ? "Flameproof (Ex d) / Dust Ignition Proof (Ex t)"
    : c.ex === "E"
      ? "Intrinsic Safety (Ex i — Requires Safety Barrier)"
      : "Non-Ex (General Purpose / Safe Area)";

  const wireLabel = c.wire === "2" ? "3/4-Wire, 4–20 mA + HART" : "2-Wire, 4–20 mA + HART";
  const actingLabel = isSingle ? "Single-Acting (Spring-Return / Fail-Safe)" : "Double-Acting";
  const threadLabel = isG ? "Electrical: M20 × 1.5 | Pneumatic: G ¼" : "Electrical: ½-14 NPT | Pneumatic: ¼-18 NPT";
  const blockCode = isSingle ? "C73451-A430-D80" : "C73451-A430-D81";
  const blockUrl = isSingle
    ? "https://flonexis.com/Siemens/Siemens-C73451-A430-D80-Pneumatic-Block-(Single-Acting)-for-SIPART-PS2"
    : "https://flonexis.com/Siemens/Siemens-C73451-A430-D81-Pneumatic-Block-(Double-Acting)-for-SIPART-PS2";

  return {
    fileName: `Flonexis-Siemens-${fileSlug}-Datasheet.pdf`,
    fullCode,
    baseCode,
    brayCode,
    wireDigit: c.wire,
    wireLabel,
    actDigit: c.act,
    actingLabel,
    encDigit: c.enc,
    enc,
    exDigit: c.ex,
    exLabel,
    isExD,
    threadDigit: c.thread,
    threadLabel,
    elecThread: isG ? "M20 × 1.5" : "½-14 NPT",
    pneuThread: isG ? "G ¼" : "¼-18 NPT",
    zCode: c.z,
    zInfo,
    blockCode,
    blockUrl,
    blockDesc: isSingle ? "Single-Acting Pneumatic Block" : "Double-Acting Pneumatic Block",
  };
});

function buildHtml(m) {
  const zRow = m.zCode
    ? `<tr><td class="code-cell">-Z ${m.zCode}</td><td>Special Option Code</td><td><strong>${m.zInfo.label}</strong></td><td>${m.zInfo.note}</td></tr>`
    : `<tr><td class="code-cell">-0AA0</td><td>Standard Execution</td><td>Factory Standard Build</td><td>LCD + local pushbuttons, -30°C to +80°C</td></tr>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>${m.fullCode} Datasheet | Flonexis</title>
<style>
  @page { size: A4; margin: 9mm 13mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: "Segoe UI", Inter, Arial, sans-serif;
    color: #1e293b;
    font-size: 8.9pt;
    line-height: 1.36;
  }
  .page {
    width: 100%;
    page-break-after: always;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    height: 277mm;
    overflow: hidden;
  }
  .page:last-child { page-break-after: auto; }

  .header {
    background: #0f2942;
    color: #fff;
    padding: 10px 16px;
    border-bottom: 4px solid #e07b15;
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 9px;
  }
  .brand { font-size: 16pt; font-weight: 800; letter-spacing: 0.8px; }
  .brand span { color: #e07b15; }
  .subtitle { font-size: 7.4pt; text-transform: uppercase; letter-spacing: 1.3px; color: #cbd5e1; margin-top: 2px; }
  .header-right { text-align: right; font-size: 7.9pt; color: #e2e8f0; }

  .hero-box {
    border: 1.5px solid #cbd5e1;
    border-left: 5px solid #e07b15;
    background: #f8fafc;
    padding: 9px 14px;
    margin-bottom: 9px;
  }
  .doc-tag {
    display: inline-block;
    background: #e07b15;
    color: #fff;
    font-size: 6.7pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.8px;
    padding: 2px 7px;
    border-radius: 2px;
    margin-bottom: 3px;
  }
  h1 { font-size: 14.8pt; color: #0f2942; margin-bottom: 2px; }
  .equiv { font-size: 8.4pt; color: #334155; }
  .equiv strong { color: #0f2942; }

  h2 {
    font-size: 9.6pt;
    color: #0f2942;
    border-bottom: 1.5px solid #0f2942;
    padding-bottom: 2px;
    margin: 8px 0 5px 0;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 7px;
    font-size: 8pt;
  }
  th, td {
    border: 1px solid #cbd5e1;
    padding: 3.6px 7px;
    text-align: left;
    vertical-align: top;
  }
  th { background: #e2e8f0; color: #0f2942; font-weight: 700; }
  tr:nth-child(even) td { background: #f8fafc; }
  .code-cell { font-family: Consolas, monospace; font-weight: 700; color: #b45309; white-space: nowrap; }

  .spec-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 5px;
    margin-bottom: 7px;
  }
  .spec-card {
    border: 1px solid #cbd5e1;
    padding: 5px 8px;
    background: #fff;
  }
  .spec-label { font-size: 7pt; text-transform: uppercase; color: #64748b; font-weight: 700; }
  .spec-val { font-size: 8.6pt; font-weight: 600; color: #0f2942; margin-top: 1px; }

  .callout {
    background: #fff7ed;
    border: 1px solid #fdba74;
    padding: 8px 11px;
    margin: 6px 0;
    font-size: 8.1pt;
    line-height: 1.45;
  }
  .callout strong { color: #9a3412; }

  .rfq-box {
    border: 1.5px solid #0f2942;
    padding: 9px 13px;
    background: #f8fafc;
    margin-top: 6px;
  }
  .rfq-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 5px 14px;
    margin-top: 5px;
    font-size: 8.2pt;
  }
  .rfq-field {
    border-bottom: 1px dashed #64748b;
    padding: 2.5px 0;
    color: #334155;
  }

  .cta-bar {
    background: #0f2942;
    color: #fff;
    padding: 9px 14px;
    margin-top: 8px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 8.4pt;
  }
  .cta-bar a { color: #fdba74; text-decoration: none; font-weight: 700; }

  .footer {
    border-top: 1px solid #cbd5e1;
    padding-top: 5px;
    margin-top: 8px;
    font-size: 7.1pt;
    color: #64748b;
    display: flex;
    justify-content: space-between;
  }
  .disclaimer {
    margin-top: 6px;
    font-size: 6.9pt;
    color: #64748b;
    background: #f1f5f9;
    padding: 5px 8px;
    border-left: 3px solid #94a3b8;
  }
  a { color: #0f2942; }
</style>
</head>
<body>

<!-- PAGE 1 -->
<div class="page">
  <div>
    <div class="header">
      <div>
        <div class="brand">FLONEXIS<span>.</span></div>
        <div class="subtitle">Industrial Instrumentation &amp; Process Control Supplier</div>
      </div>
      <div class="header-right">
        <div><strong>Sales:</strong> sales@flonexis.com</div>
        <div><strong>WhatsApp:</strong> +86 134 0065 5796</div>
        <div>https://flonexis.com</div>
      </div>
    </div>

    <div class="hero-box">
      <div class="doc-tag">Decoded MLFB Reference Datasheet • High-Spec Valve Positioner</div>
      <h1>Siemens SIPART PS2 — ${m.fullCode}</h1>
      <div class="equiv">
        <strong>Configuration:</strong> ${m.actingLabel} • ${m.wireLabel} • ${m.enc.short} • ${m.exLabel}
        ${m.brayCode ? `<br /><strong>Bray Series 6A Cross-Reference:</strong> Compatible Platform Code <strong>${m.brayCode}</strong>` : ""}
      </div>
    </div>

    <h2>1. 16-Digit MLFB Ordering Code Decoder (${m.fullCode})</h2>
    <table>
      <thead>
        <tr>
          <th style="width:16%">Segment</th>
          <th style="width:23%">Position</th>
          <th style="width:31%">Decoded Specification</th>
          <th style="width:30%">Field Note</th>
        </tr>
      </thead>
      <tbody>
        <tr><td class="code-cell">6DR5</td><td>Device Family</td><td>Siemens SIPART PS2 Smart Positioner</td><td>Piezo valve control; ultra-low air bleed</td></tr>
        <tr><td class="code-cell">${m.wireDigit}</td><td>Loop &amp; Protocol</td><td><strong>${m.wireLabel}</strong></td><td>Remote HART diagnostics &amp; configuration</td></tr>
        <tr><td class="code-cell">${m.actDigit}</td><td>Actuator Action</td><td><strong>${m.actingLabel}</strong></td><td>${m.actDigit === "1" ? "Spring-return / fail-safe actuators" : "Double-acting piston actuators"}</td></tr>
        <tr><td class="code-cell">${m.encDigit}</td><td>Enclosure Type</td><td><strong>${m.enc.full}</strong></td><td>Approx. unit weight: ${m.enc.weight}</td></tr>
        <tr><td class="code-cell">0${m.exDigit}</td><td>Hazardous Area</td><td><strong>${m.exLabel}</strong></td><td>${m.isExD ? "Heavy-duty flameproof Ex d housing" : m.exDigit === "E" ? "Use certified IS safety barrier" : "Safe-area installation"}</td></tr>
        <tr><td class="code-cell">${m.threadDigit}</td><td>Port Threads</td><td><strong>${m.threadLabel}</strong></td><td>${m.threadDigit === "G" ? "Metric / IEC plant standard" : "NPT / Oil &amp; Gas plant standard"}</td></tr>
        <tr><td class="code-cell">00</td><td>Internal Modules</td><td>Base Unit (Expandable with IY / Alarm)</td><td>Add 4–20mA feedback (IY) or alarm card</td></tr>
        ${zRow}
      </tbody>
    </table>

    <h2>2. Core Technical Specifications</h2>
    <div class="spec-grid">
      <div class="spec-card"><div class="spec-label">Control Signal</div><div class="spec-val">${m.wireLabel}</div></div>
      <div class="spec-card"><div class="spec-label">Pneumatic Supply</div><div class="spec-val">1.4 to 7 bar (20 to 100 psi)</div></div>
      <div class="spec-card"><div class="spec-label">Enclosure &amp; Ingress</div><div class="spec-val">${m.enc.short} • IP66 / Type 4X</div></div>
      <div class="spec-card"><div class="spec-label">Ambient Temperature</div><div class="spec-val">${m.zCode === "M40" ? "-40°C to +80°C (Cold Climate)" : "-30°C to +80°C (-22°F to +176°F)"}</div></div>
      <div class="spec-card"><div class="spec-label">Electrical / Air Ports</div><div class="spec-val">${m.threadLabel}</div></div>
      <div class="spec-card"><div class="spec-label">Mounting Standards</div><div class="spec-val">NAMUR (Linear) / VDI/VDE 3845 (Rotary)</div></div>
    </div>

    <div class="callout">
      <strong>Direct Spare Parts &amp; Technical Links:</strong><br />
      • Matching Pneumatic Block: <a href="${m.blockUrl}">Siemens ${m.blockCode} (${m.blockDesc})</a><br />
      • Complete Internal Architecture &amp; Parts Guide: <a href="https://flonexis.com/articles/sipart-ps2-complete-parts-structure-guide-part-numbers-specs-replacement-1784185553673">SIPART PS2 Complete Parts &amp; Structure Guide</a>
    </div>
  </div>

  <div class="footer">
    <span>Flonexis Independent Reference Datasheet • ${m.fullCode}</span>
    <span>Page 1 of 2 • https://flonexis.com</span>
  </div>
</div>

<!-- PAGE 2 -->
<div class="page">
  <div>
    <div class="header">
      <div>
        <div class="brand">FLONEXIS<span>.</span></div>
        <div class="subtitle">Accessories Checklist &amp; Dual-Track Quote Guide</div>
      </div>
      <div class="header-right">
        <div><strong>Part Number:</strong> ${m.fullCode}</div>
        <div><strong>Response Time:</strong> Within 30 min (Business Hrs)</div>
      </div>
    </div>

    <h2>3. Mounting Brackets, Gauge Blocks &amp; Option Modules Checklist</h2>
    <table>
      <thead>
        <tr>
          <th style="width:24%">Accessory / Module</th>
          <th style="width:32%">Common Part / Type</th>
          <th style="width:44%">When Engineers Need It</th>
        </tr>
      </thead>
      <tbody>
        <tr><td><strong>Pneumatic Block</strong></td><td class="code-cell">${m.blockCode}</td><td>Direct replacement if unit leaks air continuously or hunts (${m.blockDesc})</td></tr>
        <tr><td><strong>Mounting Kit</strong></td><td>NAMUR Linear / VDI/VDE 3845 Rotary</td><td>Required when retrofitting onto Samson, Fisher, Bray, or Kinetrol actuators</td></tr>
        <tr><td><strong>Pressure Gauge Block</strong></td><td>2-Gauge (Single) / 3-Gauge (Double)</td><td>Local visual check of supply air &amp; output port pressure (${m.pneuThread})</td></tr>
        <tr><td><strong>IY Feedback Module</strong></td><td>4–20 mA Analog Output (AOM)</td><td>Sends independent 4–20 mA physical valve position feedback to DCS</td></tr>
        <tr><td><strong>Alarm / Limit Module</strong></td><td>Digital I/O &amp; Fault Output Card</td><td>Provides discrete high/low travel limit switches &amp; fault alarm contacts</td></tr>
        <tr><td><strong>Booster / Exhaust</strong></td><td>Volume Booster / Quick Exhaust</td><td>Recommended for large-volume actuators needing faster stroking speed</td></tr>
      </tbody>
    </table>

    <h2>4. OEM Fast-Ship vs. Compatible Alternative Comparison</h2>
    <table>
      <thead>
        <tr>
          <th style="width:26%">Sourcing Track</th>
          <th style="width:37%">Option A: Original Factory Unit</th>
          <th style="width:37%">Option B: Compatible Cross-Reference</th>
        </tr>
      </thead>
      <tbody>
        <tr><td><strong>Part / Platform</strong></td><td>Original Siemens ${m.fullCode}${m.brayCode ? ` / Bray ${m.brayCode}` : ""}</td><td>Functionally compatible HART / Ex positioner option</td></tr>
        <tr><td><strong>Cost Position</strong></td><td>Competitive B2B wholesale export pricing</td><td>Typically saves 40%–60% on non-critical loops</td></tr>
        <tr><td><strong>Lead Time</strong></td><td>Fast air dispatch from verified stock channels</td><td>Fast stock dispatch with mounting bracket check</td></tr>
        <tr><td><strong>Warranty</strong></td><td>12-Month Factory Warranty</td><td>12-Month Warranty + Engineering Support</td></tr>
      </tbody>
    </table>

    <h2>5. Dual-Track Fast RFQ / Quote Request Sheet</h2>
    <div class="rfq-box">
      <div style="font-size:8.2pt; color:#0f2942;">
        <strong>Email this sheet (or a nameplate photo) to sales@flonexis.com or WhatsApp +86 134 0065 5796 for a 30-min quote:</strong>
      </div>
      <div class="rfq-grid">
        <div class="rfq-field"><strong>Exact Part No.:</strong> ${m.fullCode}</div>
        <div class="rfq-field"><strong>Quantity:</strong> _______________ pcs</div>
        <div class="rfq-field"><strong>Quote Track:</strong> [ ] Original Only  [ ] Both Original &amp; Alternative</div>
        <div class="rfq-field"><strong>Accessories:</strong> [ ] Bracket  [ ] Gauge Block  [ ] IY / Alarm</div>
        <div class="rfq-field"><strong>Destination Country / City:</strong> _______________________</div>
        <div class="rfq-field"><strong>Company &amp; Email:</strong> _______________________________</div>
      </div>
    </div>

    <div class="cta-bar">
      <div>
        <strong>Flonexis — Global B2B Industrial Instrumentation Supplier</strong><br />
        12-Month Factory Warranty • Worldwide Air Shipping (DHL / FedEx / UPS)
      </div>
      <div style="text-align:right;">
        <a href="https://flonexis.com/contact">Request Quote Online →</a><br />
        <span>sales@flonexis.com</span>
      </div>
    </div>

    <div class="disclaimer">
      <strong>Independent Supplier Disclaimer:</strong> Flonexis is an independent B2B wholesale supplier and exporter of industrial instrumentation and process control spare parts. This reference datasheet has been independently compiled by Flonexis from publicly known technical specifications to assist engineers with MLFB part-number identification. All trademarks (including Siemens®, SIPART PS2®, Bray®, and Series 6A®) belong to their respective owners and are used strictly for identification and cross-reference purposes. Always confirm hazardous-area approvals with official manufacturer documentation prior to commissioning.
    </div>
  </div>

  <div class="footer">
    <span>Flonexis Independent Reference Datasheet • ${m.fullCode}</span>
    <span>Page 2 of 2 • https://flonexis.com</span>
  </div>
</div>

</body>
</html>`;
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "flonexis-ps2-adv-"));
const packLines = [
  "# Scribd / LinkedIn Upload Pack — Siemens SIPART PS2 & Bray 6A High-Margin Variants (20 PDFs)",
  "",
  "Copy-paste ready titles, descriptions, and tags for each generated 2-page PDF.",
  "",
];

for (const m of ITEMS) {
  const htmlPath = path.join(tmpDir, `${m.fileName}.html`);
  const pdfPath = path.join(OUT_DIR, m.fileName);

  fs.writeFileSync(htmlPath, buildHtml(m), "utf8");
  execFileSync(
    CHROME_PATH,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-pdf-header-footer",
      `--print-to-pdf=${pdfPath}`,
      `file:///${htmlPath.replace(/\\/g, "/")}`,
    ],
    { stdio: "pipe" }
  );

  const stats = fs.statSync(pdfPath);
  console.log(`Generated: ${m.fileName} (${Math.round(stats.size / 1024)} KB)`);

  packLines.push(
    `## ${m.fullCode}${m.brayCode ? ` / ${m.brayCode}` : ""}`,
    `- **File:** \`artifacts/ahwaz-website/public/datasheets/${m.fileName}\``,
    `- **Website URL:** https://flonexis.com/datasheets/${m.fileName}`,
    `- **Scribd Title:** ${m.fullCode} Datasheet & MLFB Decoder | Siemens SIPART PS2 (${m.enc.short}${m.brayCode ? ` / Bray ${m.brayCode}` : ""})`,
    `- **Description:** Independent 2-page decoded MLFB reference datasheet for Siemens SIPART PS2 ${m.fullCode}${m.brayCode ? ` (Bray Series 6A equivalent: ${m.brayCode})` : ""}. Configuration: ${m.actingLabel}, ${m.wireLabel}, ${m.enc.short}, ${m.exLabel}, ${m.threadLabel}${m.zCode ? `, Option -Z ${m.zCode} (${m.zInfo.label})` : ""}. Includes 16-digit decoder, mounting/gauge/pneumatic block (${m.blockCode}) accessories checklist, and dual-track OEM/alternative RFQ sheet. 30-min quote at https://flonexis.com/contact (sales@flonexis.com | WhatsApp +86 134 0065 5796).`,
    `- **Tags:** ${m.fullCode}, ${m.baseCode}${m.brayCode ? `, ${m.brayCode}, Bray Series 6A` : ""}, Siemens SIPART PS2, ${m.enc.short}, ${m.isExD ? "Ex d Flameproof" : "Ex i"}, ${m.blockCode}, Valve Positioner Datasheet`,
    ""
  );
}

fs.writeFileSync(PACK_PATH, packLines.join("\n"), "utf8");
fs.rmSync(tmpDir, { recursive: true, force: true });
console.log(`Wrote upload pack: ${PACK_PATH} (${ITEMS.length} PDFs)`);
