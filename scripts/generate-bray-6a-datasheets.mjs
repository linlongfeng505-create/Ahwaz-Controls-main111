import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";
import os from "os";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const OUT_DIR = path.resolve("artifacts/ahwaz-website/public/datasheets");

fs.mkdirSync(OUT_DIR, { recursive: true });

const MODELS = [
  {
    brayCode: "6A-6DR5010-0NG00-0AA0",
    siemensCode: "6DR5010-0NG00-0AA0",
    actingDigit: "1",
    actingLabel: "Single-Acting (Spring-Return / Fail-Safe)",
    actingNote: "Designed for spring-return pneumatic actuators with a single air output port.",
    threadDigit: "G",
    threadLabel: "Electrical: M20 × 1.5 | Pneumatic: G ¼",
    threadNote: "Standard IEC / European metric conduit and G-thread air connections.",
    pneumaticBlock: "Siemens C73451-A430-D80 (Single-Acting Pneumatic Block)",
    pneumaticUrl: "https://flonexis.com/Siemens/Siemens-C73451-A430-D80-Pneumatic-Block-(Single-Acting)-for-SIPART-PS2",
    regionFocus: "International / IEC / Power & Chemical Plants",
  },
  {
    brayCode: "6A-6DR5020-0NG00-0AA0",
    siemensCode: "6DR5020-0NG00-0AA0",
    actingDigit: "2",
    actingLabel: "Double-Acting",
    actingNote: "Designed for double-acting actuators controlling air pressure on both piston ports.",
    threadDigit: "G",
    threadLabel: "Electrical: M20 × 1.5 | Pneumatic: G ¼",
    threadNote: "Standard IEC / European metric conduit and G-thread air connections.",
    pneumaticBlock: "Siemens C73451-A430-D81 (Double-Acting Pneumatic Block)",
    pneumaticUrl: "https://flonexis.com/Siemens/Siemens-C73451-A430-D81-Pneumatic-Block-(Double-Acting)-for-SIPART-PS2",
    regionFocus: "International / IEC / Power & Chemical Plants",
  },
  {
    brayCode: "6A-6DR5010-0NN00-0AA0",
    siemensCode: "6DR5010-0NN00-0AA0",
    actingDigit: "1",
    actingLabel: "Single-Acting (Spring-Return / Fail-Safe)",
    actingNote: "Designed for spring-return pneumatic actuators with a single air output port.",
    threadDigit: "N",
    threadLabel: "Electrical: ½-14 NPT | Pneumatic: ¼-18 NPT",
    threadNote: "Standard North American / global oil & gas NPT conduit and air ports.",
    pneumaticBlock: "Siemens C73451-A430-D80 (Single-Acting Pneumatic Block)",
    pneumaticUrl: "https://flonexis.com/Siemens/Siemens-C73451-A430-D80-Pneumatic-Block-(Single-Acting)-for-SIPART-PS2",
    regionFocus: "North America / Oil & Gas / NPT Plants",
  },
  {
    brayCode: "6A-6DR5020-0NN00-0AA0",
    siemensCode: "6DR5020-0NN00-0AA0",
    actingDigit: "2",
    actingLabel: "Double-Acting",
    actingNote: "Designed for double-acting actuators controlling air pressure on both piston ports.",
    threadDigit: "N",
    threadLabel: "Electrical: ½-14 NPT | Pneumatic: ¼-18 NPT",
    threadNote: "Standard North American / global oil & gas NPT conduit and air ports.",
    pneumaticBlock: "Siemens C73451-A430-D81 (Double-Acting Pneumatic Block)",
    pneumaticUrl: "https://flonexis.com/Siemens/Siemens-C73451-A430-D81-Pneumatic-Block-(Double-Acting)-for-SIPART-PS2",
    regionFocus: "North America / Oil & Gas / NPT Plants",
  },
];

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
  .spec-val { font-size: 9pt; font-weight: 600; color: #0f2942; margin-top: 1px; }

  .callout {
    background: #fff7ed;
    border: 1px solid #fdba74;
    padding: 9px 12px;
    margin: 8px 0;
    font-size: 8.5pt;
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
        <strong>Configuration:</strong> ${m.actingLabel} • 4–20 mA (Non-HART) • Polycarbonate IP66 / Type 4X • Non-Ex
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
          <td class="code-cell">0</td>
          <td>Communication Protocol</td>
          <td>4–20 mA Analog (Without HART)</td>
          <td>2-wire loop-powered standard control signal</td>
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
          <td class="code-cell">N</td>
          <td>Explosion Protection</td>
          <td>Non-Ex (General Purpose / Safe Area)</td>
          <td>For non-hazardous area installations only</td>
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
        <div class="spec-val">4–20 mA DC, 2-wire (Non-HART)</div>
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
        <div class="spec-label">Ingress Protection</div>
        <div class="spec-val">IP66 / NEMA Type 4X</div>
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
      <li><strong>Confirm Actuator Match:</strong> Confirm your actuator matches <strong>${m.actingLabel}</strong>. Plug unused exhaust/output ports properly with rated fittings for your thread standard (<strong>${m.threadDigit === "G" ? "G ¼" : "¼-18 NPT"}</strong>).</li>
      <li><strong>Electrical Wiring:</strong> Connect 4–20 mA DC loop power observing polarity. Use an appropriate IP66 cable gland matching <strong>${m.threadDigit === "G" ? "M20 × 1.5" : "½-14 NPT"}</strong> to preserve enclosure sealing.</li>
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
          <td>Check filter-regulator; inspect or replace pneumatic block (<code>${m.actingDigit === "1" ? "D80" : "D81"}</code>)</td>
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
}

fs.rmSync(tmpDir, { recursive: true, force: true });
