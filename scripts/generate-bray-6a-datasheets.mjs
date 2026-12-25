import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";
import os from "os";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const OUT_DIR = path.resolve("artifacts/ahwaz-website/public/datasheets");
const PACK_PATH = path.resolve("scripts/scribd-upload-pack.md");

fs.mkdirSync(OUT_DIR, { recursive: true });

const CONFIGS = [
  // Group 1: 4–20 mA (Non-HART), Non-Ex
  { comm: "0", act: "1", ex: "N", thread: "G" },
  { comm: "0", act: "2", ex: "N", thread: "G" },
  { comm: "0", act: "1", ex: "N", thread: "N" },
  { comm: "0", act: "2", ex: "N", thread: "N" },
  // Group 2: HART (4–20 mA), Non-Ex
  { comm: "1", act: "1", ex: "N", thread: "G" },
  { comm: "1", act: "2", ex: "N", thread: "G" },
  { comm: "1", act: "1", ex: "N", thread: "N" },
  { comm: "1", act: "2", ex: "N", thread: "N" },
  // Group 3: HART (4–20 mA), Intrinsically Safe (Ex i)
  { comm: "1", act: "1", ex: "E", thread: "G" },
  { comm: "1", act: "2", ex: "E", thread: "G" },
  { comm: "1", act: "1", ex: "E", thread: "N" },
  { comm: "1", act: "2", ex: "E", thread: "N" },
];

const MODELS = CONFIGS.map((c) => {
  const siemensCode = `6DR5${c.comm}${c.act}0-0${c.ex}${c.thread}00-0AA0`;
  const brayCode = `6A-${siemensCode}`;
  const isHart = c.comm === "1";
  const isSingle = c.act === "1";
  const isExI = c.ex === "E";
  const isG = c.thread === "G";

  return {
    brayCode,
    siemensCode,
    commDigit: c.comm,
    commShort: isHart ? "4–20 mA with HART" : "4–20 mA (Non-HART)",
    commLabel: isHart ? "4–20 mA DC + HART Digital Communication" : "4–20 mA Analog (Without HART)",
    commNote: isHart
      ? "2-wire loop-powered with remote HART diagnostics & configuration"
      : "2-wire loop-powered standard analog control signal",
    actingDigit: c.act,
    actingShort: isSingle ? "Single-Acting" : "Double-Acting",
    actingLabel: isSingle ? "Single-Acting (Spring-Return / Fail-Safe)" : "Double-Acting",
    actingNote: isSingle
      ? "Designed for spring-return pneumatic actuators with a single air output port."
      : "Designed for double-acting actuators controlling air pressure on both piston ports.",
    exDigit: c.ex,
    exShort: isExI ? "Ex i (Intrinsically Safe)" : "Non-Ex",
    exLabel: isExI ? "Intrinsic Safety (Ex i — Requires Safety Barrier)" : "Non-Ex (General Purpose / Safe Area)",
    exNote: isExI
      ? "Certified Ex i for hazardous areas when paired with approved IS barriers."
      : "For non-hazardous / safe-area installations only.",
    threadDigit: c.thread,
    threadLabel: isG ? "Electrical: M20 × 1.5 | Pneumatic: G ¼" : "Electrical: ½-14 NPT | Pneumatic: ¼-18 NPT",
    threadShort: isG ? "M20×1.5 / G¼" : "½-14 NPT / ¼-18 NPT",
    threadNote: isG
      ? "Standard IEC / European metric conduit and G-thread air connections."
      : "Standard North American / global oil & gas NPT conduit and air ports.",
    elecThread: isG ? "M20 × 1.5" : "½-14 NPT",
    pneuThread: isG ? "G ¼" : "¼-18 NPT",
    pneumaticBlock: isSingle
      ? "Siemens C73451-A430-D80 (Single-Acting Pneumatic Block)"
      : "Siemens C73451-A430-D81 (Double-Acting Pneumatic Block)",
    blockShort: isSingle ? "D80" : "D81",
    pneumaticUrl: isSingle
      ? "https://flonexis.com/Siemens/Siemens-C73451-A430-D80-Pneumatic-Block-(Single-Acting)-for-SIPART-PS2"
      : "https://flonexis.com/Siemens/Siemens-C73451-A430-D81-Pneumatic-Block-(Double-Acting)-for-SIPART-PS2",
    regionFocus: isG
      ? "International / IEC / Power & Chemical Plants"
      : "North America / Oil & Gas / NPT Plants",
  };
});

