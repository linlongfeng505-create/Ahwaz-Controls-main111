import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";
import os from "os";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const OUT_DIR = path.resolve("artifacts/ahwaz-website/public/datasheets");
const PACK_PATH = path.resolve("scripts/scribd-upload-pack-kinetrol-clyde.md");

fs.mkdirSync(OUT_DIR, { recursive: true });

const ITEMS = [
  // ── KINETROL SEAL KITS (6) ───────────────────────────────────────────────
  ...[
    {
      code: "SP054",
      model: "Model 03",
      actCodes: "030-100 / 034-100",
      vitonRef: "SPV054 (High-Temp Viton Option)",
      productUrl: "https://flonexis.com/Kinetrol/Kinetrol-030-100-%7C034-100-Pneumatic-Rotary-Actuator",
      productLabel: "Kinetrol 030-100 / 034-100 Pneumatic Rotary Actuator",
    },
    {
      code: "SP042",
      model: "Model 05",
      actCodes: "050-100 / 054-100",
      vitonRef: "SPV042 (High-Temp Viton Option)",
      productUrl: "https://flonexis.com/products",
      productLabel: "Kinetrol Pneumatic Rotary Actuators Catalog",
    },
    {
      code: "SP043",
      model: "Model 07",
      actCodes: "070-100 / 074-100",
      vitonRef: "SPV043 (High-Temp Viton Option)",
      productUrl: "https://flonexis.com/products",
      productLabel: "Kinetrol Pneumatic Rotary Actuators Catalog",
    },
    {
      code: "SP045",
      model: "Model 09",
      actCodes: "090-100 / 094-100",
      vitonRef: "SPV045 (High-Temp Viton Option)",
      productUrl: "https://flonexis.com/products",
      productLabel: "Kinetrol Pneumatic Rotary Actuators Catalog",
    },
    {
      code: "SP046",
      model: "Model 12",
      actCodes: "120-100 / 124-100 (Also referenced as SP12)",
      vitonRef: "SPV046 (High-Temp Viton Option)",
      productUrl: "https://flonexis.com/Kinetrol/Kinetrol-SP12-Seal-Kit-(Model-12-O-ring-Kit)",
      productLabel: "Kinetrol SP12 / SP046 Model 12 Seal Kit",
    },
    {
      code: "SP047",
      model: "Model 14",
      actCodes: "140-100 / 144-100",
      vitonRef: "SPV047 (High-Temp Viton Option)",
      productUrl: "https://flonexis.com/products",
      productLabel: "Kinetrol Pneumatic Rotary Actuators Catalog",
    },
  ].map((k) => ({
    fileName: `Flonexis-Kinetrol-${k.code}-${k.model.replace(/\s+/g, "-")}-Seal-Kit-Datasheet.pdf`,
    brand: "Kinetrol",
    partNumber: k.code,
    docTag: "Decoded Reference Datasheet • Rotary Actuator Seal Kit",
    heading: `Kinetrol ${k.code} — ${k.model} Seal Kit (Wear Parts Set)`,
    subLine1: `Compatible Actuators: Kinetrol ${k.model} (${k.actCodes}) — Double Acting & Spring Return`,
    subLine2: `Standard Material: Moulded Polyurethane (-40°C to +80°C) • ${k.vitonRef}`,
    section1Title: `1. Kit Identification & Included Components (${k.code})`,
    tableRows: [
      [k.code, "Standard Seal Kit Code", `Complete Wear Parts Set for Kinetrol ${k.model}`, "Restores internal vane sealing & eliminates air bypass"],
      ["Vane Seals", "Primary Dynamic Seals", "Moulded Polyurethane Double-Lip Vane Seals", "High abrasion resistance for millions of cycles"],
      ["Expanders", "Seal Energizers", "Stainless Spring-Steel Seal Expanders", "Maintains constant seal contact against housing bore"],
      ["O-Rings", "Shaft & Body Seals", "Output Shaft & End-Cap O-Ring Set", "Stops external shaft air leaks and dust ingress"],
      ["Sealant", "Case Half Joint (Ref.)", "Use Anaerobic / RTV Sealant (e.g. SP057)", "Apply sparingly to housing flange to avoid extrusion"],
      ["Viton Opt.", "High-Temp Upgrade", k.vitonRef, "Recommended for continuous service up to +100°C"],
    ],
    specs: [
      ["Official Kit Part Number", k.code],
      ["Target Actuator Frame", `Kinetrol ${k.model} (${k.actCodes})`],
      ["Standard Seal Elastomer", "Polyurethane (-40°C to +80°C / -40°F to +176°F)"],
      ["High-Temp Elastomer Option", "Viton / FKM (-20°C to +100°C / -4°F to +212°F)"],
      ["Operating Pressure Range", "Up to 7 bar (100 psi) Clean Dry Air"],
      ["Shipping Weight", "Ultra-Light (< 0.2 kg) — Fast DHL/FedEx Air"],
      ["Recommended Overhaul", "Whenever internal bypass or sluggish torque appears"],
      ["Warranty & Supply", "12-Month Factory Warranty • Global Export"],
    ],
    tipTitle: "Troubleshooting & Related Parts",
    tipLines: [
      `Related Product Page: <a href="${k.productUrl}">${k.productLabel}</a>`,
      `Air Leak Diagnosis Guide: <a href="https://flonexis.com/articles/kinetrol-actuator-air-leakage-troubleshooting-guide-internal-vs-external-leaks-1785410664843">Kinetrol Actuator Air Leakage Troubleshooting (Internal vs. External)</a>`,
      `Positioner Setup Guide: <a href="https://flonexis.com/articles/step-by-step-guide-kinetrol-el-positioner-calibration-procedure-1785411030342">Kinetrol EL Positioner Calibration Procedure</a>`,
    ],
    checklistTitle: "3. Seal Replacement & Overhaul Checklist",
    checklist: [
      "<strong>Depressurize & Isolate:</strong> Disconnect instrument air supply and verify zero residual pressure; safely lock out spring-return units before loosening case bolts.",
      "<strong>Clean Mating Surfaces:</strong> Carefully remove all old RTV/silicone sealant from the aluminum case halves without scratching the machined sealing bore.",
      "<strong>Inspect Vane & Bore:</strong> Check the internal housing bore and rotary vane edge for deep scoring or corrosion that could tear new polyurethane seals.",
      "<strong>Lubricate Properly:</strong> Apply a light coat of clean silicone or pneumatic actuator grease to the new vane seals, expanders, and shaft O-rings during assembly.",
      "<strong>Pressure & Leak Test:</strong> After curing joint sealant, cycle the actuator 10 times at 5–6 bar and verify zero exhaust port bypass at both end stops.",
    ],
    troubleRows: [
      ["Continuous air blow from exhaust port", "Worn or torn internal vane seals / weak expanders", `Install new ${k.code} seal kit and inspect housing bore`],
      ["Air leaking around output shaft", "Hardened or damaged shaft O-rings", `Replace shaft O-rings included in ${k.code}`],
      ["Reduced torque / slow stroking", "Internal air bypass across vane or low supply pressure", "Perform exhaust bypass check; overhaul seals"],
      ["Premature seal hardening / cracking", "Operating temperature > +80°C or aggressive media", `Upgrade to high-temp ${k.vitonRef}`],
    ],
    rfqExtraLabel: "Elastomer Type",
    rfqExtraVal: "[ ] Standard Polyurethane  [ ] Viton (High-Temp)",
    trademarks: "Kinetrol®",
    scribdTags: `${k.code}, Kinetrol ${k.model}, Kinetrol Seal Kit, Pneumatic Actuator Repair Kit, ${k.actCodes}, Datasheet`,
  })),

  // ── KINETROL ACTUATORS (2) ───────────────────────────────────────────────
  {
    fileName: "Flonexis-Kinetrol-030-100-034-100-Actuator-Datasheet.pdf",
    brand: "Kinetrol",
    partNumber: "030-100 / 034-100",
    docTag: "Decoded Reference Datasheet • Quarter-Turn Rotary Actuator",
    heading: "Kinetrol Model 03 — 030-100 & 034-100 Pneumatic Rotary Actuator",
    subLine1: "030-100: Double-Acting Base Unit • 034-100: Spring-Return (Fail-Safe) Unit",
    subLine2: "Single-Vane Quarter-Turn Design • Zero Backlash • Compact Die-Cast Aluminum Housing",
    section1Title: "1. Model Code Breakdown (030-100 vs. 034-100)",
    tableRows: [
      ["03", "Actuator Frame Size", "Kinetrol Model 03 Compact Quarter-Turn Actuator", "Ideal for small ball, butterfly, and damper valves"],
      ["0 / 4", "Action Type", "0 = Double-Acting (030) | 4 = Spring-Return (034)", "Spring unit provides fail-open or fail-close safety"],
      ["-100", "Standard Build", "Standard Metric/BSP Porting & Male Square Drive", "Direct-mount modular interface for Kinetrol accessories"],
      ["SP054", "Matching Seal Kit", "Standard Polyurethane Seal Kit for Model 03", "Recommended spare kit for preventive maintenance"],
      ["EL / AP", "Positioner Options", "Compatible with Kinetrol EL / AP Positioners", "Modulating 4–20 mA or 3–15 psi control ready"],
    ],
    specs: [
      ["Model Numbers", "030-100 (Double-Acting) / 034-100 (Spring-Return)"],
      ["Rotation Angle", "90° Quarter-Turn (Adjustable Travel Stops)"],
      ["Operating Pressure", "Up to 7 bar (100 psi) Filtered Dry Air"],
      ["Temperature Range", "-40°C to +80°C Standard (-20°C to +100°C Viton)"],
      ["Housing Construction", "Pressure Die-Cast Aluminum Alloy, Epoxy Coated"],
      ["Seal Technology", "Single Moving Vane, Zero Backlash, Low Friction"],
      ["Matching Spare Seal Kit", "Kinetrol SP054 (Standard) / SPV054 (Viton)"],
      ["Warranty & Shipping", "12-Month Warranty • Fast Global Air Freight"],
    ],
    tipTitle: "Direct Links & Maintenance Resources",
    tipLines: [
      `Product Page: <a href="https://flonexis.com/Kinetrol/Kinetrol-030-100-%7C034-100-Pneumatic-Rotary-Actuator">Kinetrol 030-100 / 034-100 Pneumatic Rotary Actuator</a>`,
      `Air Leakage Troubleshooting: <a href="https://flonexis.com/articles/kinetrol-actuator-air-leakage-troubleshooting-guide-internal-vs-external-leaks-1785410664843">Internal vs. External Leak Diagnosis Guide</a>`,
      `EL Positioner Calibration: <a href="https://flonexis.com/articles/step-by-step-guide-kinetrol-el-positioner-calibration-procedure-1785411030342">Step-by-Step Kinetrol EL Calibration Procedure</a>`,
    ],
    checklistTitle: "3. Installation & Commissioning Checklist",
    checklist: [
      "<strong>Verify Valve Torque:</strong> Confirm breakaway valve torque plus safety factor is within Model 03 rated output at your plant's minimum air supply pressure.",
      "<strong>Check Fail-Safe Direction:</strong> For 034-100 spring-return units, confirm clockwise vs. counter-clockwise spring fail direction before bolting to the valve bracket.",
      "<strong>Air Supply Filtration:</strong> Install a 40-micron (or finer) air filter-regulator; clean dry air maximizes vane seal life.",
      "<strong>Check Coupler Alignment:</strong> Ensure zero radial side-load between the actuator square drive and the valve stem to prevent shaft seal wear.",
      "<strong>Verify End-Stops:</strong> Cycle open/closed several times and confirm exact 0° and 90° valve alignment.",
    ],
    troubleRows: [
      ["Actuator stalls mid-stroke", "Low supply air pressure or valve torque increased", "Verify >= 5.5 bar at port; check valve stem friction"],
      ["Air leaking from opposite port", "Internal vane seal wear", "Overhaul with Kinetrol SP054 seal kit"],
      ["Spring unit fails to close fully", "Incorrect spring tension or valve seat obstruction", "Inspect valve seat and spring return housing"],
      ["Erratic modulating control", "Positioner calibration drift or air line restriction", "Recalibrate EL/AP positioner and check air regulator"],
    ],
    rfqExtraLabel: "Actuator Variant",
    rfqExtraVal: "[ ] 030-100 (Double)  [ ] 034-100 (Spring)  [ ] + SP054 Kit",
    trademarks: "Kinetrol®",
    scribdTags: "Kinetrol 030-100, Kinetrol 034-100, Kinetrol Model 03, Pneumatic Rotary Actuator, SP054, Datasheet",
  },
  {
    fileName: "Flonexis-Kinetrol-124-100-Actuator-Datasheet.pdf",
    brand: "Kinetrol",
    partNumber: "124-100",
    docTag: "Decoded Reference Datasheet • Heavy-Duty Rotary Actuator",
    heading: "Kinetrol Model 12 — 124-100 Spring-Return Pneumatic Rotary Actuator",
    subLine1: "124-100: Heavy-Duty Spring-Return (Fail-Safe) • Matching Double-Acting: 120-100",
    subLine2: "High-Torque Single-Vane Design • Direct Modular Mounting for Positioners & Limit Switches",
    section1Title: "1. Model Code Breakdown (124-100)",
    tableRows: [
      ["12", "Actuator Frame Size", "Kinetrol Model 12 High-Torque Actuator", "Designed for larger butterfly, ball & process valves"],
      ["4", "Action Type", "Spring-Return (Fail-Safe)", "Clock-type enclosed spring pack for high reliability"],
      ["-100", "Standard Build", "Standard Porting & Male Square Output Drive", "Ready for direct-mount EL positioner or switchbox"],
      ["SP046", "Matching Seal Kit", "Official Model 12 Seal Kit (Also ref. SP12)", "Essential overhaul kit for preventative maintenance"],
      ["120-100", "Double-Acting Pair", "Model 12 Double-Acting Base Actuator", "Available if spring-return fail-safe is not required"],
    ],
    specs: [
      ["Model Number", "124-100 (Spring-Return) / 120-100 (Double-Acting)"],
      ["Rotation Angle", "90° Quarter-Turn, Single Moving Vane"],
      ["Operating Air Supply", "Up to 7 bar (100 psi) Clean Dry Instrument Air"],
      ["Temperature Rating", "-40°C to +80°C Standard (-20°C to +100°C Viton)"],
      ["Housing Material", "Epoxy-Coated Die-Cast Aluminum Alloy"],
      ["Matching Spare Seal Kit", "Kinetrol SP046 / SP12 Model 12 Seal Kit"],
      ["Control Accessories", "EL / AP Positioner, Limit Switch Box, Solenoid"],
      ["Warranty & Delivery", "12-Month Warranty • Global Export Packaging"],
    ],
    tipTitle: "Direct Links & Spare Parts Cross-Reference",
    tipLines: [
      `Actuator Product Page: <a href="https://flonexis.com/Kinetrol/Kinetrol-124-100-Pneumatic-Rotary-Actuator">Kinetrol 124-100 Pneumatic Rotary Actuator</a>`,
      `Matching Seal Kit: <a href="https://flonexis.com/Kinetrol/Kinetrol-SP12-Seal-Kit-(Model-12-O-ring-Kit)">Kinetrol SP12 / SP046 Model 12 Seal Kit</a>`,
      `Air Leak Guide: <a href="https://flonexis.com/articles/kinetrol-actuator-air-leakage-troubleshooting-guide-internal-vs-external-leaks-1785410664843">Kinetrol Actuator Air Leakage Troubleshooting Guide</a>`,
    ],
    checklistTitle: "3. Installation & Safety Commissioning Checklist",
    checklist: [
      "<strong>Spring Pack Safety:</strong> Never disassemble the Model 12 spring housing without following Kinetrol spring-tension release procedures.",
      "<strong>Verify Minimum Plant Air:</strong> Ensure supply tubing and solenoid Cv are adequately sized so Model 12 strokes smoothly without pressure drop.",
      "<strong>Confirm Fail Direction:</strong> Verify clockwise (CW) or counter-clockwise (CCW) spring return matches valve fail-open / fail-closed P&ID requirements.",
      "<strong>Check Alignment & Bracket:</strong> Confirm rigid bracket mounting and zero side-load on the square drive coupling.",
      "<strong>Keep Spare Kit On Hand:</strong> Stock at least one SP046 (SP12) seal kit per critical valve loop to avoid unplanned outage delays.",
    ],
    troubleRows: [
      ["Air venting continuously from exhaust", "Internal vane seal bypass inside Model 12 housing", "Overhaul with Kinetrol SP046 / SP12 seal kit"],
      ["Slow opening / sluggish stroke", "Undersized solenoid valve or restricted exhaust", "Check solenoid Cv, tubing ID, and exhaust muffler"],
      ["Shaft air leak at bottom/top", "Worn shaft O-rings or coupling misalignment", "Replace O-rings (SP046) and re-align bracket"],
      ["Positioner hunting on modulating service", "Excessive friction or uncalibrated feedback cam", "Service valve packing and recalibrate EL positioner"],
    ],
    rfqExtraLabel: "Required Configuration",
    rfqExtraVal: "[ ] 124-100 (Spring)  [ ] 120-100 (Double)  [ ] + SP046 Kit",
    trademarks: "Kinetrol®",
    scribdTags: "Kinetrol 124-100, Kinetrol Model 12, Spring Return Actuator, SP046, SP12, Pneumatic Actuator Datasheet",
  },

  // ── CLYDE BERGEMANN DOME VALVE SPARE PARTS (7) ───────────────────────────
  {
    fileName: "Flonexis-Clyde-Bergemann-M7993-Dome-Valve-Seal-Kit-Datasheet.pdf",
    brand: "Clyde Bergemann",
    partNumber: "M7993",
    docTag: "Decoded Reference Datasheet • Dome Valve Overhaul Kit",
    heading: "Clyde Bergemann M7993 — Dome Valve Seal Kit",
    subLine1: "Complete Soft-Goods Overhaul Kit for Clyde Bergemann Heavy-Duty Dome Valves (DN400 Class)",
    subLine2: "Restores Pressure-Tight Inflatable Sealing in Fly Ash, Cement & Bulk Solids Conveying Systems",
    section1Title: "1. Part Overview & Typical Overhaul Kit Contents (M7993)",
    tableRows: [
      ["M7993", "Primary Kit Number", "Clyde Bergemann Dome Valve Seal Kit", "OEM-grade overhaul set for scheduled valve maintenance"],
      ["Insert Seal", "Inflatable Pressure Seal", "High-Temp Wear-Resistant Elastomer Ring", "Inflates against spherical dome for airtight closure"],
      ["Shims / Pads", "Clearance Adjustment", "Multi-Thickness Rubber Backing Shims (0.4–1.5 mm)", "Sets exact 1–2 mm clearance between dome and seal"],
      ["O-Rings", "Secondary Static Seals", "Shaft & Flange Sealing O-Ring Set", "Prevents conveying air leaks around dome shaft"],
      ["Application", "Conveying Media", "Fly Ash, Coal Dust, Cement, Abrasive Powders", "Dense-phase pneumatic ash handling & silo isolation"],
    ],
    specs: [
      ["Part Number", "M7993"],
      ["Equipment Compatibility", "Clyde Bergemann Heavy-Duty Dome Valves (DN400)"],
      ["Primary Function", "Pressure-Tight Inflatable Closure Overhaul"],
      ["Elastomer Options", "Standard EPDM / High-Temp Viton (FKM) / Silicone"],
      ["Typical Seal Inflation Pressure", "1.0–1.5 bar above conveying line pressure"],
      ["Industries Served", "Coal-Fired Power Plants, Cement, Petrochemical"],
      ["Inspection Interval", "Every major boiler outage or on low-pressure alarm"],
      ["Warranty & Export", "12-Month Warranty • Fast Air Freight Worldwide"],
    ],
    tipTitle: "Related Product & Clyde Dome Valve Guides",
    tipLines: [
      `Product Page: <a href="https://flonexis.com/Clyde/Clyde-Bergemann-M7993-Dome-Valve-Seal-Kit">Clyde Bergemann M7993 Dome Valve Seal Kit</a>`,
      `6-Step Replacement SOP: <a href="https://flonexis.com/articles/clyde-dome-valve-seal-replacement-sop-6-step-installation-commissioning-guide-1785324734289">Clyde Dome Valve Seal Replacement SOP</a>`,
      `Seal Leak Troubleshooting: <a href="https://flonexis.com/articles/clyde-dome-valve-troubleshooting-fixing-inflatable-seal-leaks-timing-issues-1785324732441">Fixing Inflatable Seal Leaks &amp; Timing Issues</a>`,
    ],
    checklistTitle: "3. Seal Kit Installation & Clearance Setting Checklist",
    checklist: [
      "<strong>Isolate Conveying Line:</strong> Depressurize ash transmitter/vessel and lock out pneumatic air supply before opening the dome valve top plate.",
      "<strong>Inspect Dome Surface:</strong> Check the cast dome hemisphere for abrasive grooving; severe grooves will rapidly cut a new inflatable seal.",
      "<strong>Set Seal-to-Dome Clearance:</strong> Use backing shims to achieve uniform 1.0–2.0 mm clearance when the seal is deflated so the dome swings freely without rubbing.",
      "<strong>Verify Deflation Before Opening:</strong> Confirm PLC timer/interlock fully vents seal air before the cylinder rotates the dome open — rubbing under pressure destroys seals.",
      "<strong>Soap-Bubble Pressure Test:</strong> Inflate seal to operating pressure (typically 4–6 bar) and verify zero pressure drop across the pressure switch interlock.",
    ],
    troubleRows: [
      ["Low seal pressure alarm", "Pin-hole tear in inflatable seal or leaking air fitting", "Pressure-test seal independently; replace with M7993"],
      ["Rapid premature seal wear", "Dome opening before seal fully deflates (PLC timing)", "Verify seal deflation timer and pressure switch interlock"],
      ["Ash blowing past closed dome", "Excessive gap (> 2 mm) or insufficient seal pressure", "Re-shim seal clearance and confirm inflation regulator"],
      ["Heat hardening / brittle rubber", "Material temperature exceeding standard elastomer limit", "Specify high-temp Viton or silicone seal upgrade"],
    ],
    rfqExtraLabel: "Valve Size & Media Temp",
    rfqExtraVal: "DN: ______ mm | Temp: ______ °C | [ ] EPDM [ ] Viton",
    trademarks: "Clyde Bergemann®",
    scribdTags: "M7993, Clyde Bergemann M7993, Dome Valve Seal Kit, Clyde Dome Valve Spare Parts, Ash Handling, Datasheet",
  },
  {
    fileName: "Flonexis-Clyde-Bergemann-P17460C-01-DN200-Insert-Seal-Datasheet.pdf",
    brand: "Clyde Bergemann",
    partNumber: "P17460C-01",
    docTag: "Decoded Reference Datasheet • Dome Valve Inflatable Seal",
    heading: "Clyde Bergemann P17460C-01 — DN200 Dome Valve Insert Seal",
    subLine1: "Inflatable Elastomer Insert Seal Ring for DN200 (8-inch) Clyde Bergemann Dome Valves",
    subLine2: "High Abrasion Resistance for Fly Ash, Bottom Ash, Limestone & Bulk Powder Isolation",
    section1Title: "1. Part Identification & Functional Overview (P17460C-01)",
    tableRows: [
      ["P17460C-01", "Part Number", "DN200 Dome Valve Insert Seal (Inflatable Ring)", "Core consumable sealing ring in DN200 dome valves"],
      ["DN200", "Nominal Bore", "200 mm (8-inch) Dome Valve Assembly", "Standard size on fly-ash transporter inlet/outlet valves"],
      ["Sealing Mode", "Pneumatic Inflation", "Expands radially onto closed dome hemisphere", "Creates bubble-tight seal against conveying pressure"],
      ["Retraction", "Full Deflation", "Retracts into recess prior to dome rotation", "Prevents abrasive scraping during opening/closing"],
      ["Upgrade Opt.", "Extreme Duty", "Available in High-Temp Viton / Silicone Compounds", "Extends seal life in hot ash (> 150°C) applications"],
    ],
    specs: [
      ["Part Number", "P17460C-01"],
      ["Valve Nominal Size", "DN200 (200 mm / 8 inch)"],
      ["Component Type", "Inflatable Elastomer Insert Seal Ring"],
      ["Media Handled", "Fly Ash, Cement, Alumina, Pulverized Coal, Lime"],
      ["Seal Inflation Air", "Clean Dry Air, 1.0–1.5 bar above conveying pressure"],
      ["Shipping Profile", "Lightweight Ring — Ideal for Express Air Freight"],
      ["Related Valve Parts", "Spigot Ring, Pressure Switch (A3985), Limit Switch"],
      ["Warranty & Supply", "12-Month Factory Warranty • Global Export"],
    ],
    tipTitle: "Related Product & Technical Guides",
    tipLines: [
      `Product Page: <a href="https://flonexis.com/Clyde/Clyde-Bergemann-DN200-Insert-Seal-P17460C-01">Clyde Bergemann DN200 Insert Seal P17460C-01</a>`,
      `Seal Material Selection: <a href="https://flonexis.com/articles/comprehensive-guide-to-clyde-dome-valve-seals-models-sizes-and-material-selection-1785325713483">Comprehensive Guide to Clyde Dome Valve Seals</a>`,
      `Extreme Duty Upgrades: <a href="https://flonexis.com/articles/clyde-dome-valve-upgrades-for-extreme-conditions-tungsten-carbide-viton-seals-1785324734690">Tungsten Carbide &amp; Viton Seal Upgrades</a>`,
    ],
    checklistTitle: "3. Replacement & Maintenance Checklist",
    checklist: [
      "<strong>Match Seal Groove Cleanliness:</strong> Clean all packed fly ash out of the seal retaining groove and air inflation port before seating P17460C-01.",
      "<strong>Inspect Spigot Ring:</strong> Verify the mating spigot ring is flat and undamaged so the insert seal clamps evenly around 360°.",
      "<strong>Check Deflated Gap:</strong> Confirm 1.0–2.0 mm clearance between the deflated seal lip and the closed dome surface.",
      "<strong>Check Inflation Air Port:</strong> Ensure the air supply nipple to the seal cavity is unobstructed and leak-free.",
      "<strong>Verify Interlock Timing:</strong> Confirm the pressure switch verifies seal deflation before the actuator strokes open.",
    ],
    troubleRows: [
      ["Seal fails to hold inflation pressure", "Abrasive cut, pinhole, or pinched installation", "Remove top plate, inspect groove, replace P17460C-01"],
      ["Ash leaking into pneumatic line", "Ruptured seal allowing back-flow into seal air port", "Replace P17460C-01 and check non-return valve"],
      ["Dome jams during closing", "Seal not fully deflating or ash buildup in recess", "Check exhaust quick-vent valve and clean seal groove"],
      ["Short seal service life", "High ash temperature or dome abrasion", "Upgrade elastomer grade; inspect dome surface finish"],
    ],
    rfqExtraLabel: "Elastomer & Qty",
    rfqExtraVal: "Qty: ____ pcs | [ ] Standard EPDM  [ ] Viton  [ ] Silicone",
    trademarks: "Clyde Bergemann®",
    scribdTags: "P17460C-01, Clyde Bergemann DN200, Dome Valve Insert Seal, Inflatable Seal, Ash Handling Spare Parts",
  },
  {
    fileName: "Flonexis-Clyde-Bergemann-P19080C-00-DN50-Insert-Seal-Datasheet.pdf",
    brand: "Clyde Bergemann",
    partNumber: "P19080C-00",
    docTag: "Decoded Reference Datasheet • Dome Valve Inflatable Seal",
    heading: "Clyde Bergemann P19080C-00 — DN50 Dome Valve Insert Seal",
    subLine1: "Precision Inflatable Insert Seal for DN50 (2-inch) Clyde Bergemann Dome Valves",
    subLine2: "Pressure-Tight Sealing for Vent Valves, Sampling Lines & Small-Bore Powder Conveying",
    section1Title: "1. Part Identification & Functional Overview (P19080C-00)",
    tableRows: [
      ["P19080C-00", "Part Number", "DN50 Dome Valve Insert Seal (Inflatable Ring)", "Compact inflatable seal for DN50 dome valves"],
      ["DN50", "Nominal Bore", "50 mm (2-inch) Dome Valve Assembly", "Common on vessel vent valves and small ash lines"],
      ["Sealing Action", "Inflatable Elastomer", "Pneumatic inflation seals tight against dome", "Eliminates fine dust leakage under line pressure"],
      ["Companion Part", "DN50 Limit Switch", "Often paired with A2033 Pneumatic Limit Switch", "Confirms closed position prior to seal inflation"],
      ["Material Opt.", "Elastomer Grades", "Standard EPDM or High-Temp Viton / Silicone", "Match elastomer to ash/powder operating temperature"],
    ],
    specs: [
      ["Part Number", "P19080C-00"],
      ["Valve Nominal Size", "DN50 (50 mm / 2 inch)"],
      ["Component Type", "Inflatable Rubber Insert Seal Ring"],
      ["Typical Service", "Vent Dome Valves, Small-Bore Powder & Ash Lines"],
      ["Inflation Supply", "Clean Dry Instrument Air (4–6 bar typical)"],
      ["Shipping Weight", "Ultra-Light (< 0.3 kg) — Express Air Ready"],
      ["Companion Spare Parts", "A2033 Limit Switch, A2958/A2969 Control Valves"],
      ["Warranty & Export", "12-Month Factory Warranty • Worldwide Shipping"],
    ],
    tipTitle: "Related Product & Clyde Technical Guides",
    tipLines: [
      `Product Page: <a href="https://flonexis.com/Clyde/Clyde-Bergemann-DN50-Insert-Seal-P19080C-00">Clyde Bergemann DN50 Insert Seal P19080C-00</a>`,
      `DN50 Limit Switch: <a href="https://flonexis.com/Clyde/Clyde-Bergemann-A2033-Pneumatic-Limit-Switch">Clyde Bergemann A2033 Pneumatic Limit Switch</a>`,
      `Maintenance Guide: <a href="https://flonexis.com/articles/the-ultimate-clyde-dome-valve-maintenance-guide-maximizing-uptime-1785900452781">Ultimate Clyde Dome Valve Maintenance Guide</a>`,
    ],
    checklistTitle: "3. DN50 Seal Installation & Inspection Checklist",
    checklist: [
      "<strong>Lock Out Air & Conveying Line:</strong> Ensure zero vessel pressure before removing the DN50 dome valve top cover.",
      "<strong>Clean Seal Cavity:</strong> Remove compacted dust from the groove and blow out the inflation air passage with dry air.",
      "<strong>Verify Seating & Alignment:</strong> Seat P19080C-00 evenly without twisting; tighten flange bolts in a crisscross pattern.",
      "<strong>Check A2033 Switch Alignment:</strong> Verify the DN50 pneumatic limit switch signals closed only when the dome is fully seated.",
      "<strong>Leak Test Under Pressure:</strong> Hold inflation pressure for 2 minutes and verify zero decay on the pressure gauge.",
    ],
    troubleRows: [
      ["Dust puffing from vent line", "Worn or torn P19080C-00 seal lip", "Inspect and replace P19080C-00 insert seal"],
      ["Seal fails to inflate", "Plugged air port or faulty solenoid/pilot valve", "Clear air port and test control valve output"],
      ["Seal wears out every few weeks", "Dome stroking before seal deflates", "Check PLC delay timers and exhaust vent valve"],
      ["Elastomer swelling or cracking", "Chemical/thermal incompatibility", "Switch to Viton/FKM or silicone compound"],
    ],
    rfqExtraLabel: "Elastomer & Qty",
    rfqExtraVal: "Qty: ____ pcs | [ ] Standard EPDM  [ ] Viton  [ ] Silicone",
    trademarks: "Clyde Bergemann®",
    scribdTags: "P19080C-00, Clyde Bergemann DN50, Dome Valve Insert Seal, Inflatable Seal, Vent Valve Spare Parts",
  },
  {
    fileName: "Flonexis-Clyde-Bergemann-P29615D-00-Spigot-Ring-Datasheet.pdf",
    brand: "Clyde Bergemann",
    partNumber: "P29615D-00",
    docTag: "Decoded Reference Datasheet • Dome Valve Mechanical Part",
    heading: "Clyde Bergemann P29615D-00 — Dome Valve Spigot Ring",
    subLine1: "Precision Retaining / Spigot Ring for Clyde Bergemann Inflatable Dome Valve Seal Assemblies",
    subLine2: "Maintains Accurate Seal Seating, Concentricity & Clamp Force Under High-Cycle Operation",
    section1Title: "1. Part Identification & Role in Seal Assembly (P29615D-00)",
    tableRows: [
      ["P29615D-00", "Part Number", "Clyde Bergemann Dome Valve Spigot Ring", "Locates and retains the inflatable insert seal ring"],
      ["Function", "Mechanical Retention", "Holds seal geometry concentric to the dome", "Prevents seal blowout or uneven edge wear"],
      ["Mating Parts", "Seal Stack", "Installs with Insert Seal & Backing Shims", "Always inspect during scheduled seal kit overhauls"],
      ["Service Duty", "Abrasive Flow", "Exposed to high-velocity fly ash / bulk solids", "Replace if eroded, warped, or grooved"],
    ],
    specs: [
      ["Part Number", "P29615D-00"],
      ["Component Category", "Dome Valve Spigot Ring / Seal Retaining Ring"],
      ["System Application", "Clyde Bergemann Pneumatic Conveying Dome Valves"],
      ["Failure Indicators", "Warped flange face, erosion grooves, uneven seal wear"],
      ["Recommended Pairing", "Replace alongside Insert Seal & Shims during overhaul"],
      ["Industries", "Power Generation, Cement, Chemical, Metallurgy"],
      ["Export Readiness", "Air / Express Courier Packaging Available"],
      ["Warranty & Support", "12-Month Warranty • 30-Min Quote Response"],
    ],
    tipTitle: "Related Product & Dome Valve Guides",
    tipLines: [
      `Product Page: <a href="https://flonexis.com/Clyde/P29615D-00-Clyde-Bergemann-Dome-Valve-Spigot-Ring">P29615D-00 Clyde Bergemann Dome Valve Spigot Ring</a>`,
      `Related Seal Kit: <a href="https://flonexis.com/Clyde/Clyde-Bergemann-M7993-Dome-Valve-Seal-Kit">Clyde Bergemann M7993 Dome Valve Seal Kit</a>`,
      `Preventing Blowouts: <a href="https://flonexis.com/articles/prevent-clyde-dome-valve-blowouts-upgrading-to-closed-loop-pressure-switch-control-1785324735296">Prevent Clyde Dome Valve Blowouts Guide</a>`,
    ],
    checklistTitle: "3. Inspection & Replacement Checklist",
    checklist: [
      "<strong>Inspect During Every Seal Change:</strong> Check the spigot ring inner edge for ash erosion or oval distortion whenever changing the inflatable seal.",
      "<strong>Verify Flatness:</strong> A warped spigot ring prevents uniform seal clamping and leads to chronic seal pressure alarms.",
      "<strong>Clean Mating Flange:</strong> Remove all caked ash and old gasket residue from the valve body recess before seating P29615D-00.",
      "<strong>Confirm Concentric Gap:</strong> Re-check uniform 1.0–2.0 mm clearance between the closed dome and the deflated seal around the full perimeter.",
      "<strong>Torque Evenly:</strong> Tighten top-plate fasteners gradually in a star pattern to avoid pinching the seal edge.",
    ],
    troubleRows: [
      ["New seal blows out shortly after install", "Worn or distorted spigot ring losing retention", "Measure spigot ring wear; replace with P29615D-00"],
      ["Uneven wear on one side of seal", "Misaligned spigot ring or bent dome shaft", "Inspect spigot ring seating and shaft bearings"],
      ["Chronic pressure leak around top plate", "Corroded or gouged ring seating surface", "Clean flange and install new P29615D-00 + O-rings"],
    ],
    rfqExtraLabel: "Need Matching Seal?",
    rfqExtraVal: "[ ] P29615D-00 Only  [ ] + Matching Insert Seal & Shims",
    trademarks: "Clyde Bergemann®",
    scribdTags: "P29615D-00, Clyde Bergemann Spigot Ring, Dome Valve Spare Parts, Ash Handling, Datasheet",
  },
  {
    fileName: "Flonexis-Clyde-Bergemann-A2033-Pneumatic-Limit-Switch-Datasheet.pdf",
    brand: "Clyde Bergemann",
    partNumber: "A2033",
    docTag: "Decoded Reference Datasheet • Dome Valve Control Component",
    heading: "Clyde Bergemann A2033 — Pneumatic Limit Switch",
    subLine1: "Mechanical-Pneumatic Position Feedback Switch for Clyde Bergemann Dome Valves (DN50–DN80+)",
    subLine2: "Confirms Exact Open / Closed Dome Position Before Seal Inflation — Zero Electrical Spark Risk",
    section1Title: "1. Part Identification & Control Function (A2033)",
    tableRows: [
      ["A2033", "Part Number", "Clyde Bergemann Pneumatic Limit Switch", "Purely pneumatic position confirmation switch"],
      ["Function", "Interlock Feedback", "Detects mechanical open/closed dome end-stops", "Prevents seal inflation while dome is mid-stroke"],
      ["Operating Mode", "Pneumatic Pilot", "Operates on plant instrument air (no power wiring)", "Ideal for dusty, hot, or hazardous ash environments"],
      ["Typical Fit", "Valve Assemblies", "Common on DN50 & DN80 Dome Valve actuators", "Mounts directly on actuator feedback bracket"],
    ],
    specs: [
      ["Part Number", "A2033"],
      ["Component Type", "Pneumatic Limit Switch / Position Feedback Valve"],
      ["Primary Role", "Dome Open / Closed Mechanical Position Interlock"],
      ["Actuation Media", "Clean Dry Instrument Air (4–7 bar typical)"],
      ["Electrical Requirement", "None (100% Pneumatic — Dust/Heat Resistant)"],
      ["Shipping Weight", "Ultra-Light (< 0.5 kg) — Fast Express Air"],
      ["Companion Controls", "A3985 Pressure Switch, A2958/A2969 Control Valves"],
      ["Warranty & Supply", "12-Month Warranty • Fast Global Delivery"],
    ],
    tipTitle: "Related Product & PLC Interlock Guides",
    tipLines: [
      `Product Page: <a href="https://flonexis.com/Clyde/Clyde-Bergemann-A2033-Pneumatic-Limit-Switch">Clyde Bergemann A2033 Pneumatic Limit Switch</a>`,
      `PLC/HMI Interlock Setup: <a href="https://flonexis.com/articles/clyde-dome-valve-plc-hmi-setup-guide-timers-interlocks-and-cycle-times-1785326136643">Clyde Dome Valve PLC &amp; HMI Setup Guide</a>`,
      `Jamming Troubleshooting: <a href="https://flonexis.com/articles/clyde-dome-valve-jamming-troubleshooting-how-to-fix-material-build-up-sticking-1785324733375">Dome Valve Jamming Troubleshooting Guide</a>`,
    ],
    checklistTitle: "3. Mounting & Pneumatic Interlock Checklist",
    checklist: [
      "<strong>Verify Cam / Striker Alignment:</strong> Adjust the striker so A2033 actuates cleanly only when the dome reaches full mechanical closed/open stop.",
      "<strong>Check Air Supply Cleanliness:</strong> Water or oil in instrument air causes internal spool sticking in pneumatic limit switches.",
      "<strong>Inspect Tubing & Push-In Fittings:</strong> Verify zero cracked nylon/PU tubes or loose fittings between A2033 and the seal inflation pilot valve.",
      "<strong>Test Interlock Safety:</strong> Confirm seal inflation CANNOT start when A2033 is not actuated.",
      "<strong>Protect From Falling Ash:</strong> Verify mounting bracket shields the plunger/roller from direct ash buildup.",
    ],
    troubleRows: [
      ["Dome closes but seal won't inflate", "A2033 plunger not depressed or internal spool stuck", "Check cam alignment and test pilot air output; replace A2033"],
      ["False closed signal mid-stroke", "Loose switch bracket or over-adjusted striker", "Re-tighten bracket and recalibrate end-stop trigger"],
      ["Air leaking from switch body", "Worn internal O-rings from dirty air supply", "Replace A2033 and drain upstream air filter"],
    ],
    rfqExtraLabel: "Quantity & Accessories",
    rfqExtraVal: "Qty: ____ pcs | [ ] A2033 Only  [ ] + A3985 Pressure Switch",
    trademarks: "Clyde Bergemann®",
    scribdTags: "A2033, Clyde Bergemann A2033, Pneumatic Limit Switch, Dome Valve Switch, Ash Handling Controls",
  },
  {
    fileName: "Flonexis-Clyde-Bergemann-A3985-Pressure-Switch-Datasheet.pdf",
    brand: "Clyde Bergemann",
    partNumber: "A3985",
    docTag: "Decoded Reference Datasheet • Dome Valve Safety Interlock",
    heading: "Clyde Bergemann A3985 — Pneumatic Pressure Switch",
    subLine1: "Closed-Loop Seal & Conveying Air Pressure Switch for Clyde Bergemann Dome Valve Systems",
    subLine2: "Verifies Seal Inflation Pressure Before Conveying & Confirms Deflation Before Dome Opening",
    section1Title: "1. Part Identification & Safety Role (A3985)",
    tableRows: [
      ["A3985", "Part Number", "Clyde Bergemann Pneumatic Pressure Switch", "Monitors inflatable seal & conveying line pressure"],
      ["High Interlock", "Inflation Proof", "Confirms seal reached target pressure before conveying", "Prevents ash blowout past an unsealed dome"],
      ["Low Interlock", "Deflation Proof", "Confirms seal fully vented before dome opens", "Prevents tearing the seal against the rotating dome"],
      ["System Fit", "Control Cabinet", "Integrates into ash-transmitter pneumatic control box", "Works alongside A2033 & A2958/A2969 valves"],
    ],
    specs: [
      ["Part Number", "A3985"],
      ["Component Type", "Pneumatic Pressure Switch / Safety Interlock"],
      ["Primary Function", "Closed-Loop Seal Pressure Verification"],
      ["Typical Setpoint Range", "Matched to dome valve seal pressure (4–6 bar)"],
      ["Media", "Clean Dry Instrument Air"],
      ["Shipping Weight", "Ultra-Light (< 0.5 kg) — Express Air Ready"],
      ["Related Spare Parts", "A2033 Limit Switch, M7993 / P17460C-01 Seals"],
      ["Warranty & Delivery", "12-Month Warranty • Global Export"],
    ],
    tipTitle: "Related Product & Troubleshooting Guides",
    tipLines: [
      `Product Page: <a href="https://flonexis.com/Clyde/Clyde-Bergemann-A3985-%7CA3110-Pneumatic-Components">Clyde Bergemann A3985 Pneumatic Components</a>`,
      `Low Seal Pressure Alarm: <a href="https://flonexis.com/articles/clyde-dome-valve-low-seal-pressure-alarm-troubleshooting-pneumatics-switches-1785324733885">Low Seal Pressure Alarm Troubleshooting</a>`,
      `Preventing Blowouts: <a href="https://flonexis.com/articles/prevent-clyde-dome-valve-blowouts-upgrading-to-closed-loop-pressure-switch-control-1785324735296">Upgrading to Closed-Loop Pressure Switch Control</a>`,
    ],
    checklistTitle: "3. Calibration & Verification Checklist",
    checklist: [
      "<strong>Verify Setpoint Against Line Pressure:</strong> Set seal-proof pressure switch safely above conveying line pressure (typically 1.0–1.5 bar differential).",
      "<strong>Check Deadband / Hysteresis:</strong> Ensure the switch resets cleanly when seal air vents to zero so the dome never stalls waiting for a clear signal.",
      "<strong>Inspect Impulse Line:</strong> Clear any moisture or dust from the sensing port connecting the seal cavity to A3985.",
      "<strong>Test Alarm Trip:</strong> Simulate a seal air drop and confirm the PLC immediately halts the conveying cycle.",
      "<strong>Stock Critical Spares:</strong> Keeping a spare A3985 on site prevents nuisance pressure alarms from halting ash conveying lines.",
    ],
    troubleRows: [
      ["Nuisance low-seal-pressure alarm (seal intact)", "Drifted setpoint or failed A3985 switch diaphragm", "Verify actual gauge pressure; recalibrate or replace A3985"],
      ["Conveying starts with leaking seal", "Switch stuck closed or setpoint set too low", "Replace A3985 immediately to prevent dome blowout"],
      ["Delayed dome opening cycle", "Slow sensing port venting or high reset deadband", "Clean impulse line and inspect quick-exhaust valve"],
    ],
    rfqExtraLabel: "Setpoint / Qty",
    rfqExtraVal: "Qty: ____ pcs | Target Pressure: ______ bar",
    trademarks: "Clyde Bergemann®",
    scribdTags: "A3985, Clyde Bergemann A3985, Pressure Switch, Dome Valve Interlock, Low Seal Pressure Alarm",
  },
  {
    fileName: "Flonexis-Clyde-Bergemann-A2958-A2969-DXF-15-DXF-25-Datasheet.pdf",
    brand: "Clyde Bergemann",
    partNumber: "A2958 / A2969 / DXF-15 / DXF-25",
    docTag: "Decoded Reference Datasheet • Pneumatic Control & Non-Return Valves",
    heading: "Clyde Bergemann A2958 / A2969 / DXF-15 / DXF-25 — Control & Non-Return Valves",
    subLine1: "Core Pneumatic Actuation, Seal-Inflation Control & Non-Return Valve Series for Dome Valves",
    subLine2: "High-Flow Corrosion-Resistant Alloy Construction for Dense-Phase Ash Handling Systems",
    section1Title: "1. Series Cross-Reference & Functional Breakdown",
    tableRows: [
      ["A2958 / A2969", "Pneumatic Valve Pair", "Control & Non-Return Valve Assemblies", "Protects instrument air supply from ash back-flow"],
      ["DXF-15", "Compact Port Series", "DN15 Pneumatic Control / Actuation Valve", "Used on smaller dome valve seal & cylinder circuits"],
      ["DXF-25", "High-Flow Port Series", "DN25 Pneumatic Control / Actuation Valve", "High-flow air delivery for larger DN200–DN400 valves"],
      ["Role", "Air Circuit Protection", "Controls seal inflation, exhaust & check-valve isolation", "Ensures crisp dome actuation and rapid seal venting"],
    ],
    specs: [
      ["Covered Part Numbers", "A2958, A2969 (2969), DXF-15, DXF-25"],
      ["System Application", "Clyde Bergemann Dome Valve Pneumatic Circuits"],
      ["Body Construction", "High-Strength Corrosion-Resistant Metal Alloy"],
      ["Operating Media", "Clean Dry Instrument Air (4–7 bar typical)"],
      ["Primary Functions", "Actuation Control, Seal Inflation & Back-Flow Check"],
      ["Interchangeability", "Direct drop-in footprint for Clyde ash systems"],
      ["Companion Spare Parts", "M7993 Seal Kit, A2033 Limit Switch, A3985 Switch"],
      ["Warranty & Export", "12-Month Factory Warranty • Worldwide Shipping"],
    ],
    tipTitle: "Direct Product Pages & Technical Guides",
    tipLines: [
      `DXF / A-Series Product Page: <a href="https://flonexis.com/Clyde/Clyde-Bergemann-A2958-2969-DXF-15-DXF-25-Series">Clyde Bergemann A2958 / 2969 / DXF-15 / DXF-25 Series</a>`,
      `Non-Return Valve Page: <a href="https://flonexis.com/Clyde/Clyde-Bergemann-Non-return-Valve-A2958-A2969">Clyde Bergemann Non-Return Valve A2958 / A2969</a>`,
      `HMI Timer Setup Guide: <a href="https://flonexis.com/articles/step-by-step-hmi-tutorial-how-to-program-clyde-dome-valve-timers-delays-1785326403776">How to Program Clyde Dome Valve Timers &amp; Delays</a>`,
    ],
    checklistTitle: "3. Pneumatic Circuit Installation & Maintenance Checklist",
    checklist: [
      "<strong>Verify Flow Direction Arrow:</strong> For A2958 / A2969 non-return valves, confirm the flow arrow points toward the dome valve/vessel to block ash back-flow.",
      "<strong>Match Port Size (DXF-15 vs DXF-25):</strong> Confirm thread size and flow capacity match the cylinder and seal inflation timing requirements.",
      "<strong>Flush Air Lines Before Install:</strong> Blow out rust, scale, and moisture from upstream steel piping before connecting new pneumatic valves.",
      "<strong>Check Exhaust Speed:</strong> Verify quick-venting performance so the inflatable seal fully retracts within the programmed PLC deflation window.",
      "<strong>Inspect After Any Seal Rupture:</strong> If a dome seal ruptures, always inspect the non-return valve for ash contamination.",
    ],
    troubleRows: [
      ["Ash contaminating upstream solenoid cabinet", "Leaking or stuck-open A2958 / A2969 non-return valve", "Replace non-return valve and clean control lines"],
      ["Slow dome stroke or sluggish seal deflation", "Partially clogged DXF-15 / DXF-25 spool or exhaust", "Inspect/replace valve and check air filter"],
      ["Air leaking continuously from valve exhaust", "Worn internal spool seals", "Replace valve assembly and dry plant instrument air"],
    ],
    rfqExtraLabel: "Exact Model Needed",
    rfqExtraVal: "[ ] A2958  [ ] A2969  [ ] DXF-15  [ ] DXF-25",
    trademarks: "Clyde Bergemann®",
    scribdTags: "A2958, A2969, DXF-15, DXF-25, Clyde Bergemann Non-return Valve, Dome Valve Pneumatic Control, Datasheet",
  },
];

function buildHtml(item) {
  const rowsHtml = item.tableRows
    .map(
      ([c1, c2, c3, c4]) =>
        `<tr><td class="code-cell">${c1}</td><td>${c2}</td><td><strong>${c3}</strong></td><td>${c4}</td></tr>`
    )
    .join("\n");

  const specsHtml = item.specs
    .map(
      ([label, val]) =>
        `<div class="spec-card"><div class="spec-label">${label}</div><div class="spec-val">${val}</div></div>`
    )
    .join("\n");

  const tipHtml = item.tipLines.map((l) => `• ${l}`).join("<br />");
  const checklistHtml = item.checklist.map((c) => `<li>${c}</li>`).join("\n");
  const troubleHtml = item.troubleRows
    .map(([s, c, a]) => `<tr><td>${s}</td><td>${c}</td><td>${a}</td></tr>`)
    .join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>${item.partNumber} Datasheet | Flonexis</title>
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
    padding: 10px 14px;
    margin-bottom: 11px;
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
  h1 { font-size: 14.5pt; color: #0f2942; margin-bottom: 3px; }
  .equiv { font-size: 8.6pt; color: #334155; }

  h2 {
    font-size: 9.8pt;
    color: #0f2942;
    border-bottom: 1.5px solid #0f2942;
    padding-bottom: 2px;
    margin: 10px 0 6px 0;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 9px;
    font-size: 8.2pt;
  }
  th, td {
    border: 1px solid #cbd5e1;
    padding: 4.5px 7px;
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
    margin-bottom: 9px;
  }
  .spec-card {
    border: 1px solid #cbd5e1;
    padding: 6px 9px;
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
    line-height: 1.5;
  }
  .callout strong { color: #9a3412; }

  ul.clean { margin: 4px 0 8px 16px; font-size: 8.6pt; }
  ul.clean li { margin-bottom: 4px; }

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
      <div class="doc-tag">${item.docTag}</div>
      <h1>${item.heading}</h1>
      <div class="equiv">
        ${item.subLine1}<br />
        ${item.subLine2}
      </div>
    </div>

    <h2>${item.section1Title}</h2>
    <table>
      <thead>
        <tr>
          <th style="width:17%">Code / Item</th>
          <th style="width:23%">Category / Role</th>
          <th style="width:30%">Specification</th>
          <th style="width:30%">Engineering Note</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>

    <h2>2. Key Technical Specifications</h2>
    <div class="spec-grid">
      ${specsHtml}
    </div>

    <div class="callout">
      <strong>${item.tipTitle}:</strong><br />
      ${tipHtml}
    </div>
  </div>

  <div class="footer">
    <span>Flonexis Independent Reference Datasheet • ${item.brand} ${item.partNumber}</span>
    <span>Page 1 of 2 • https://flonexis.com</span>
  </div>
</div>

<!-- PAGE 2 -->
<div class="page">
  <div>
    <div class="header">
      <div>
        <div class="brand">FLONEXIS<span>.</span></div>
        <div class="subtitle">Maintenance Checklist &amp; Fast Quote Guide</div>
      </div>
      <div class="header-right">
        <div><strong>Part Number:</strong> ${item.partNumber}</div>
        <div><strong>Response Time:</strong> Within 30 min (Business Hrs)</div>
      </div>
    </div>

    <h2>${item.checklistTitle}</h2>
    <ul class="clean">
      ${checklistHtml}
    </ul>

    <h2>4. Common Field Failure Checks</h2>
    <table>
      <thead>
        <tr>
          <th style="width:28%">Observed Symptom</th>
          <th style="width:36%">Likely Root Cause</th>
          <th style="width:36%">Recommended Action</th>
        </tr>
      </thead>
      <tbody>
        ${troubleHtml}
      </tbody>
    </table>

    <h2>5. Fast RFQ / Quote Request Sheet</h2>
    <div class="rfq-box">
      <div style="font-size:8.4pt; color:#0f2942;">
        <strong>Need pricing, stock availability, or express air shipping?</strong> Email these details (plus a nameplate or part photo) to <strong>sales@flonexis.com</strong> or WhatsApp <strong>+86 134 0065 5796</strong>:
      </div>
      <div class="rfq-grid">
        <div class="rfq-field"><strong>Part Number:</strong> ${item.partNumber}</div>
        <div class="rfq-field"><strong>Quantity Needed:</strong> _______________ pcs</div>
        <div class="rfq-field"><strong>${item.rfqExtraLabel}:</strong> ${item.rfqExtraVal}</div>
        <div class="rfq-field"><strong>Delivery Urgency:</strong> [ ] Express Air (DHL/FedEx) [ ] Standard</div>
        <div class="rfq-field"><strong>Destination Country / City:</strong> _______________________</div>
        <div class="rfq-field"><strong>Company &amp; Contact Email:</strong> _______________________</div>
      </div>
    </div>

    <div class="cta-bar">
      <div>
        <strong>Flonexis — Global B2B Industrial Instrumentation &amp; Spare Parts</strong><br />
        12-Month Factory Warranty • Worldwide Air/Express Shipping (DHL / FedEx / UPS)
      </div>
      <div style="text-align:right;">
        <a href="https://flonexis.com/contact">Request Quote Online →</a><br />
        <span>sales@flonexis.com</span>
      </div>
    </div>

    <div class="disclaimer">
      <strong>Independent Supplier Disclaimer:</strong> Flonexis is an independent B2B wholesale supplier and exporter of industrial instrumentation and process control spare parts. This reference datasheet has been independently compiled by Flonexis from publicly known technical specifications to assist procurement and maintenance engineers with part-number identification. All product names, model numbers, and trademarks (including ${item.trademarks}) are the property of their respective owners and are used strictly for identification and compatibility reference purposes. Always verify final safety ratings and installation requirements with the original equipment manufacturer documentation before commissioning.
    </div>
  </div>

  <div class="footer">
    <span>Flonexis Independent Reference Datasheet • ${item.brand} ${item.partNumber}</span>
    <span>Page 2 of 2 • https://flonexis.com</span>
  </div>
</div>

</body>
</html>`;
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "flonexis-kc-pdf-"));
const packLines = [
  "# Scribd / LinkedIn Upload Pack — Kinetrol & Clyde Bergemann (15 PDFs)",
  "",
  "Copy-paste ready titles, descriptions, and tags for each generated 2-page PDF.",
  "",
];

for (const item of ITEMS) {
  const htmlPath = path.join(tmpDir, `${item.fileName}.html`);
  const pdfPath = path.join(OUT_DIR, item.fileName);

  fs.writeFileSync(htmlPath, buildHtml(item), "utf8");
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
  console.log(`Generated: ${item.fileName} (${Math.round(stats.size / 1024)} KB)`);

  packLines.push(
    `## ${item.brand} ${item.partNumber}`,
    `- **File:** \`artifacts/ahwaz-website/public/datasheets/${item.fileName}\``,
    `- **Website URL:** https://flonexis.com/datasheets/${item.fileName}`,
    `- **Scribd Title:** ${item.heading} | Reference Datasheet & Maintenance Guide`,
    `- **Description:** Independent 2-page reference datasheet for ${item.heading}. ${item.subLine1}. Includes component identification, technical specs, maintenance/overhaul checklist, failure troubleshooting table, and fast RFQ quote sheet. Quote response within 30 minutes at https://flonexis.com/contact (sales@flonexis.com | WhatsApp +86 134 0065 5796).`,
    `- **Tags:** ${item.scribdTags}`,
    ""
  );
}

fs.writeFileSync(PACK_PATH, packLines.join("\n"), "utf8");
fs.rmSync(tmpDir, { recursive: true, force: true });
console.log(`Wrote upload pack: ${PACK_PATH} (${ITEMS.length} PDFs)`);