function buildHtml(m) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>${m.brayCode} Datasheet | Flonexis</title>
<style>
  @page { size: A4; margin: 9mm 13mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: "Segoe UI", Inter, Arial, sans-serif;
    color: #1e293b;
    font-size: 9pt;
    line-height: 1.38;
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
    padding: 11px 16px;
    border-bottom: 4px solid #e07b15;
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
  }
  .brand { font-size: 16pt; font-weight: 800; letter-spacing: 0.8px; }
  .brand span { color: #e07b15; }
  .subtitle { font-size: 7.5pt; text-transform: uppercase; letter-spacing: 1.4px; color: #cbd5e1; margin-top: 2px; }
  .header-right { text-align: right; font-size: 8pt; color: #e2e8f0; }

  .hero-box {
    border: 1.5px solid #cbd5e1;
    border-left: 5px solid #e07b15;
    background: #f8fafc;
    padding: 9px 14px;
    margin-bottom: 10px;
  }
  .doc-tag {
    display: inline-block;
    background: #e07b15;
    color: #fff;
    font-size: 6.8pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.8px;
    padding: 2px 7px;
    border-radius: 2px;
    margin-bottom: 4px;
  }
  h1 { font-size: 15.5pt; color: #0f2942; margin-bottom: 2px; }
  .equiv { font-size: 8.6pt; color: #334155; }
  .equiv strong { color: #0f2942; }

  h2 {
    font-size: 9.8pt;
    color: #0f2942;
    border-bottom: 1.5px solid #0f2942;
    padding-bottom: 2px;
    margin: 9px 0 6px 0;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 8px;
    font-size: 8.1pt;
  }
  th, td {
    border: 1px solid #cbd5e1;
    padding: 3.8px 7px;
    text-align: left;
    vertical-align: top;
  }
  th { background: #e2e8f0; color: #0f2942; font-weight: 700; }
  tr:nth-child(even) td { background: #f8fafc; }
  .code-cell { font-family: Consolas, monospace; font-weight: 700; color: #b45309; white-space: nowrap; }

  .spec-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
    margin-bottom: 8px;
  }
  .spec-card {
    border: 1px solid #cbd5e1;
    padding: 5px 9px;
    background: #fff;
  }
  .spec-label { font-size: 7.2pt; text-transform: uppercase; color: #64748b; font-weight: 700; }
  .spec-val { font-size: 8.8pt; font-weight: 600; color: #0f2942; margin-top: 1px; }

  .callout {
    background: #fff7ed;
    border: 1px solid #fdba74;
    padding: 9px 12px;
    margin: 8px 0;
    font-size: 8.3pt;
  }
  .callout strong { color: #9a3412; }

  ul.clean { margin: 4px 0 8px 16px; font-size: 8.6pt; }
  ul.clean li { margin-bottom: 3px; }

  .rfq-box {
    border: 1.5px solid #0f2942;
    padding: 10px 14px;
    background: #f8fafc;
    margin-top: 8px;
  }
  .rfq-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px 14px;
    margin-top: 6px;
    font-size: 8.4pt;
  }
  .rfq-field {
    border-bottom: 1px dashed #64748b;
    padding: 3px 0;
    color: #334155;
  }

  .cta-bar {
    background: #0f2942;
    color: #fff;
    padding: 10px 14px;
    margin-top: 10px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 8.6pt;
  }
  .cta-bar a { color: #fdba74; text-decoration: none; font-weight: 700; }

  .footer {
    border-top: 1px solid #cbd5e1;
    padding-top: 6px;
    margin-top: 10px;
    font-size: 7.2pt;
    color: #64748b;
    display: flex;
    justify-content: space-between;
  }
  .disclaimer {
    margin-top: 8px;
    font-size: 7pt;
    color: #64748b;
    background: #f1f5f9;
    padding: 6px 9px;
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
      <div class="doc-tag">Decoded Reference Datasheet • Smart Valve Positioner</div>
      <h1>Bray Series 6A — ${m.brayCode}</h1>
      <div class="equiv">
        <strong>Platform Cross-Reference:</strong> Siemens SIPART PS2 Equivalent Code <strong>${m.siemensCode}</strong><br />
        <strong>Configuration:</strong> ${m.actingLabel} • ${m.commShort} • Polycarbonate IP66 / Type 4X • ${m.exShort}
      </div>
    </div>

    <h2>1. Ordering Code Suffix Decoder (${m.brayCode})</h2>
    <table>
      <thead>
        <tr>
          <th style="width:16%">Segment</th>
          <th style="width:24%">Feature Position</th>
          <th style="width:30%">Decoded Value</th>
          <th style="width:30%">Engineering Note</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="code-cell">6A-</td>
          <td>Bray Product Line</td>
          <td>Bray Series 6A Smart Positioner</td>
          <td>OEM/co-branded on Siemens SIPART PS2 platform</td>
        </tr>
        <tr>
          <td class="code-cell">6DR5</td>
          <td>Core Positioner Family</td>
          <td>SIPART PS2 Microprocessor Positioner</td>
          <td>Piezo valve control; ultra-low air consumption</td>
        </tr>
        <tr>
          <td class="code-cell">${m.commDigit}</td>
          <td>Communication Protocol</td>
          <td><strong>${m.commLabel}</strong></td>
          <td>${m.commNote}</td>
        </tr>
        <tr>
          <td class="code-cell">${m.actingDigit}</td>
          <td>Actuator Action</td>
          <td><strong>${m.actingLabel}</strong></td>
          <td>${m.actingNote}</td>
        </tr>
        <tr>
          <td class="code-cell">0</td>
          <td>Enclosure Material</td>
          <td>Glass-Fiber Reinforced Polycarbonate</td>
          <td>Lightweight Makrolon housing (approx. 0.9 kg)</td>
        </tr>
        <tr>
          <td class="code-cell">${m.exDigit}</td>
          <td>Explosion Protection</td>
          <td><strong>${m.exLabel}</strong></td>
          <td>${m.exNote}</td>
        </tr>
        <tr>
          <td class="code-cell">${m.threadDigit}</td>
          <td>Electrical / Air Ports</td>
          <td><strong>${m.threadLabel}</strong></td>
          <td>${m.threadNote}</td>
        </tr>
        <tr>
          <td class="code-cell">0</td>
          <td>Limit Monitor Module</td>
          <td>None (Standard Base Unit)</td>
          <td>Optional limit switch modules sold separately</td>
        </tr>
        <tr>
          <td class="code-cell">0</td>
          <td>Option / Feedback Module</td>
          <td>None (Standard Base Unit)</td>
          <td>Optional 4–20 mA feedback module (IY) available</td>
        </tr>
        <tr>
          <td class="code-cell">-0AA0</td>
          <td>Standard Execution</td>
          <td>Factory Standard Design</td>
          <td>Standard LCD display with local pushbuttons</td>
        </tr>
      </tbody>
    </table>

    <h2>2. Key Technical Specifications</h2>
    <div class="spec-grid">
      <div class="spec-card">
        <div class="spec-label">Input Control Signal</div>
        <div class="spec-val">${m.commShort}, 2-wire</div>
      </div>
      <div class="spec-card">
        <div class="spec-label">Pneumatic Supply Pressure</div>
        <div class="spec-val">1.4 to 7 bar (20 to 100 psi)</div>
      </div>
      <div class="spec-card">
        <div class="spec-label">Control Technology</div>
        <div class="spec-val">Piezo Valve (Zero Steady-State Bleed)</div>
      </div>
      <div class="spec-card">
        <div class="spec-label">Hazardous Area / Enclosure</div>
        <div class="spec-val">${m.exShort} • IP66 / NEMA Type 4X</div>
      </div>
      <div class="spec-card">
        <div class="spec-label">Connection Threads</div>
        <div class="spec-val">${m.threadLabel}</div>
      </div>
      <div class="spec-card">
        <div class="spec-label">Approximate Unit Weight</div>
        <div class="spec-val">0.9 kg (2.0 lbs) — Easy Air Freight</div>
      </div>
      <div class="spec-card">
        <div class="spec-label">Mounting Interfaces</div>
        <div class="spec-val">VDI/VDE 3845 (Part-Turn) / NAMUR (Linear)</div>
      </div>
      <div class="spec-card">
        <div class="spec-label">Target Plant Environments</div>
        <div class="spec-val">${m.regionFocus}</div>
      </div>
    </div>

    <div class="callout">
      <strong>Spare Parts Compatibility Tip:</strong> Because Bray Series 6A (<code>6A-6DR5...</code>) uses the Siemens SIPART PS2 internal architecture, compatible pneumatic blocks and field spare parts can often be cross-referenced directly:<br />
      • Matching Pneumatic Block: <a href="${m.pneumaticUrl}">${m.pneumaticBlock}</a><br />
      • Full Architecture &amp; Spare Parts Guide: <a href="https://flonexis.com/articles/sipart-ps2-complete-parts-structure-guide-part-numbers-specs-replacement-1784185553673">SIPART PS2 Complete Parts &amp; Structure Guide</a>
    </div>
  </div>

  <div class="footer">
    <span>Flonexis Independent Reference Datasheet • ${m.brayCode}</span>
    <span>Page 1 of 2 • https://flonexis.com</span>
  </div>
</div>

<!-- PAGE 2 -->
<div class="page">
  <div>
    <div class="header">
      <div>
        <div class="brand">FLONEXIS<span>.</span></div>
        <div class="subtitle">Commissioning Checklist &amp; Fast Quote Guide</div>
      </div>
      <div class="header-right">
        <div><strong>Part Number:</strong> ${m.brayCode}</div>
        <div><strong>Response Time:</strong> Within 30 min (Business Hrs)</div>
      </div>
    </div>

    <h2>3. Field Installation &amp; Auto-Initialization Checklist</h2>
    <ul class="clean">
      <li><strong>Verify Air Quality:</strong> Supply clean, dry, oil-free instrument air (ISO 8573-1 class recommended) regulated within 1.4–7 bar (20–100 psi) to protect the internal piezo valve assembly.</li>
      <li><strong>Confirm Actuator Match:</strong> Confirm your actuator matches <strong>${m.actingLabel}</strong>. Plug unused exhaust/output ports properly with rated fittings for your thread standard (<strong>${m.pneuThread}</strong>).</li>
      <li><strong>Electrical Wiring${m.exDigit === "E" ? " (Ex i Barrier Required)" : ""}:</strong> Connect ${m.commShort} loop power observing polarity${m.exDigit === "E" ? " via a certified intrinsically safe barrier" : ""}. Use an IP66 cable gland matching <strong>${m.elecThread}</strong>.</li>
      <li><strong>Mechanical Coupling:</strong> Ensure the feedback shaft/lever moves smoothly through the full stroke (0%–100%) without mechanical binding before starting auto-initialization (<code>AUT</code>).</li>
      <li><strong>Tight-Closing &amp; Travel Stops:</strong> Run automatic initialization after setting actuator direction and end-stops; confirm smooth tracking across 4 mA, 12 mA, and 20 mA test points.</li>
    </ul>

    <h2>4. Common Field Failure Checks (Before Replacing Whole Unit)</h2>
    <table>
      <thead>
        <tr>
          <th style="width:28%">Observed Symptom</th>
          <th style="width:36%">Likely Root Cause</th>
          <th style="width:36%">Recommended Action</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Continuous air leak / hunting</td>
          <td>Contaminated air or worn pneumatic block / piezo valve</td>
          <td>Check filter-regulator; inspect or replace pneumatic block (<code>${m.blockShort}</code>)</td>
        </tr>
        <tr>
          <td>Unit fails auto-initialization</td>
          <td>Mechanical backlash, wrong acting mode, or low supply pressure</td>
          <td>Verify coupling tightness, supply ≥ 1.4 bar, and correct actuator mode</td>
        </tr>
        <tr>
          <td>No LCD display / unresponsive</td>
          <td>4–20 mA loop open, reversed polarity, or moisture ingress</td>
          <td>Measure loop current &amp; voltage at terminals; inspect gland seals</td>
        </tr>
        <tr>
          <td>Slow stroking / sluggish response</td>
          <td>Undersized exhaust/supply tubing or restricted muffler</td>
          <td>Clean exhaust restrictor/muffler; check tubing diameter and kinks</td>
        </tr>
      </tbody>
    </table>

    <h2>5. Fast RFQ / Quote Request Sheet</h2>
    <div class="rfq-box">
      <div style="font-size:8.4pt; color:#0f2942;">
        <strong>Need pricing, lead time, or an alternative quote?</strong> Email these details (plus a nameplate photo if replacing an existing unit) to <strong>sales@flonexis.com</strong> or WhatsApp <strong>+86 134 0065 5796</strong>:
      </div>
      <div class="rfq-grid">
        <div class="rfq-field"><strong>Part Number:</strong> ${m.brayCode}</div>
        <div class="rfq-field"><strong>Quantity Needed:</strong> _______________ pcs</div>
        <div class="rfq-field"><strong>Accept Siemens (${m.siemensCode})?</strong> [ ] Yes [ ] Bray Only</div>
        <div class="rfq-field"><strong>Optional Modules Needed:</strong> [ ] Gauge [ ] Feedback [ ] Switches</div>
        <div class="rfq-field"><strong>Destination Country / City:</strong> _______________________</div>
        <div class="rfq-field"><strong>Company &amp; Contact Email:</strong> _______________________</div>
        <div class="rfq-field"><strong>Required Delivery Urgency:</strong> [ ] Stock/Air [ ] Standard</div>
        <div class="rfq-field"><strong>Target Notes / Tag No.:</strong> ___________________________</div>
      </div>
    </div>

    <div class="cta-bar">
      <div>
        <strong>Flonexis — Global B2B Industrial Instrumentation Supplier</strong><br />
        12-Month Factory Warranty • Worldwide Air/Express Shipping (DHL / FedEx / UPS)
      </div>
      <div style="text-align:right;">
        <a href="https://flonexis.com/contact">Request Quote Online →</a><br />
        <span>sales@flonexis.com</span>
      </div>
    </div>

    <div class="disclaimer">
      <strong>Independent Supplier Disclaimer:</strong> Flonexis is an independent B2B wholesale supplier and exporter of industrial instrumentation and process control spare parts. This reference datasheet has been independently compiled by Flonexis from publicly known technical specifications to assist procurement and maintenance engineers with part-number identification. All product names, series designations, and trademarks (including Bray®, Series 6A®, Siemens®, and SIPART PS2®) are the property of their respective owners and are used strictly for identification and cross-reference purposes. Always verify final hazardous-area ratings, dimensions, and installation safety requirements with the original manufacturer documentation before commissioning.
    </div>
  </div>

  <div class="footer">
    <span>Flonexis Independent Reference Datasheet • ${m.brayCode}</span>
    <span>Page 2 of 2 • https://flonexis.com</span>
  </div>
</div>

</body>
</html>`;
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "flonexis-pdf-"));
const packLines = [
  "# Scribd / LinkedIn Upload Pack — Bray Series 6A (6A-6DR5xxx)",
  "",
  "Copy-paste ready titles, descriptions, and tags for each generated 2-page PDF.",
  "",
];

for (const m of MODELS) {
  const htmlPath = path.join(tmpDir, `${m.brayCode}.html`);
  const pdfFileName = `Flonexis-${m.brayCode}-Datasheet.pdf`;
  const pdfPath = path.join(OUT_DIR, pdfFileName);

  fs.writeFileSync(htmlPath, buildHtml(m), "utf8");
  execFileSync(CHROME_PATH, [
    "--headless=new",
    "--disable-gpu",
    "--no-pdf-header-footer",
    `--print-to-pdf=${pdfPath}`,
    `file:///${htmlPath.replace(/\\/g, "/")}`,
  ], { stdio: "pipe" });

  const stats = fs.statSync(pdfPath);
  console.log(`Generated: ${pdfFileName} (${Math.round(stats.size / 1024)} KB)`);

  packLines.push(
    `## ${m.brayCode}`,
    `- **File:** \`artifacts/ahwaz-website/public/datasheets/${pdfFileName}\``,
    `- **Website URL:** https://flonexis.com/datasheets/${pdfFileName}`,
    `- **Scribd Title:** ${m.brayCode} Datasheet & Decoder | Bray Series 6A (${m.siemensCode} Cross-Reference)`,
    `- **Description:** Independent 2-page decoded reference datasheet for the Bray Series 6A smart valve positioner ${m.brayCode} (Siemens SIPART PS2 platform equivalent: ${m.siemensCode}). Configuration: ${m.actingShort}, ${m.commShort}, ${m.exShort}, ${m.threadShort}, IP66/Type 4X polycarbonate housing. Includes suffix decoder, specs, commissioning checklist, troubleshooting guide, and fast RFQ sheet. Quote in 30 minutes at https://flonexis.com/contact (sales@flonexis.com | WhatsApp +86 134 0065 5796).`,
    `- **Tags:** ${m.brayCode}, ${m.siemensCode}, Bray Series 6A, SIPART PS2, Valve Positioner, Datasheet, ${m.actingShort}, ${m.commDigit === "1" ? "HART" : "4-20mA"}, ${m.exShort}`,
    ""
  );
}

fs.writeFileSync(PACK_PATH, packLines.join("\n"), "utf8");
fs.rmSync(tmpDir, { recursive: true, force: true });
console.log(`Wrote upload pack: ${PACK_PATH}`);
