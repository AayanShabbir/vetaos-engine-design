/**
 * VetaOS Life OS Pillars Controller
 * Renders and manages interactive state for #panel-life, #panel-school,
 * #panel-fitness, and #panel-money using safe DOM/SVG construction only and
 * grounded VetaVault static fixtures (zero external network calls).
 */
(() => {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  const KNOWN_COURSES = ['all', 'CHEM-107', 'PHYS-131', 'MATH-224/225', 'PHIL-150'];
  const BRIGHTSPACE_COURSES = [
    { id: 'all', label: 'All' },
    { id: 'PHYS-131', label: 'PHYS 131' },
    { id: 'CHEM-107', label: 'CHEM 107' },
    { id: 'CHEM-105', label: 'CHEM 105' },
    { id: 'CS-220', label: 'CS 220' },
    { id: 'MATH-224/225', label: 'MATH 224/225' },
    { id: 'PHIL-150', label: 'PHIL 150' }
  ];
  const BRIGHTSPACE_FEED = [
    {
      id: 'bs-1',
      course: 'CHEM-107',
      source: 'Brightspace D2L · le 1.97',
      title: 'Partial Lab Report 1 & 2 — Methods / Intro due 23:59',
      meta: 'Urgent · S2 103 Lab · iClicker CHEM 40% recovery',
      urgent: true
    },
    {
      id: 'bs-2',
      course: 'PHYS-131',
      source: 'Gradescope · Quiz 1',
      title: 'Quiz 1 · 7.5/15.0 reviewed · Exam 1 Kinematics & Vectors sheet',
      meta: 'WebAssign HW07/HW08 · iClicker PHYS 100%',
      urgent: true
    },
    {
      id: 'bs-3',
      course: 'CHEM-105',
      source: 'Brightspace D2L · lp 1.63',
      title: 'Stoichiometry & Limiting Reagent Pre-Lab Checkpoint',
      meta: 'Chem Lab Sequence · Verified via veta-lms MCP',
      urgent: false
    },
    {
      id: 'bs-4',
      course: 'CS-220',
      source: 'Brightspace D2L · Module 4',
      title: 'Systems Architecture & Assembly Memory Lab 03',
      meta: 'Git / GDB Trace · Lab Submission Open',
      urgent: true
    },
    {
      id: 'bs-5',
      course: 'MATH-224/225',
      source: 'WebAssign · sso_login.py',
      title: 'Differential → Integral Calculus Problem Set 09',
      meta: 'LH 011 MWF 9:45a · Open',
      urgent: false
    },
    {
      id: 'bs-6',
      course: 'PHIL-150',
      source: 'Brightspace D2L · Seminar',
      title: 'Technology, Ethics & Policy Reading Brief 04',
      meta: 'AC G014 Tu/Th 5:00p · Open',
      urgent: false
    }
  ];
  const SCHOOL_WINDOWS = [
    { id: 'all', label: 'All Windows' },
    { id: 'brightspace', label: 'Brightspace' },
    { id: 'myschool', label: 'My School' },
    { id: 'vault', label: 'School Vault' }
  ];
  const FITNESS_DAYS = ['All Blocks', 'Strength · Upper', 'Strength · Lower', 'Muay Thai & Wrestling'];
  const MONEY_FILTERS = ['All', 'Long Bias', 'Watchlist'];

  const LIFE_WEEK_DAYS = [
    {
      id: 'Mon',
      label: 'Mon',
      school: 4.5,
      code: 2.5,
      fitness: 1.5,
      money: 0.8,
      focus: 'CHEM-107 lecture + lab · Upper Push & Muay Thai rounds'
    },
    {
      id: 'Tue',
      label: 'Tue',
      school: 3.8,
      code: 3.2,
      fitness: 1.2,
      money: 1.0,
      focus: 'PHYS-131 ACT + lecture · VetaOS HUD sprint · Papertrade scan'
    },
    {
      id: 'Wed',
      label: 'Wed',
      school: 4.2,
      code: 2.8,
      fitness: 1.6,
      money: 0.7,
      focus: 'CHEM-107 + MATH-224/225 + PHYS-131 DIS · Upper Pull & clinch'
    },
    {
      id: 'Thu',
      label: 'Thu',
      school: 4.6,
      code: 2.4,
      fitness: 1.4,
      money: 0.9,
      focus: 'PHYS-131 + PHIL-150 + CHEM evening · Wrestling shot drills'
    },
    {
      id: 'Fri',
      label: 'Fri',
      school: 4.0,
      code: 3.1,
      fitness: 1.8,
      money: 1.1,
      focus: 'CHEM/MATH/PHYS triple · Lower Power + 45m hitting conditioning'
    },
    {
      id: 'Sat',
      label: 'Sat',
      school: 2.2,
      code: 4.2,
      fitness: 2.0,
      money: 0.6,
      focus: 'FRESH WAX Roblox build + Savant KG sync · Combat sparring'
    },
    {
      id: 'Sun',
      label: 'Sun',
      school: 3.4,
      code: 3.5,
      fitness: 1.0,
      money: 0.8,
      focus: 'Weekly exam sheet synthesis + CNS recovery + EOD ledger check'
    }
  ];

  // 5 weeks x 7 days (35-day execution consistency map)
  const HEATMAP_DAYS = [
    { date: 'Oct 23', lvl: 2, summary: 'Study + Primal · PHYS-131 vectors + 3.5L electrolytes' },
    { date: 'Oct 24', lvl: 3, summary: 'Study + Gym + Code · CHEM-107 lab + Upper Push' },
    { date: 'Oct 25', lvl: 4, summary: 'All 4 Pillars · Full study, Muay Thai, Primal, VetaOS' },
    { date: 'Oct 26', lvl: 3, summary: 'Study + Gym + Primal · PHYS-131 + Wrestling sprawls' },
    { date: 'Oct 27', lvl: 4, summary: 'All 4 Pillars · Exam prep, Lower Power, Papertrade' },
    { date: 'Oct 28', lvl: 2, summary: 'Code + Primal · FRESH WAX playtest + clean fuel' },
    { date: 'Oct 29', lvl: 3, summary: 'Study + Code + Primal · Weekly review + Savant sync' },

    { date: 'Oct 30', lvl: 3, summary: 'Study + Gym + Primal · CHEM-107 CQ9 + Pull-ups' },
    { date: 'Oct 31', lvl: 4, summary: 'All 4 Pillars · PHYS-131 HW07 + Muay Thai + Code' },
    { date: 'Nov 01', lvl: 2, summary: 'Study + Primal · MATH-224/225 sequence + recovery' },
    { date: 'Nov 02', lvl: 4, summary: 'All 4 Pillars · Lab report + 45m conditioning + HUD' },
    { date: 'Nov 03', lvl: 3, summary: 'Study + Gym + Code · CHEM/PHYS triple + Alpaca scan' },
    { date: 'Nov 04', lvl: 1, summary: 'Primal + Recovery · 8h sleep + CNS reset' },
    { date: 'Nov 05', lvl: 3, summary: 'Study + Code + Primal · VetaVault index + Exam sheet' },

    { date: 'Nov 06', lvl: 4, summary: 'All 4 Pillars · Brightspace triage + Upper Push' },
    { date: 'Nov 07', lvl: 3, summary: 'Study + Gym + Primal · PHIL-150 brief + clinch' },
    { date: 'Nov 08', lvl: 4, summary: 'All 4 Pillars · WebAssign HW08 + Pull + Code' },
    { date: 'Nov 09', lvl: 2, summary: 'Study + Primal · CHEM lab prep + hydration lock' },
    { date: 'Nov 10', lvl: 4, summary: 'All 4 Pillars · Lower Power + Papertrade + Calculus' },
    { date: 'Nov 11', lvl: 3, summary: 'Code + Gym + Primal · FRESH WAX + Heavy bag' },
    { date: 'Nov 12', lvl: 2, summary: 'Study + Primal · Sunday syllabus sync + rest' },

    { date: 'Nov 13', lvl: 3, summary: 'Study + Gym + Primal · CHEM-107 + Incline press' },
    { date: 'Nov 14', lvl: 4, summary: 'All 4 Pillars · PHYS-131 ACT + Wrestling + HUD' },
    { date: 'Nov 15', lvl: 3, summary: 'Study + Code + Primal · MATH-224/225 + $5 cap check' },
    { date: 'Nov 16', lvl: 4, summary: 'All 4 Pillars · Full combat block + Lab writeup' },
    { date: 'Nov 17', lvl: 4, summary: 'All 4 Pillars · MetricBridge baseline Day 1 + Study' },
    { date: 'Nov 18', lvl: 2, summary: 'Code + Primal · Mac + thedon fleet sync' },
    { date: 'Nov 19', lvl: 3, summary: 'Study + Code + Primal · Exam 1 kinematics drill' },

    { date: 'Nov 20', lvl: 4, summary: 'All 4 Pillars · MetricBridge Day 2 + Upper Push' },
    { date: 'Nov 21', lvl: 3, summary: 'Study + Gym + Primal · PHYS-131 + Core guard' },
    { date: 'Nov 22', lvl: 4, summary: 'All 4 Pillars · CHEM-107 + Muay Thai + Papertrade' },
    { date: 'Nov 23', lvl: 3, summary: 'Study + Code + Primal · Gradescope error log' },
    { date: 'Nov 24', lvl: 4, summary: 'All 4 Pillars · Lower Power + WebAssign + Fleet' },
    { date: 'Nov 25', lvl: 3, summary: 'Code + Gym + Primal · FRESH WAX + 6x3m rounds' },
    { date: 'Nov 26', lvl: 4, summary: 'Today · 91% Readiness · Active single-spine focus' }
  ];

  const SCHOOL_LMS_CONNECTORS = [
    { id: 'd2l', label: 'Brightspace le 1.97 · 102 due', tone: 'is-blue' },
    { id: 'gs', label: 'Gradescope Quiz 1 · 7.5/15.0', tone: 'is-amber' },
    { id: 'wa', label: 'WebAssign sso_login.py', tone: 'is-blue' },
    { id: 'ic', label: 'iClicker PHYS 100% / CHEM 40%', tone: 'is-green' }
  ];

  const SCHOOL_TIMETABLE = [
    {
      day: 'Mon',
      blocks: [
        { course: 'CHEM-107', time: '8:30–9:30a', kind: 'Lecture', room: 'LH 007' },
        { course: 'MATH-224/225', time: '9:45–11:15a', kind: 'Lecture', room: 'LH 011' },
        { course: 'CHEM-107', time: '11:30a–2:30p', kind: 'Lab', room: 'S2 103' }
      ]
    },
    {
      day: 'Tue',
      blocks: [
        { course: 'PHYS-131', time: '9:45–10:45a', kind: 'ACT', room: 'S2 G54' },
        { course: 'PHYS-131', time: '3:15–4:45p', kind: 'Lecture', room: 'LH 002' },
        { course: 'PHIL-150', time: '5:00–6:30p', kind: 'Seminar', room: 'AC G014' }
      ]
    },
    {
      day: 'Wed',
      blocks: [
        { course: 'CHEM-107', time: '8:30–9:30a', kind: 'Lecture', room: 'LH 007' },
        { course: 'MATH-224/225', time: '9:45–11:15a', kind: 'Lecture', room: 'LH 011' },
        { course: 'PHYS-131', time: '12:15–1:15p', kind: 'DIS', room: 'CW 110' }
      ]
    },
    {
      day: 'Thu',
      blocks: [
        { course: 'PHYS-131', time: '3:15–4:45p', kind: 'Lecture', room: 'LH 002' },
        { course: 'PHIL-150', time: '5:00–6:30p', kind: 'Seminar', room: 'AC G014' },
        { course: 'CHEM-107', time: '7:15–9:15p', kind: 'Disc/Lab', room: 'RA 260' }
      ]
    },
    {
      day: 'Fri',
      blocks: [
        { course: 'CHEM-107', time: '8:30–9:30a', kind: 'Lecture', room: 'LH 007' },
        { course: 'MATH-224/225', time: '9:45–11:15a', kind: 'Lecture', room: 'LH 011' },
        { course: 'PHYS-131', time: '12:15–1:15p', kind: 'DIS', room: 'CW 110' },
        { course: 'PHYS-131', time: '2:45–3:45p', kind: 'Lecture', room: 'S1 149' }
      ]
    }
  ];

  const SCHOOL_VAULT_DOCS = [
    {
      id: 'phys-131-exam-1',
      course: 'PHYS-131',
      title: 'PHYS-131 Exam 1 Study Sheet',
      path: 'VetaVault/School/classes/PHYS-131/Exam-1-Study-Sheet.md',
      meta: 'Kinematics, vectors & work-energy triage',
      tags: ['PHYS-131', 'Exam Prep', 'WebAssign'],
      summary: 'Consolidated calculus-based kinematics, 2D projectile decomposition, Newton second law free-body checks, and WebAssign HW07/HW08 energy conservation equations.',
      bullets: [
        '1D/2D Kinematics: separate x (vx = v0 cos θ, ax = 0) and y (ay = −g) before solving time of flight.',
        'Work–Kinetic Energy Theorem: W_net = ΔK = ½mv_f² − ½mv_i² (verified against HW07 problem set).',
        'Potential Energy & Conservative Forces: ΔK + ΔU_g + ΔU_s = W_nc (HW08 conservation check).',
        'iClicker Attendance: 100% locked · ACT Tue 9:45a (S2 G54) + DIS WF 12:15p (CW 110).'
      ]
    },
    {
      id: 'chem-107-cq9',
      course: 'CHEM-107',
      title: 'CHEM-107 CQ9 Stoichiometry',
      path: 'VetaVault/School/classes/CHEM-107/CQ9-Stoichiometry.md',
      meta: 'Reaction balancing, limiting reagent & lab methods',
      tags: ['CHEM-107', 'Stoichiometry', 'Lab 1-3'],
      summary: 'Molar stoichiometry workflow, limiting reactant determination, percent yield error bounds, and Partial Lab Report 1 & 2 Methods section checklist.',
      bullets: [
        'Balance atoms -> convert grams to moles via molar mass -> divide by stoichiometric coefficients to isolate limiting reagent.',
        'Partial Lab Report 1 & 2: Methods & Intro drafted in past passive third-person with glassware tolerances.',
        'Pending D2L Brightspace items: Lab-03 Quiz, Periodic Table Video Quiz, and CQ9 check.',
        'Attendance recovery target: raise iClicker CHEM-107 from 40% via MWF 8:30a LH 007.'
      ]
    },
    {
      id: 'fall-2026-schedule',
      course: 'all',
      title: 'Fall 2026 Class Schedule',
      path: 'VetaVault/School/classes/Fall-2026-Schedule.md',
      meta: 'Binghamton Biochemistry \'30 · 4 core courses',
      tags: ['Schedule', 'Binghamton', 'Biochem \'30'],
      summary: 'Master Fall 2026 room assignments across Lecture Hall (LH), Science 1/2 (S1/S2), Classroom Wing (CW), Academic Building (AC), and RA 260.',
      bullets: [
        'CHEM-107: MWF 8:30–9:30a (LH 007) · Lab Mon 11:30a–2:30p (S2 103) · Thu 7:15–9:15p (RA 260).',
        'MATH-224/225: MWF 9:45–11:15a (LH 011) · Differential -> Integral Calculus sequence.',
        'PHYS-131: Tu/Th 3:15–4:45p (LH 002) · Fri 2:45–3:45p (S1 149) · DIS WF 12:15p (CW 110) · ACT Tu 9:45a (S2 G54).',
        'PHIL-150: Tu/Th 5:00–6:30p (AC G014) · Technology, Ethics & Policy.'
      ]
    },
    {
      id: 'school-nav-index',
      course: 'all',
      title: 'School Navigation Index',
      path: 'VetaVault/School/classes/School-Index.md',
      meta: 'DegreeWorks 44% Reqs · 29% Credits · LMS tokens',
      tags: ['DegreeWorks', 'Brightspace', 'Index'],
      summary: 'Single-spine academic index connecting Brightspace le 1.97 / lp 1.63 (102 items, 12 org-units), Gradescope Quiz 1 (7.5/15.0 review), and WebAssign SSO.',
      bullets: [
        'DegreeWorks Posture: 44% major requirements complete · 29% overall credits · Biochemistry B.S. \'30.',
        'Brightspace D2L: 102 synced deliverables across 12 org-units; prioritize CHEM-107 & PHYS-131.',
        'Gradescope Quiz 1 (7.5/15.0): error log tagged for sig-figs and unit-conversion drill.',
        'WebAssign: sso_login.py bridge verified for PHYS-131 HW07/HW08 submissions.'
      ]
    }
  ];

  const FITNESS_ZONES = [
    {
      id: 'cns-recovery',
      label: 'CNS & Neural',
      shortReadiness: '90%',
      readiness: 90,
      subtitle: 'Autonomic HRV & Primal Fuel',
      muscles: 'Autonomic HRV · Neural Drive · Electrolyte & Glycogen Balance',
      load: 'Nominal Protocol · 3.5L Electrolytes + Creatine/Mg + 8h Sleep Window',
      note: 'MetricBridge 2 / 5d baseline active at 140.2 lbs · 10.1% BF. Single-ingredient primal meals locked.',
      filterDay: 'All Blocks',
      calloutSide: 'right',
      anchor: { x: 204, y: 54 },
      elbow: { x: 254, y: 40 },
      labelPos: { x: 292, y: 36 },
      ringValue: 90
    },
    {
      id: 'shoulders',
      label: 'Shoulders',
      shortReadiness: '86%',
      readiness: 86,
      subtitle: 'Anterior / Lateral Delts · Caution',
      muscles: 'Anterior Deltoids · Lateral Deltoids · Rotator Cuff Stabilizers',
      load: 'Caution (<90%) · Cap Overhead Press RPE 7.5 + Scapular Wall Slides',
      note: 'EDITH Caution (86%): Guard shoulder capsule fatigue before heavy Muay Thai guard & pressing.',
      filterDay: 'Strength · Upper',
      calloutSide: 'left',
      anchor: { x: 146, y: 112 },
      elbow: { x: 112, y: 92 },
      labelPos: { x: 6, y: 86 },
      ringValue: 86
    },
    {
      id: 'upper-push',
      label: 'Upper Push',
      shortReadiness: '92%',
      readiness: 92,
      subtitle: 'Chest & Pressing Mechanics',
      muscles: 'Pectoralis Major · Clavicular Fibers · Triceps Brachii',
      load: 'Nominal Output · Incline DB Press 4 × 8–10 + Controlled 3s Eccentric',
      note: 'Nominal pressing readiness (92%). Keep scapulae pinned and elbows tucked 45°.',
      filterDay: 'Strength · Upper',
      calloutSide: 'left',
      anchor: { x: 170, y: 136 },
      elbow: { x: 116, y: 160 },
      labelPos: { x: 6, y: 154 },
      ringValue: 92
    },
    {
      id: 'upper-pull',
      label: 'Upper Pull',
      shortReadiness: '88%',
      readiness: 88,
      subtitle: 'Upper Back, Lats & Grip · Caution',
      muscles: 'Latissimus Dorsi · Rhomboids · Rear Delts · Forearm Flexors',
      load: 'Caution (<90%) · Hevy Pull B Focus · Controlled Weighted Pull-Ups 4 × 6–8',
      note: 'Minor grip/lat load carryover (88%); emphasize clean scapular depression in Pull B.',
      filterDay: 'Strength · Upper',
      calloutSide: 'right',
      anchor: { x: 234, y: 138 },
      elbow: { x: 270, y: 124 },
      labelPos: { x: 292, y: 118 },
      ringValue: 88
    },
    {
      id: 'lumbar',
      label: 'Lumbar / Back',
      shortReadiness: '72%',
      readiness: 72,
      subtitle: 'Lower Back & Erector Spinae · Caution',
      muscles: 'Erector Spinae · Multifidus · Quadratus Lumborum · Posterior Chain',
      load: 'High-Caution (72%) · Decompress Spine · Swap Heavy Axial Hinge for Pull B / McGill Big 3',
      note: 'EDITH Alert (72% caution): Wrestling level-change fatigue detected. Prioritize thoracic mobility & lumbar decompression.',
      filterDay: 'Muay Thai & Wrestling',
      calloutSide: 'right',
      anchor: { x: 204, y: 196 },
      elbow: { x: 268, y: 206 },
      labelPos: { x: 292, y: 200 },
      ringValue: 72
    },
    {
      id: 'core-combat',
      label: 'Core & Guard',
      shortReadiness: '95%',
      readiness: 95,
      subtitle: 'Core, Obliques & Muay Thai Guard',
      muscles: 'Rectus Abdominis · Transverse Core · Obliques · Guard Frame',
      load: 'Peak Nominal (95%) · 6 × 3m Muay Thai Rounds + Clinch & 45m Hitting',
      note: 'Highest system readiness (95%). Rotational power and rib-guard bracing ready for clinch & bag rounds.',
      filterDay: 'Muay Thai & Wrestling',
      calloutSide: 'left',
      anchor: { x: 176, y: 184 },
      elbow: { x: 116, y: 230 },
      labelPos: { x: 6, y: 224 },
      ringValue: 95
    },
    {
      id: 'lower-power',
      label: 'Quads & Hips',
      shortReadiness: '91%',
      readiness: 91,
      subtitle: 'Quads, Hams & Hip Drive',
      muscles: 'Quadriceps · Hamstrings · Gluteus Maximus · Hip Flexors',
      load: 'Nominal Power (91%) · Front Squat / Split Squat + 5 × 2m Sprawls & Shots',
      note: 'Nominal lower-body readiness (91%); maintain crisp bar speed and explosive level-change mechanics.',
      filterDay: 'Strength · Lower',
      calloutSide: 'left',
      anchor: { x: 168, y: 298 },
      elbow: { x: 116, y: 312 },
      labelPos: { x: 6, y: 306 },
      ringValue: 91
    }
  ];

  const MONEY_EQUITY_SERIES = [
    { label: 'T1', equity: 142800.0 },
    { label: 'T2', equity: 144120.5 },
    { label: 'T3', equity: 143650.0 },
    { label: 'T4', equity: 146410.8 },
    { label: 'T5', equity: 148920.4 },
    { label: 'T6', equity: 147880.0 },
    { label: 'T7', equity: 151340.15 },
    { label: 'T8', equity: 153210.9 },
    { label: 'T9', equity: 154890.6 },
    { label: 'T10', equity: 156635.22 }
  ];

  const MONEY_POSITIONS = [
    {
      id: 'pos-nvda',
      symbol: 'NVDA',
      status: 'Long Bias',
      venue: 'Papertrade :8768 · Simulated/Paper',
      allocation: '185 sh · $24,975.00 est.',
      signal: 'Alpaca /v1beta1/screener · Momentum leader'
    },
    {
      id: 'pos-qqq',
      symbol: 'QQQ',
      status: 'Long Bias',
      venue: 'Papertrade :8768 · Simulated/Paper',
      allocation: '52 sh · $26,104.00 est.',
      signal: 'Papertrade core index posture'
    },
    {
      id: 'pos-msft',
      symbol: 'MSFT',
      status: 'Long Bias',
      venue: 'Papertrade :8768 · Simulated/Paper',
      allocation: '62 sh · $26,236.58 est.',
      signal: 'Cloud & AI infra trend · 10 active trades'
    },
    {
      id: 'pos-amd',
      symbol: 'AMD',
      status: 'Watchlist',
      venue: 'Papertrade :8768 · Simulated/Paper',
      allocation: 'Watch · Screener candidate',
      signal: 'Alpaca /v1beta1/screener · Relative volume scan'
    },
    {
      id: 'pos-smh',
      symbol: 'SMH',
      status: 'Watchlist',
      venue: 'Papertrade :8768 · Simulated/Paper',
      allocation: 'Watch · Sector breadth',
      signal: 'Semiconductor ETF confirmation trigger'
    }
  ];

  const MONEY_AUTOMATIONS = [
    { title: 'seam -> ntfy alert bridge', meta: 'Active · Instant papertrade & threshold push' },
    { title: 'School-day market cron', meta: '9:30a–4:00p EDT · Mon–Fri schedule window' },
    { title: 'money_writer -> seam POST', meta: 'Pipeline status · Local ledger dispatch' },
    { title: 'Alpaca /v1beta1/screener', meta: '10 active paper trades · $79,319.64 cash reserve' }
  ];

  const state = {
    lifeDay: 'Mon',
    lifeHeatmapIdx: HEATMAP_DAYS.length - 1,
    schoolCourse: 'all',
    brightspaceCourse: 'all',
    brightspaceSelectedId: 'bs-1',
    brightspaceLastSent: '',
    schoolWindow: 'all',
    schoolVaultDoc: SCHOOL_VAULT_DOCS[0].id,
    fitnessDay: 'All Blocks',
    fitnessZone: 'core-combat',
    moneyFilter: 'All',
    fitnessMacros: {
      calories: 2420,
      calorieGoal: 2500,
      proteinG: 182,
      proteinGoal: 190,
      carbsG: 260,
      fatG: 68,
      lastLogged: ''
    },
    hevyState: {
      split: 'Push / Pull / Legs',
      nextRoutine: 'Pull B',
      lastSync: 'Ready · 14 routines indexed',
      pushedRoutine: '',
      syncCount: 0
    },
    fitdaysMetrics: {
      weightLbs: 140.2,
      bodyFatPct: 10.1,
      smmLbs: 59.8,
      visceralFat: 2
    },
    lifeTasks: [
      { id: 'life-1', text: 'PHYS-131 Exam 1 review & Kinematics check', meta: 'School · High', done: false },
      { id: 'life-2', text: 'CHEM-107 Partial Lab Report Methods', meta: 'School · Due 23:59', done: false },
      { id: 'life-3', text: 'Upper body push/pull + 45m hitting conditioning', meta: 'Fitness · Daily', done: false },
      { id: 'life-4', text: 'Papertrade :8768 open positions & Alpaca screener review', meta: 'Money · Market', done: false },
      { id: 'life-5', text: 'FRESH WAX Roblox playtest build check', meta: 'Projects · Dev', done: false }
    ],
    routineAnchors: [
      { id: 'routine-1', text: 'FRESH WAX Roblox creator loop & build check', meta: 'Project · Active Dev', done: false },
      { id: 'routine-2', text: 'Mac + thedon Windows rig sync', meta: 'Fleet · Local continuity', done: true },
      { id: 'routine-3', text: 'Morning primal protein + 3.5L electrolytes', meta: 'Primal · 140 lbs · 10% BF', done: true },
      { id: 'routine-4', text: '$5/day OpenRouter spend check', meta: 'Guardrail · Zero silent burn', done: false }
    ],
    schoolDueItems: [
      { id: 'sch-1', course: 'CHEM-107', text: 'CQ9 Reactions & Stoichiometry check', meta: 'CHEM-107 · Stoichiometry', done: false },
      { id: 'sch-2', course: 'CHEM-107', text: 'Partial Lab Report 1 & 2 — Methods / Intro', meta: 'CHEM-107 · Lab Writeup', done: false },
      { id: 'sch-3', course: 'CHEM-107', text: 'Lab-03 Quiz & Periodic Table Video Quiz', meta: 'CHEM-107 · Brightspace D2L', done: false },
      { id: 'sch-4', course: 'PHYS-131', text: 'Exam 1 Study Sheet · Kinematics & Vectors', meta: 'PHYS-131 · Exam Prep', done: false },
      { id: 'sch-5', course: 'PHYS-131', text: 'HW07 KE/Work & HW08 PE Conservation (WebAssign)', meta: 'PHYS-131 · WebAssign', done: false },
      { id: 'sch-6', course: 'MATH-224/225', text: 'Differential -> Integral Calculus transition prep', meta: 'MATH-224/225 · Sequence', done: false },
      { id: 'sch-7', course: 'PHIL-150', text: 'Technology, Ethics & Policy reading brief', meta: 'PHIL-150 · Seminar', done: false }
    ],
    fitnessExercises: [
      { id: 'fit-1', day: 'Strength · Upper', zone: 'upper-pull', text: 'Weighted pull-ups 4 × 6–8', meta: 'Upper Pull · Back/Lats', done: false },
      { id: 'fit-2', day: 'Strength · Upper', zone: 'upper-push', text: 'Incline dumbbell press 4 × 8–10', meta: 'Upper Push · Chest', done: false },
      { id: 'fit-3', day: 'Strength · Upper', zone: 'upper-push', text: 'Overhead press 3 × 8', meta: 'Upper Push · Shoulders', done: false },
      { id: 'fit-4', day: 'Strength · Upper', zone: 'upper-pull', text: 'Rear delt & grip work', meta: 'Upper Pull · Posture/Grip', done: false },
      { id: 'fit-5', day: 'Strength · Lower', zone: 'lower-power', text: 'Front squat / RDL hinge & split squat block', meta: 'Lower Power · Posterior/Quad', done: false },
      { id: 'fit-6', day: 'Muay Thai & Wrestling', zone: 'core-combat', text: '6 × 3min shadowboxing + heavy bag clinch rounds', meta: 'Core & Guard · 45m Conditioning', done: false },
      { id: 'fit-7', day: 'Muay Thai & Wrestling', zone: 'lower-power', text: 'Sprawls & shot drills 5 × 2min', meta: 'Wrestling · Lower Power / Level Change', done: false }
    ],
    primalChecklist: [
      { id: 'diet-1', text: 'Single-ingredient primal protein meals (grass-fed beef / eggs / wild fish)', meta: 'Nutrition · 140 lbs maintenance', done: true },
      { id: 'diet-2', text: 'Zero seed oils & refined sugar exclusion', meta: 'Nutrition · Clean fuel rule', done: true },
      { id: 'diet-3', text: '3.5L electrolytes + creatine & magnesium', meta: 'CNS & Hydration · Daily minerals', done: false },
      { id: 'diet-4', text: '8h sleep window & recovery posture', meta: 'CNS & Hydration · Readiness 91%', done: false }
    ],
    moneyPositions: MONEY_POSITIONS.map((p) => ({ ...p, done: false, priority: 'normal' })),
    moneyGuardrails: [
      { id: 'mon-1', text: '$5/day OpenRouter hard ceiling verified', meta: 'Guardrail · $1.84 / $5.00 used', done: true },
      { id: 'mon-2', text: 'Exact dollar tracking across active harnesses', meta: 'Ledger · Zero silent burn', done: true },
      { id: 'mon-3', text: 'AI income & clipping ROI experiment log', meta: 'Income · Weekly review', done: false },
      { id: 'mon-4', text: 'Papertrade :8768 EOD cash & exposure check', meta: 'Cash Floor · $79,319.64', done: false }
    ]
  };

  let isRenderingAll = false;

  function dispatchDomainsRendered(domain) {
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
      window.dispatchEvent(new CustomEvent('veta:domains-rendered', { detail: { domain: domain || 'all' } }));
    }
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function svgEl(tag, attrs = {}, text) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== undefined && v !== null) node.setAttribute(k, String(v));
    }
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function createSvgCheckIcon() {
    const svg = svgEl('svg', { width: 12, height: 12, viewBox: '0 0 12 12', fill: 'none', 'aria-hidden': 'true' });
    svg.appendChild(svgEl('path', {
      d: 'M2.5 6.2L4.9 8.6L9.5 3.6',
      stroke: 'currentColor',
      'stroke-width': 1.8,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    }));
    return svg;
  }

  function buildLinkButton(label, domain, subTarget, isPrimary) {
    const cls = isPrimary
      ? 'veta-link-btn obs-btn obs-btn-pill is-primary'
      : 'veta-link-btn obs-btn obs-btn-pill obs-btn-ghost';
    const btn = el('button', cls, label);
    btn.setAttribute('type', 'button');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      routeToDomain(domain, subTarget);
    });
    return btn;
  }

  function buildHeader({ eyebrow, title, subtitle, actions }) {
    const header = el('header', 'veta-pillar-header');
    const titleGroup = el('div', 'veta-pillar-title-group');
    titleGroup.append(
      el('p', 'veta-pillar-eyebrow', eyebrow),
      el('h2', 'veta-pillar-title', title),
      el('p', 'veta-pillar-subtitle', subtitle)
    );
    header.appendChild(titleGroup);

    if (actions && actions.length > 0) {
      const actionsWrap = el('div', 'veta-pillar-actions');
      actions.forEach((node) => actionsWrap.appendChild(node));
      header.appendChild(actionsWrap);
    }
    return header;
  }

  function buildKpiBand(tiles) {
    const band = el('div', 'veta-kpi-band');
    tiles.forEach((tile) => {
      const card = el('div', 'veta-kpi-tile');
      card.append(
        el('span', 'veta-kpi-label', tile.label),
        el('strong', 'veta-kpi-value', tile.value),
        el('span', 'veta-kpi-delta', tile.delta)
      );
      band.appendChild(card);
    });
    return band;
  }

  function buildProgressBar(pct, ariaLabel, fillVariantClass) {
    const clamped = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
    const track = el('div', 'veta-progress-track');
    track.setAttribute('role', 'progressbar');
    track.setAttribute('aria-valuemin', '0');
    track.setAttribute('aria-valuemax', '100');
    track.setAttribute('aria-valuenow', String(clamped));
    if (ariaLabel) track.setAttribute('aria-label', ariaLabel);

    const fill = el('div', fillVariantClass ? `veta-progress-fill ${fillVariantClass}` : 'veta-progress-fill');
    fill.style.width = `${clamped}%`;
    track.appendChild(fill);
    return track;
  }

  function buildSpineCard({ title, meta, span2, bodyId, extraHeadNodes, cardClass }) {
    const classes = ['veta-spine-card'];
    if (span2) classes.push('is-span-2');
    if (cardClass) classes.push(cardClass);
    const card = el('article', classes.join(' '));
    const head = el('div', 'veta-card-head');
    const headText = el('div');
    headText.append(
      el('h3', 'veta-card-title', title),
      el('p', 'veta-card-meta', meta)
    );
    head.appendChild(headText);
    if (extraHeadNodes && extraHeadNodes.length > 0) {
      const headRight = el('div', 'veta-pillar-actions');
      extraHeadNodes.forEach((n) => headRight.appendChild(n));
      head.appendChild(headRight);
    }

    const body = el('div', 'veta-card-body');
    if (bodyId) body.id = bodyId;
    card.append(head, body);
    return { card, body };
  }

  function buildMacroStrip(domain) {
    const strip = el('div', 'veta-macro-strip');
    strip.setAttribute('role', 'group');
    strip.setAttribute('aria-label', `Mass organization macros for ${domain}`);

    const triageBtn = el('button', 'obs-btn obs-btn-pill veta-macro-btn', 'Triage All');
    triageBtn.setAttribute('type', 'button');
    triageBtn.setAttribute('data-macro-trigger', 'triage-all');
    triageBtn.addEventListener('click', () => {
      if (window.__vetaBatch && typeof window.__vetaBatch.runMacro === 'function') {
        window.__vetaBatch.runMacro('triage-all');
      }
    });

    const orgBtn = el('button', 'obs-btn obs-btn-pill is-primary veta-macro-btn', 'Mass Organize');
    orgBtn.setAttribute('type', 'button');
    orgBtn.setAttribute('data-macro-trigger', `organize-${domain}`);
    orgBtn.addEventListener('click', () => {
      if (window.__vetaBatch && typeof window.__vetaBatch.runMacro === 'function') {
        window.__vetaBatch.runMacro(`organize-${domain}`);
      }
    });

    const selectAllBtn = el('button', 'obs-btn obs-btn-pill obs-btn-ghost veta-macro-btn', 'Select All');
    selectAllBtn.setAttribute('type', 'button');
    selectAllBtn.setAttribute('data-select-all', domain);
    selectAllBtn.addEventListener('click', () => {
      if (window.__vetaBatch && typeof window.__vetaBatch.selectAllVisible === 'function') {
        window.__vetaBatch.selectAllVisible(domain);
      }
    });

    const paletteBtn = el('button', 'obs-btn obs-btn-pill obs-btn-ghost veta-macro-btn', '⌘K Macros');
    paletteBtn.setAttribute('type', 'button');
    paletteBtn.setAttribute('data-open-macros', '1');
    paletteBtn.addEventListener('click', () => {
      if (window.__vetaTabs && typeof window.__vetaTabs.openCommandPalette === 'function') {
        window.__vetaTabs.openCommandPalette();
      }
    });

    strip.append(triageBtn, orgBtn, selectAllBtn, paletteBtn);
    return strip;
  }

  function buildSelectToggle(domain, id, labelText, isSelected) {
    const toggle = el('span', isSelected ? 'veta-select-toggle is-selected' : 'veta-select-toggle');
    toggle.setAttribute('role', 'checkbox');
    toggle.setAttribute('aria-checked', String(Boolean(isSelected)));
    toggle.setAttribute('tabindex', '0');
    toggle.setAttribute('data-select-toggle', '1');
    toggle.setAttribute('data-select-id', id);
    toggle.setAttribute('data-select-domain', domain);
    toggle.setAttribute('aria-label', `Select ${labelText || id}`);
    if (isSelected) {
      toggle.appendChild(createSvgCheckIcon());
    }

    const triggerToggle = (e) => {
      e.stopPropagation();
      if (window.__vetaBatch && typeof window.__vetaBatch.toggleSelect === 'function') {
        window.__vetaBatch.toggleSelect(domain, id, Boolean(e.shiftKey));
      }
    };

    toggle.addEventListener('click', triggerToggle);
    toggle.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'Enter') {
        e.preventDefault();
        triggerToggle(e);
      }
    });
    return toggle;
  }

  function buildCheckRow(item, onToggle, extraClass, extraBadgeText, selectDomain) {
    const isSelected = Boolean(
      selectDomain &&
      item &&
      item.id &&
      window.__vetaBatch &&
      typeof window.__vetaBatch.isSelected === 'function' &&
      window.__vetaBatch.isSelected(selectDomain, item.id)
    );
    const cls = ['veta-check-row'];
    if (item.done) cls.push('is-done');
    if (isSelected) cls.push('is-selected');
    if (extraClass) cls.push(extraClass);
    const btn = el('button', cls.join(' '));
    btn.setAttribute('type', 'button');
    btn.setAttribute('aria-pressed', String(Boolean(item.done)));
    if (selectDomain && item && item.id) {
      btn.setAttribute('data-row-id', item.id);
      btn.setAttribute('data-row-domain', selectDomain);
      btn.appendChild(buildSelectToggle(selectDomain, item.id, item.text, isSelected));
    }

    const box = el('span', 'veta-check-box');
    box.setAttribute('aria-hidden', 'true');
    if (item.done) {
      box.appendChild(createSvgCheckIcon());
    }

    const label = el('span', 'veta-check-label', item.text);
    const metaText = extraBadgeText ? `${extraBadgeText} · ${item.meta}` : item.meta;
    const meta = el('span', 'veta-card-meta', metaText);

    btn.append(box, label, meta);
    btn.addEventListener('click', (e) => {
      if (e.shiftKey && selectDomain && item && item.id) {
        e.preventDefault();
        if (window.__vetaBatch && typeof window.__vetaBatch.toggleSelect === 'function') {
          window.__vetaBatch.toggleSelect(selectDomain, item.id, true);
        }
        return;
      }
      onToggle(item);
    });
    return btn;
  }

  function buildScheduleRow(title, detail, badgeText, selectDomain, itemId, isDone) {
    const isSelected = Boolean(
      selectDomain &&
      itemId &&
      window.__vetaBatch &&
      typeof window.__vetaBatch.isSelected === 'function' &&
      window.__vetaBatch.isSelected(selectDomain, itemId)
    );
    const cls = ['veta-schedule-row'];
    if (isDone) cls.push('is-done');
    if (isSelected) cls.push('is-selected');
    const row = el('div', cls.join(' '));
    if (selectDomain && itemId) {
      row.setAttribute('data-row-id', itemId);
      row.setAttribute('data-row-domain', selectDomain);
      row.appendChild(buildSelectToggle(selectDomain, itemId, title, isSelected));
      row.addEventListener('click', (e) => {
        if (e.shiftKey && window.__vetaBatch && typeof window.__vetaBatch.toggleSelect === 'function') {
          e.preventDefault();
          window.__vetaBatch.toggleSelect(selectDomain, itemId, true);
        }
      });
    }
    const main = el('div');
    main.append(
      el('strong', 'veta-card-title', title),
      el('p', 'veta-card-meta', detail)
    );
    row.appendChild(main);
    if (badgeText) {
      row.appendChild(el('span', 'v4-badge is-neutral', badgeText));
    }
    return row;
  }

  function buildFilterRow(options, activeValue, onSelect, ariaLabel) {
    const row = el('div', 'veta-filter-row');
    row.setAttribute('role', 'group');
    if (ariaLabel) row.setAttribute('aria-label', ariaLabel);

    options.forEach((opt) => {
      const isActive = opt.id === activeValue;
      const pill = el('button', isActive ? 'veta-course-pill is-active' : 'veta-course-pill', opt.label);
      pill.setAttribute('type', 'button');
      pill.setAttribute('aria-pressed', String(isActive));
      pill.addEventListener('click', () => onSelect(opt.id));
      row.appendChild(pill);
    });
    return row;
  }

  /* --------------------------------------------------------------------------
   * SVG Visual Builders (100% createElementNS + CSS-class styled)
   * -------------------------------------------------------------------------- */

  function buildMiniFitnessRingSvg(pct) {
    const size = 44;
    const r = 17;
    const c = 2 * Math.PI * r;
    const offset = c * (1 - Math.max(0, Math.min(100, pct)) / 100);
    const svg = svgEl('svg', {
      class: 'veta-mini-ring-svg',
      viewBox: `0 0 ${size} ${size}`,
      width: size,
      height: size,
      'aria-hidden': 'true'
    });
    svg.append(
      svgEl('circle', { class: 'veta-ring-track', cx: 22, cy: 22, r }),
      svgEl('circle', {
        class: 'veta-ring-fill is-fitness',
        cx: 22,
        cy: 22,
        r,
        'stroke-dasharray': c.toFixed(2),
        'stroke-dashoffset': offset.toFixed(2),
        transform: 'rotate(-90 22 22)'
      }),
      svgEl('path', {
        class: 'veta-mini-pulse-path',
        d: 'M12 22 H16 L19 16 L22 28 L25 19 L28 22 H32'
      })
    );
    return svg;
  }

  function buildMoneySparklineSvg() {
    const w = 148;
    const h = 38;
    const padX = 4;
    const padY = 5;
    const vals = MONEY_EQUITY_SERIES.map((d) => d.equity);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const span = max - min || 1;
    const pts = vals.map((v, i) => {
      const x = padX + (i / (vals.length - 1)) * (w - padX * 2);
      const y = h - padY - ((v - min) / span) * (h - padY * 2);
      return [Number(x.toFixed(1)), Number(y.toFixed(1))];
    });
    const linePts = pts.map(([x, y]) => `${x},${y}`).join(' ');
    const areaPts = `${pts[0][0]},${h - padY} ${linePts} ${pts[pts.length - 1][0]},${h - padY}`;
    const last = pts[pts.length - 1];

    const svg = svgEl('svg', {
      class: 'veta-sparkline-svg',
      viewBox: `0 0 ${w} ${h}`,
      role: 'img',
      'aria-label': 'Papertrade equity mini trend toward $156,635.22'
    });
    svg.append(
      svgEl('polygon', { class: 'veta-sparkline-area', points: areaPts }),
      svgEl('polyline', { class: 'veta-sparkline-line', points: linePts }),
      svgEl('circle', { class: 'veta-sparkline-dot', cx: last[0], cy: last[1], r: 3 })
    );
    return svg;
  }

  function buildLifeActivitySvg(activeDayId) {
    const w = 560;
    const h = 190;
    const pad = { top: 18, right: 18, bottom: 28, left: 34 };
    const plotW = w - pad.left - pad.right;
    const plotH = h - pad.top - pad.bottom;
    const maxHrs = 12;

    const svg = svgEl('svg', {
      id: 'life-activity-svg',
      class: 'veta-chart-svg',
      viewBox: `0 0 ${w} ${h}`,
      role: 'img',
      'aria-label': 'Weekly stacked hours across School, Veta/Code, Fitness/Combat, and Markets'
    });

    // Horizontal grid lines (0h, 4h, 8h, 12h)
    [0, 4, 8, 12].forEach((tick) => {
      const y = pad.top + plotH - (tick / maxHrs) * plotH;
      svg.append(
        svgEl('line', {
          class: 'veta-chart-grid',
          x1: pad.left,
          y1: y.toFixed(1),
          x2: w - pad.right,
          y2: y.toFixed(1)
        }),
        svgEl('text', {
          class: 'veta-chart-axis-label',
          x: pad.left - 6,
          y: (y + 3).toFixed(1),
          'text-anchor': 'end'
        }, `${tick}h`)
      );
    });

    const colStep = plotW / LIFE_WEEK_DAYS.length;
    const barW = Math.min(34, colStep * 0.48);
    const trendPoints = [];

    LIFE_WEEK_DAYS.forEach((day, idx) => {
      const cx = pad.left + colStep * (idx + 0.5);
      const bx = cx - barW / 2;
      const isSelected = day.id === activeDayId;
      const total = day.school + day.code + day.fitness + day.money;

      const dayGroup = svgEl('g', {
        class: isSelected ? 'veta-chart-day is-active' : 'veta-chart-day',
        role: 'button',
        tabindex: '0',
        'aria-label': `${day.label}: ${total.toFixed(1)} total hours`,
        'data-life-day': day.id
      });

      if (isSelected) {
        dayGroup.appendChild(svgEl('rect', {
          class: 'veta-chart-focus-band',
          x: (cx - colStep * 0.42).toFixed(1),
          y: pad.top - 4,
          width: (colStep * 0.84).toFixed(1),
          height: plotH + 8,
          rx: 6
        }));
      }

      const segments = [
        { cls: 'is-school', hrs: day.school },
        { cls: 'is-code', hrs: day.code },
        { cls: 'is-fitness', hrs: day.fitness },
        { cls: 'is-money', hrs: day.money }
      ];

      let runningY = pad.top + plotH;
      segments.forEach((seg) => {
        const segH = (seg.hrs / maxHrs) * plotH;
        runningY -= segH;
        dayGroup.appendChild(svgEl('rect', {
          class: `veta-chart-bar ${seg.cls}${isSelected ? ' is-active' : ''}`,
          x: bx.toFixed(1),
          y: runningY.toFixed(1),
          width: barW.toFixed(1),
          height: Math.max(2, segH - 1).toFixed(1),
          rx: 2
        }));
      });

      const topY = pad.top + plotH - (total / maxHrs) * plotH;
      trendPoints.push([cx, topY]);

      dayGroup.appendChild(svgEl('text', {
        class: isSelected ? 'veta-chart-axis-label is-active' : 'veta-chart-axis-label',
        x: cx.toFixed(1),
        y: h - 8,
        'text-anchor': 'middle'
      }, day.label));

      dayGroup.addEventListener('click', () => selectLifeDay(day.id));
      dayGroup.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectLifeDay(day.id);
        }
      });

      svg.appendChild(dayGroup);
    });

    svg.appendChild(svgEl('polyline', {
      class: 'veta-chart-line',
      points: trendPoints.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
    }));

    trendPoints.forEach(([x, y], idx) => {
      const isSelected = LIFE_WEEK_DAYS[idx].id === activeDayId;
      svg.appendChild(svgEl('circle', {
        class: isSelected ? 'veta-chart-dot is-active' : 'veta-chart-dot',
        cx: x.toFixed(1),
        cy: y.toFixed(1),
        r: isSelected ? 4.2 : 3
      }));
    });

    return svg;
  }

  function buildDegreeWorksRingSvg() {
    const svg = svgEl('svg', {
      class: 'veta-ring-svg',
      viewBox: '0 0 120 120',
      width: 112,
      height: 112,
      role: 'img',
      'aria-label': 'DegreeWorks progress: 44% requirements and 29% credits'
    });
    const rOuter = 48;
    const cOuter = 2 * Math.PI * rOuter;
    const offOuter = cOuter * (1 - 0.44);

    const rInner = 37;
    const cInner = 2 * Math.PI * rInner;
    const offInner = cInner * (1 - 0.29);

    svg.append(
      svgEl('circle', { class: 'veta-ring-track', cx: 60, cy: 60, r: rOuter }),
      svgEl('circle', {
        class: 'veta-ring-fill is-primary',
        cx: 60,
        cy: 60,
        r: rOuter,
        'stroke-dasharray': cOuter.toFixed(2),
        'stroke-dashoffset': offOuter.toFixed(2),
        transform: 'rotate(-90 60 60)'
      }),
      svgEl('circle', { class: 'veta-ring-track is-inner', cx: 60, cy: 60, r: rInner }),
      svgEl('circle', {
        class: 'veta-ring-fill is-secondary',
        cx: 60,
        cy: 60,
        r: rInner,
        'stroke-dasharray': cInner.toFixed(2),
        'stroke-dashoffset': offInner.toFixed(2),
        transform: 'rotate(-90 60 60)'
      }),
      svgEl('text', { class: 'veta-ring-value', x: 60, y: 58, 'text-anchor': 'middle' }, '44%'),
      svgEl('text', { class: 'veta-ring-label', x: 60, y: 73, 'text-anchor': 'middle' }, 'Reqs')
    );
    return svg;
  }

  function buildBiometricRingSvg(pct, label, variantClass) {
    const r = 24;
    const c = 2 * Math.PI * r;
    const offset = c * (1 - Math.max(0, Math.min(100, pct)) / 100);
    const wrap = el('div', 'veta-biometric-ring-item');
    const svg = svgEl('svg', {
      class: 'veta-biometric-ring-svg',
      viewBox: '0 0 64 64',
      width: 64,
      height: 64,
      role: 'img',
      'aria-label': `${label} ${pct}%`
    });
    svg.append(
      svgEl('circle', { class: 'veta-ring-track', cx: 32, cy: 32, r }),
      svgEl('circle', {
        class: `veta-ring-fill ${variantClass || 'is-primary'}`,
        cx: 32,
        cy: 32,
        r,
        'stroke-dasharray': c.toFixed(2),
        'stroke-dashoffset': offset.toFixed(2),
        transform: 'rotate(-90 32 32)'
      }),
      svgEl('text', { class: 'veta-ring-value is-sm', x: 32, y: 36, 'text-anchor': 'middle' }, `${pct}%`)
    );
    wrap.append(svg, el('span', 'veta-kpi-label', label));
    return wrap;
  }

  function buildHoloBodyHudSvg(activeZoneId) {
    const svg = svgEl('svg', {
      id: 'fitness-body-hud-svg',
      class: 'veta-body-svg edith-hud-svg',
      viewBox: '0 0 400 470',
      role: 'group',
      'aria-label': 'Interactive E.D.I.T.H. holographic anatomical body HUD'
    });

    // 1. Territory Studio E.D.I.T.H. orbital perimeter reticles & calibration crosshairs
    const reticle = svgEl('g', { class: 'veta-hud-reticle edith-reticle-frame', 'aria-hidden': 'true' });
    reticle.append(
      svgEl('circle', { class: 'veta-hud-ring is-outer edith-grid-ring', cx: 190, cy: 230, r: 172 }),
      svgEl('circle', { class: 'veta-hud-ring is-mid edith-grid-ring', cx: 190, cy: 230, r: 132 }),
      svgEl('circle', { class: 'veta-hud-ring is-inner edith-grid-ring', cx: 190, cy: 230, r: 88 }),
      svgEl('line', { class: 'veta-hud-crosshair edith-axis-line', x1: 190, y1: 18, x2: 190, y2: 452 }),
      svgEl('line', { class: 'veta-hud-crosshair edith-axis-line', x1: 26, y1: 230, x2: 354, y2: 230 }),
      svgEl('path', { class: 'veta-hud-bracket edith-corner-bracket', d: 'M98 28 H120 M98 28 V50' }),
      svgEl('path', { class: 'veta-hud-bracket edith-corner-bracket', d: 'M282 28 H260 M282 28 V50' }),
      svgEl('path', { class: 'veta-hud-bracket edith-corner-bracket', d: 'M98 436 H120 M98 436 V414' }),
      svgEl('path', { class: 'veta-hud-bracket edith-corner-bracket', d: 'M282 436 H260 M282 436 V414' })
    );
    svg.appendChild(reticle);

    // 2. Crisp architectural hairline anatomical silhouette
    const silhouette = svgEl('g', { class: 'veta-body-silhouette edith-silhouette', 'aria-hidden': 'true' });
    silhouette.append(
      svgEl('polygon', {
        class: 'veta-body-part edith-silhouette-part',
        points: '190,34 206,42 208,64 198,79 182,79 172,64 174,42'
      }),
      svgEl('polygon', {
        class: 'veta-body-part edith-silhouette-part',
        points: '182,79 198,79 204,94 226,102 154,102 176,94'
      }),
      svgEl('polygon', {
        class: 'veta-body-part edith-silhouette-part',
        points: '154,102 226,102 242,118 228,162 218,220 162,220 152,162 138,118'
      }),
      svgEl('polygon', {
        class: 'veta-body-part edith-silhouette-part',
        points: '138,118 152,134 136,184 128,236 116,232 122,176'
      }),
      svgEl('polygon', {
        class: 'veta-body-part edith-silhouette-part',
        points: '242,118 228,134 244,184 252,236 264,232 258,176'
      }),
      svgEl('polygon', {
        class: 'veta-body-part edith-silhouette-part',
        points: '162,220 218,220 226,248 196,256 184,256 154,248'
      }),
      svgEl('polygon', {
        class: 'veta-body-part edith-silhouette-part',
        points: '154,248 184,256 182,324 174,394 168,424 156,424 158,386 150,320'
      }),
      svgEl('polygon', {
        class: 'veta-body-part edith-silhouette-part',
        points: '226,248 196,256 198,324 206,394 212,424 224,424 222,386 230,320'
      }),
      svgEl('line', { class: 'veta-body-wire edith-wireframe', x1: 190, y1: 82, x2: 190, y2: 248 }),
      svgEl('line', { class: 'veta-body-wire edith-wireframe', x1: 152, y1: 136, x2: 228, y2: 136 }),
      svgEl('line', { class: 'veta-body-wire edith-wireframe', x1: 162, y1: 184, x2: 218, y2: 184 }),
      svgEl('line', { class: 'veta-body-wire edith-wireframe', x1: 160, y1: 204, x2: 220, y2: 204 })
    );
    svg.appendChild(silhouette);

    // 3. Interactive E.D.I.T.H. anatomical zone geometries + concentric tracking reticles
    const zoneShapes = {
      'cns-recovery': [
        svgEl('circle', { class: 'veta-zone-shape edith-zone-shape', cx: 190, cy: 56, r: 20 }),
        svgEl('circle', { class: 'veta-zone-pulse edith-reticle-ring', cx: 190, cy: 56, r: 26 })
      ],
      shoulders: [
        svgEl('circle', { class: 'veta-zone-shape edith-zone-shape', cx: 146, cy: 112, r: 12 }),
        svgEl('circle', { class: 'veta-zone-shape edith-zone-shape', cx: 234, cy: 112, r: 12 }),
        svgEl('circle', { class: 'veta-zone-pulse edith-reticle-ring', cx: 146, cy: 112, r: 17 })
      ],
      'upper-push': [
        svgEl('polygon', {
          class: 'veta-zone-shape edith-zone-shape',
          points: '152,112 228,112 224,142 156,142'
        }),
        svgEl('line', { class: 'veta-zone-wire edith-wireframe', x1: 190, y1: 112, x2: 190, y2: 142 })
      ],
      'upper-pull': [
        svgEl('polygon', {
          class: 'veta-zone-shape edith-zone-shape',
          points: '144,136 162,144 156,174 138,160'
        }),
        svgEl('polygon', {
          class: 'veta-zone-shape edith-zone-shape',
          points: '236,136 218,144 224,174 242,160'
        }),
        svgEl('rect', { class: 'veta-zone-shape edith-zone-shape', x: 116, y: 186, width: 16, height: 40, rx: 5 }),
        svgEl('rect', { class: 'veta-zone-shape edith-zone-shape', x: 248, y: 186, width: 16, height: 40, rx: 5 })
      ],
      lumbar: [
        svgEl('polygon', {
          class: 'veta-zone-shape edith-zone-shape',
          points: '166,186 214,186 220,218 160,218'
        }),
        svgEl('circle', { class: 'veta-zone-pulse edith-reticle-ring', cx: 190, cy: 202, r: 22 }),
        svgEl('line', { class: 'veta-zone-wire edith-wireframe', x1: 168, y1: 202, x2: 212, y2: 202 })
      ],
      'core-combat': [
        svgEl('polygon', {
          class: 'veta-zone-shape edith-zone-shape',
          points: '166,146 214,146 214,184 166,184'
        }),
        svgEl('line', { class: 'veta-zone-wire edith-wireframe', x1: 168, y1: 165, x2: 212, y2: 165 })
      ],
      'lower-power': [
        svgEl('polygon', {
          class: 'veta-zone-shape edith-zone-shape',
          points: '152,232 186,244 182,356 154,356 148,296'
        }),
        svgEl('polygon', {
          class: 'veta-zone-shape edith-zone-shape',
          points: '228,232 194,244 198,356 226,356 232,296'
        })
      ]
    };

    FITNESS_ZONES.forEach((zone) => {
      const isActive = zone.id === activeZoneId;
      const isCaution = zone.readiness < 90;
      const statusClass = isCaution ? 'edith-zone--caution' : 'edith-zone--nominal';
      const group = svgEl('g', {
        class: `veta-body-zone edith-zone ${statusClass}${isActive ? ' is-active' : ''}`,
        role: 'button',
        tabindex: '0',
        'aria-pressed': String(isActive),
        'aria-label': `${zone.label} · ${zone.shortReadiness} · ${isCaution ? 'Caution' : 'Nominal'} · ${zone.subtitle}`,
        'data-fitness-zone': zone.id,
        'data-edith-status': isCaution ? 'caution' : 'nominal'
      });

      (zoneShapes[zone.id] || []).forEach((shape) => group.appendChild(shape));

      // Concentric tracking reticle around target anchor
      const reticleGroup = svgEl('g', { class: 'edith-reticle' });
      reticleGroup.append(
        svgEl('circle', {
          class: 'edith-reticle-ring is-outer',
          cx: zone.anchor.x,
          cy: zone.anchor.y,
          r: isActive ? 13 : 10
        }),
        svgEl('circle', {
          class: 'edith-reticle-ring is-inner',
          cx: zone.anchor.x,
          cy: zone.anchor.y,
          r: isActive ? 6 : 4.5
        }),
        svgEl('line', {
          class: 'edith-reticle-tick',
          x1: zone.anchor.x - 15,
          y1: zone.anchor.y,
          x2: zone.anchor.x - 10,
          y2: zone.anchor.y
        }),
        svgEl('line', {
          class: 'edith-reticle-tick',
          x1: zone.anchor.x + 10,
          y1: zone.anchor.y,
          x2: zone.anchor.x + 15,
          y2: zone.anchor.y
        })
      );
      group.appendChild(reticleGroup);

      // Angled leader callout line & anchor dot
      const endX = zone.calloutSide === 'left' ? 110 : 290;
      const calloutPath = `M${zone.anchor.x} ${zone.anchor.y} L${zone.elbow.x} ${zone.elbow.y} L${endX} ${zone.elbow.y}`;
      group.append(
        svgEl('circle', {
          class: 'veta-body-callout-dot edith-callout-dot',
          cx: zone.anchor.x,
          cy: zone.anchor.y,
          r: isActive ? 3.8 : 2.6
        }),
        svgEl('path', { class: 'veta-body-callout edith-callout', d: calloutPath })
      );

      // Compact pill tag & short label
      const tagW = 102;
      const tagX = zone.calloutSide === 'left' ? 4 : 292;
      const tagY = zone.labelPos.y - 10;
      const shortTags = {
        'cns-recovery': 'Neural',
        shoulders: 'Caution',
        'upper-push': 'Chest',
        'upper-pull': 'Lats/Grip',
        lumbar: 'Caution',
        'core-combat': 'Combat',
        'lower-power': 'Quads/Hip'
      };
      group.append(
        svgEl('rect', {
          class: 'veta-body-tag-bg edith-tag-bg',
          x: tagX,
          y: tagY,
          width: tagW,
          height: 30,
          rx: 5
        }),
        svgEl('text', {
          class: 'veta-body-tag-title edith-tag-title',
          x: tagX + 7,
          y: tagY + 12
        }, zone.label),
        svgEl('text', {
          class: 'veta-body-tag-meta edith-tag-meta',
          x: tagX + 7,
          y: tagY + 24
        }, `${zone.shortReadiness} · ${shortTags[zone.id] || 'Zone'}`)
      );

      group.addEventListener('click', () => selectFitnessZone(zone.id));
      group.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectFitnessZone(zone.id);
        }
      });

      svg.appendChild(group);
    });

    return svg;
  }

  function buildMoneyEquitySvg() {
    const w = 560;
    const h = 190;
    const pad = { top: 20, right: 20, bottom: 28, left: 56 };
    const plotW = w - pad.left - pad.right;
    const plotH = h - pad.top - pad.bottom;

    const minVal = 70000;
    const maxVal = 165000;
    const cashReserve = 79319.64;

    const toY = (val) => pad.top + plotH - ((val - minVal) / (maxVal - minVal)) * plotH;
    const toX = (idx) => pad.left + (idx / (MONEY_EQUITY_SERIES.length - 1)) * plotW;

    const svg = svgEl('svg', {
      id: 'money-equity-svg',
      class: 'veta-chart-svg',
      viewBox: `0 0 ${w} ${h}`,
      role: 'img',
      'aria-label': 'Papertrade equity curve reaching $156,635.22 against $79,319.64 cash reserve'
    });

    // Grid lines
    [80000, 110000, 140000, 160000].forEach((tick) => {
      const y = toY(tick);
      svg.append(
        svgEl('line', {
          class: 'veta-chart-grid',
          x1: pad.left,
          y1: y.toFixed(1),
          x2: w - pad.right,
          y2: y.toFixed(1)
        }),
        svgEl('text', {
          class: 'veta-chart-axis-label',
          x: pad.left - 8,
          y: (y + 3).toFixed(1),
          'text-anchor': 'end'
        }, `$${Math.round(tick / 1000)}k`)
      );
    });

    // Cash reserve baseline
    const cashY = toY(cashReserve);
    svg.append(
      svgEl('line', {
        class: 'veta-chart-baseline',
        x1: pad.left,
        y1: cashY.toFixed(1),
        x2: w - pad.right,
        y2: cashY.toFixed(1)
      }),
      svgEl('text', {
        class: 'veta-chart-axis-label',
        x: w - pad.right,
        y: (cashY - 5).toFixed(1),
        'text-anchor': 'end'
      }, 'Cash Floor $79,319.64')
    );

    const pts = MONEY_EQUITY_SERIES.map((d, i) => [toX(i), toY(d.equity)]);
    const linePts = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    const areaPts = `${pts[0][0].toFixed(1)},${(pad.top + plotH).toFixed(1)} ${linePts} ${pts[pts.length - 1][0].toFixed(1)},${(pad.top + plotH).toFixed(1)}`;

    svg.append(
      svgEl('polygon', { class: 'veta-chart-area', points: areaPts }),
      svgEl('polyline', { class: 'veta-chart-line', points: linePts })
    );

    pts.forEach(([x, y], i) => {
      const isLast = i === pts.length - 1;
      svg.append(
        svgEl('circle', {
          class: isLast ? 'veta-chart-dot is-active' : 'veta-chart-dot',
          cx: x.toFixed(1),
          cy: y.toFixed(1),
          r: isLast ? 4.5 : 3
        }),
        svgEl('text', {
          class: isLast ? 'veta-chart-axis-label is-active' : 'veta-chart-axis-label',
          x: x.toFixed(1),
          y: h - 8,
          'text-anchor': 'middle'
        }, MONEY_EQUITY_SERIES[i].label)
      );
    });

    return svg;
  }

  /* --------------------------------------------------------------------------
   * Panel 1: #panel-life (Personal Command Cockpit)
   * -------------------------------------------------------------------------- */

  function renderLifePanel() {
    const panel = document.getElementById('panel-life');
    if (!panel) return;

    const activeEl = document.activeElement;
    const restoreCaptureFocus = Boolean(activeEl && activeEl.id === 'life-capture-input');

    const total = state.lifeTasks.length;
    const doneCount = state.lifeTasks.filter((t) => t.done).length;
    const remaining = total - doneCount;
    const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;
    const openSchoolCount = state.schoolDueItems.filter((s) => !s.done).length;

    const activeDayObj = LIFE_WEEK_DAYS.find((d) => d.id === state.lifeDay) || LIFE_WEEK_DAYS[0];
    const activeDayTotal = activeDayObj.school + activeDayObj.code + activeDayObj.fitness + activeDayObj.money;

    const shell = el('div', 'veta-pillar-shell');
    shell.appendChild(
      buildHeader({
        eyebrow: '01 / LIFE · WORKSPACE',
        title: 'Life Spine',
        subtitle: 'Personal command cockpit across School, Fitness, Money, Knowledge, and Engine.',
        actions: [
          buildMacroStrip('life'),
          buildLinkButton('Open Engine', 'engine', null, false),
          buildLinkButton('Open Knowledge', 'knowledge', null, true)
        ]
      })
    );

    const captureForm = el('form', 'veta-quick-capture');
    captureForm.id = 'life-capture-form';
    const captureInput = el('input', 'veta-capture-input');
    captureInput.id = 'life-capture-input';
    captureInput.setAttribute('type', 'text');
    captureInput.setAttribute('placeholder', 'Quick capture focus item to Today\'s Priority Spine…');
    captureInput.setAttribute('aria-label', 'Quick capture focus item');
    captureInput.setAttribute('autocomplete', 'off');

    const captureBtn = el('button', 'obs-btn obs-btn-pill is-primary', 'Add Focus');
    captureBtn.setAttribute('type', 'submit');

    captureForm.append(captureInput, captureBtn);
    captureForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const added = addLifeTask(captureInput.value);
      if (added) {
        const nextInput = document.getElementById('life-capture-input');
        if (nextInput) {
          nextInput.value = '';
          nextInput.focus();
        }
      }
    });
    shell.appendChild(captureForm);

    shell.appendChild(
      buildKpiBand([
        {
          label: 'Priority Queue',
          value: `${remaining} / ${total} open`,
          delta: `${doneCount} completed · ${pct}% cleared`
        },
        {
          label: 'School Load',
          value: '4 Courses · 102 D2L',
          delta: `${openSchoolCount} open due · 44% DegreeWorks`
        },
        {
          label: 'Fitness Baseline',
          value: '91% · 140 lbs',
          delta: '10% BF · 2/5d MetricBridge · Muay Thai'
        },
        {
          label: 'Money Equity',
          value: '$156,635.22',
          delta: '$79,319.64 cash · $5/day OpenRouter cap'
        }
      ])
    );

    // Mini-Windows Row (4 clickable mini-portal windows)
    const miniRow = el('section', 'veta-mini-windows');
    miniRow.setAttribute('aria-label', 'Domain mini-portal windows');

    // 1. School Mini-Window
    const schoolWin = el('button', 'veta-mini-window is-school');
    schoolWin.setAttribute('type', 'button');
    schoolWin.append(
      el('span', 'veta-kpi-label', 'SCHOOL PORTAL · PHYS-131 / CHEM-107'),
      el('strong', 'veta-card-title', 'MWF 8:30a CHEM-107 (LH 007)'),
      el('span', 'veta-card-meta', `${openSchoolCount} open due items · 44% DegreeWorks`),
      buildProgressBar(44, 'DegreeWorks 44% completion')
    );
    schoolWin.addEventListener('click', () => routeToDomain('school'));

    // 2. Fitness Mini-Window
    const fitWin = el('button', 'veta-mini-window is-fitness');
    fitWin.setAttribute('type', 'button');
    const fitBody = el('div', 'veta-mini-window-split');
    const fitInfo = el('div');
    fitInfo.append(
      el('strong', 'veta-card-title', '91% Body Readiness'),
      el('span', 'veta-card-meta', '140 lbs · 10% BF · Muay Thai + Upper Push')
    );
    fitBody.append(buildMiniFitnessRingSvg(91), fitInfo);
    fitWin.append(
      el('span', 'veta-kpi-label', 'FITNESS & COMBAT HUD'),
      fitBody
    );
    fitWin.addEventListener('click', () => routeToDomain('fitness'));

    // 3. Money Mini-Window
    const moneyWin = el('button', 'veta-mini-window is-money');
    moneyWin.setAttribute('type', 'button');
    moneyWin.append(
      el('span', 'veta-kpi-label', 'MONEY · PAPERTRADE :8768'),
      el('strong', 'veta-kpi-value', '$156,635.22'),
      buildMoneySparklineSvg(),
      el('span', 'veta-card-meta', '$79,319.64 cash · $5/day cap')
    );
    moneyWin.addEventListener('click', () => routeToDomain('money'));

    // 4. Knowledge & Engine Mini-Window
    const sysWin = el('div', 'veta-mini-window is-system');
    const sysActions = el('div', 'veta-mini-actions');
    sysActions.append(
      buildLinkButton('Open Knowledge', 'knowledge', null, true),
      buildLinkButton('Open Engine', 'engine', null, false)
    );
    sysWin.append(
      el('span', 'veta-kpi-label', 'KNOWLEDGE & ENGINE'),
      el('strong', 'veta-card-title', 'Savant KG :8094'),
      el('span', 'veta-card-meta', '7 Harnesses · 6 mapped · 1 local'),
      sysActions
    );

    miniRow.append(schoolWin, fitWin, moneyWin, sysWin);
    shell.appendChild(miniRow);

    // Graphs & Activity Maps Row (2 cards)
    const graphsRow = el('section', 'veta-graphs-row');
    graphsRow.setAttribute('aria-label', 'Weekly activity charts and 35-day execution map');

    // Card A: Weekly Activity & Focus Allocation Graph
    const activityCard = buildSpineCard({
      title: 'Weekly Activity & Focus Allocation',
      meta: `${activeDayObj.label} · ${activeDayTotal.toFixed(1)}h logged · ${activeDayObj.focus}`,
      span2: false,
      extraHeadNodes: [el('span', 'v4-badge is-blue', `${activeDayObj.label} Active`)]
    });
    activityCard.body.appendChild(
      buildFilterRow(
        LIFE_WEEK_DAYS.map((d) => ({ id: d.id, label: d.label })),
        state.lifeDay,
        (dayId) => selectLifeDay(dayId),
        'Select day of week focus breakdown'
      )
    );

    const breakdown = el('div', 'veta-day-breakdown');
    [
      { cls: 'is-school', label: 'School', val: `${activeDayObj.school}h` },
      { cls: 'is-code', label: 'Veta/Code', val: `${activeDayObj.code}h` },
      { cls: 'is-fitness', label: 'Fitness/Combat', val: `${activeDayObj.fitness}h` },
      { cls: 'is-money', label: 'Markets/Projects', val: `${activeDayObj.money}h` }
    ].forEach((b) => {
      const chip = el('span', `veta-breakdown-chip ${b.cls}`);
      chip.append(
        el('span', 'veta-breakdown-dot'),
        el('span', null, `${b.label}: ${b.val}`)
      );
      breakdown.appendChild(chip);
    });
    activityCard.body.append(breakdown, buildLifeActivitySvg(state.lifeDay));

    // Card B: 35-Day Execution Activity Map (Heatmap)
    const selectedHeat = HEATMAP_DAYS[state.lifeHeatmapIdx] || HEATMAP_DAYS[HEATMAP_DAYS.length - 1];
    const heatmapCard = buildSpineCard({
      title: '35-Day Execution Activity Map',
      meta: '5 weeks × 7 days across Study, Gym, Primal, and Code',
      span2: false,
      extraHeadNodes: [el('span', 'v4-badge is-green', '35d Streak Grid')]
    });

    const heatmapStatus = el('p', 'veta-heatmap-status', `${selectedHeat.date} (Level ${selectedHeat.lvl}/4) · ${selectedHeat.summary}`);
    heatmapStatus.id = 'life-heatmap-status';

    const heatmapGrid = el('div', 'veta-heatmap-grid');
    heatmapGrid.id = 'life-heatmap-grid';
    heatmapGrid.setAttribute('role', 'grid');
    heatmapGrid.setAttribute('aria-label', '35-day execution consistency heatmap');

    HEATMAP_DAYS.forEach((cellData, idx) => {
      const isSelected = idx === state.lifeHeatmapIdx;
      const cell = el('button', `veta-heat-cell lvl-${cellData.lvl}${isSelected ? ' is-selected' : ''}`);
      cell.setAttribute('type', 'button');
      cell.setAttribute('data-day-index', String(idx));
      cell.setAttribute('aria-pressed', String(isSelected));
      cell.setAttribute('aria-label', `${cellData.date} · Level ${cellData.lvl} · ${cellData.summary}`);

      const updateStatusPreview = () => {
        heatmapStatus.textContent = `${cellData.date} (Level ${cellData.lvl}/4) · ${cellData.summary}`;
      };

      cell.addEventListener('mouseenter', updateStatusPreview);
      cell.addEventListener('focus', updateStatusPreview);
      cell.addEventListener('click', () => {
        state.lifeHeatmapIdx = idx;
        heatmapGrid.querySelectorAll('.veta-heat-cell').forEach((n, j) => {
          const active = j === idx;
          n.classList.toggle('is-selected', active);
          n.setAttribute('aria-pressed', String(active));
        });
        updateStatusPreview();
      });

      heatmapGrid.appendChild(cell);
    });

    const heatmapLegend = el('div', 'veta-heatmap-legend');
    heatmapLegend.appendChild(el('span', 'veta-card-meta', 'Less'));
    [0, 1, 2, 3, 4].forEach((lvl) => {
      const swatch = el('span', `veta-heat-cell lvl-${lvl} is-legend`);
      swatch.setAttribute('aria-hidden', 'true');
      heatmapLegend.appendChild(swatch);
    });
    heatmapLegend.appendChild(el('span', 'veta-card-meta', 'More'));

    heatmapCard.body.append(heatmapGrid, heatmapStatus, heatmapLegend);
    graphsRow.append(activityCard.card, heatmapCard.card);
    shell.appendChild(graphsRow);

    // Bottom Row: Priority Spine + Active Projects & Fleet Hardware
    const grid = el('div', 'veta-pillar-grid');

    const priorityCard = buildSpineCard({
      title: 'Today\'s Priority Spine',
      meta: `${remaining} remaining of ${total} active priorities`,
      span2: true,
      bodyId: 'life-priority-list',
      extraHeadNodes: [el('span', 'v4-badge is-blue', `${pct}% Done`)]
    });
    priorityCard.body.appendChild(buildProgressBar(pct, 'Today priority completion'));
    state.lifeTasks.forEach((task) => {
      priorityCard.body.appendChild(
        buildCheckRow(task, (item) => {
          item.done = !item.done;
          renderLifePanel();
        }, '', null, 'life')
      );
    });
    grid.appendChild(priorityCard.card);

    const routineDone = state.routineAnchors.filter((r) => r.done).length;
    const routineCard = buildSpineCard({
      title: 'Active Projects & Fleet Hardware',
      meta: `${routineDone} / ${state.routineAnchors.length} anchors · FRESH WAX · Mac + thedon`,
      span2: false,
      extraHeadNodes: [
        buildLinkButton('Engine', 'engine', null, false),
        buildLinkButton('Knowledge', 'knowledge', null, false)
      ]
    });
    state.routineAnchors.forEach((anchor) => {
      routineCard.body.appendChild(
        buildCheckRow(anchor, (item) => {
          item.done = !item.done;
          renderLifePanel();
        }, '', null, 'life')
      );
    });
    routineCard.body.append(
      buildScheduleRow('FRESH WAX', 'Roblox build & playtest iteration loop', 'Project'),
      buildScheduleRow('Mac + thedon', 'Local dual-rig continuity & Savant KG :8094', 'Fleet')
    );
    grid.appendChild(routineCard.card);

    shell.appendChild(grid);
    panel.replaceChildren(shell);

    if (restoreCaptureFocus) {
      const nextInput = document.getElementById('life-capture-input');
      if (nextInput) nextInput.focus();
    }
    if (!isRenderingAll) {
      dispatchDomainsRendered('life');
    }
  }

  /* --------------------------------------------------------------------------
   * Panel 2: #panel-school (3-Window Academic Portal)
   * -------------------------------------------------------------------------- */

  function renderSchoolPanel() {
    const panel = document.getElementById('panel-school');
    if (!panel) return;

    const activeCourse = state.schoolCourse;
    const activeWindow = state.schoolWindow;
    const filteredDue = activeCourse === 'all'
      ? state.schoolDueItems
      : state.schoolDueItems.filter((item) => item.course === activeCourse);

    const openCount = filteredDue.filter((item) => !item.done).length;
    const doneCount = filteredDue.length - openCount;
    const pct = filteredDue.length > 0 ? Math.round((doneCount / filteredDue.length) * 100) : 0;

    const activeDoc = SCHOOL_VAULT_DOCS.find((d) => d.id === state.schoolVaultDoc) || SCHOOL_VAULT_DOCS[0];

    const shell = el('div', 'veta-pillar-shell');
    shell.appendChild(
      buildHeader({
        eyebrow: '02 / SCHOOL · BINGHAMTON',
        title: 'School Spine',
        subtitle: '3-window academic portal across Brightspace LMS, My School timetable & DegreeWorks, and VetaVault/School/classes/.',
        actions: [
          buildMacroStrip('school'),
          buildLinkButton('Open Full Graph in Knowledge', 'knowledge', 'school', true)
        ]
      })
    );

    const controlsWrap = el('div', 'veta-school-controls');
    controlsWrap.append(
      buildFilterRow(
        SCHOOL_WINDOWS,
        activeWindow,
        (winId) => selectSchoolWindow(winId),
        'Switch school portal window'
      ),
      buildFilterRow(
        KNOWN_COURSES.map((id) => ({ id, label: id === 'all' ? 'All Courses' : id })),
        activeCourse,
        (courseId) => filterSchoolCourse(courseId),
        'Filter coursework by course'
      )
    );
    shell.appendChild(controlsWrap);

    shell.appendChild(
      buildKpiBand([
        { label: 'Enrolled Courses', value: '4 Core · 12 Org-Units', delta: 'Fall 2026 Binghamton' },
        { label: 'D2L Brightspace', value: '102 Items Synced', delta: 'Brightspace le 1.97 / lp 1.63' },
        { label: 'DegreeWorks', value: '44% Reqs · 29% Credits', delta: 'Biochemistry B.S. \'30' },
        { label: 'iClicker Attendance', value: 'PHYS 100% · CHEM 40%', delta: `${openCount} / ${filteredDue.length} visible tasks open` }
      ])
    );

    const grid = el('div', 'veta-pillar-grid');

    // Dedicated Live Brightspace Portal Window (#school-brightspace-window)
    const bsCourse = state.brightspaceCourse || 'all';
    const bsFeed = bsCourse === 'all'
      ? BRIGHTSPACE_FEED
      : BRIGHTSPACE_FEED.filter((item) => item.course === bsCourse);
    const activeBsItem = bsFeed.find((item) => item.id === state.brightspaceSelectedId)
      || bsFeed.find((item) => item.urgent)
      || bsFeed[0]
      || BRIGHTSPACE_FEED[0];

    const portalFrame = el('section', 'veta-portal-frame veta-spine-card is-span-2');
    portalFrame.id = 'school-brightspace-window';
    portalFrame.setAttribute('data-school-window', 'brightspace');
    portalFrame.setAttribute('aria-label', 'Live Brightspace Portal Window');
    if (activeWindow !== 'all' && activeWindow !== 'brightspace') {
      portalFrame.hidden = true;
    }

    const portalHeader = el('div', 'veta-portal-header');
    const portalTitleWrap = el('div', 'veta-portal-header-copy');
    portalTitleWrap.append(
      el('span', 'veta-kpi-label', 'brightspace.binghamton.edu · veta-lms MCP (le 1.97 / lp 1.63) · Native WKWebView / CDP Slot'),
      el('h3', 'veta-card-title', 'Brightspace Live Portal Window')
    );
    const portalBadges = el('div', 'veta-pillar-actions');
    portalBadges.append(
      el('span', 'v4-badge is-blue', 'WKWebView / CDP Slot'),
      el('span', 'v4-badge is-green', 'iClicker: PHYS 100% · CHEM 40%')
    );
    const sendToLifeBtn = el('button', 'obs-btn obs-btn-pill is-primary', 'Send to Life Spine');
    sendToLifeBtn.id = 'btn-brightspace-send-life';
    sendToLifeBtn.setAttribute('type', 'button');
    sendToLifeBtn.addEventListener('click', () => {
      sendBrightspaceToLife(activeBsItem ? activeBsItem.id : null);
    });
    portalBadges.appendChild(sendToLifeBtn);
    portalHeader.append(portalTitleWrap, portalBadges);

    const portalSwitcher = buildFilterRow(
      BRIGHTSPACE_COURSES,
      bsCourse,
      (courseId) => selectBrightspaceCourse(courseId),
      'Brightspace course switcher'
    );
    portalSwitcher.id = 'brightspace-course-switcher';

    const portalFeed = el('div', 'veta-portal-feed');
    portalFeed.id = 'brightspace-portal-feed';
    bsFeed.forEach((item) => {
      const isFocused = activeBsItem && item.id === activeBsItem.id;
      const row = el('div', `veta-schedule-row veta-portal-item${isFocused ? ' is-selected' : ''}`);
      row.setAttribute('data-brightspace-item', item.id);
      row.setAttribute('tabindex', '0');
      row.setAttribute('role', 'button');
      row.setAttribute('aria-pressed', String(isFocused));

      const copy = el('div');
      copy.append(
        el('strong', 'veta-card-title', `${item.course} · ${item.title}`),
        el('p', 'veta-card-meta', `${item.source} · ${item.meta}`)
      );

      const rowRight = el('div', 'veta-pillar-actions');
      rowRight.appendChild(el('span', item.urgent ? 'v4-badge is-amber' : 'v4-badge is-neutral', item.urgent ? 'Urgent' : 'Active'));
      const itemSendBtn = el('button', 'obs-btn obs-btn-pill obs-btn-ghost', 'Send → Life');
      itemSendBtn.setAttribute('type', 'button');
      itemSendBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        sendBrightspaceToLife(item.id);
      });
      rowRight.appendChild(itemSendBtn);

      row.append(copy, rowRight);
      const selectFeedItem = () => {
        state.brightspaceSelectedId = item.id;
        renderSchoolPanel();
      };
      row.addEventListener('click', selectFeedItem);
      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectFeedItem();
        }
      });
      portalFeed.appendChild(row);
    });

    const portalStatus = el(
      'p',
      'veta-card-meta veta-portal-status',
      state.brightspaceLastSent
        ? `Synced to Life Spine: ${state.brightspaceLastSent}`
        : 'Gradescope: Quiz 1 · 7.5/15.0 · iClicker: PHYS 100% · CHEM 40% · Select any item to push to Life Spine.'
    );
    portalStatus.id = 'brightspace-portal-status';

    portalFrame.append(portalHeader, portalSwitcher, portalFeed, portalStatus);
    grid.appendChild(portalFrame);

    // Window 1: Brightspace & LMS Portal
    const dueCard = buildSpineCard({
      title: 'Brightspace & LMS Portal',
      meta: activeCourse === 'all'
        ? `${openCount} open across 4 core courses`
        : `${activeCourse} · ${openCount} open items`,
      span2: true,
      bodyId: 'school-due-list',
      extraHeadNodes: [el('span', 'v4-badge is-blue', `${pct}% Cleared`)]
    });
    dueCard.card.setAttribute('data-school-window', 'brightspace');
    if (activeWindow !== 'all' && activeWindow !== 'brightspace') {
      dueCard.card.hidden = true;
    }

    const lmsPills = el('div', 'veta-lms-pills');
    SCHOOL_LMS_CONNECTORS.forEach((conn) => {
      lmsPills.appendChild(el('span', `v4-badge ${conn.tone}`, conn.label));
    });
    dueCard.body.append(lmsPills, buildProgressBar(pct, 'Coursework completion'));
    filteredDue.forEach((item) => {
      dueCard.body.appendChild(
        buildCheckRow(item, (target) => {
          target.done = !target.done;
          renderSchoolPanel();
        }, '', null, 'school')
      );
    });
    grid.appendChild(dueCard.card);

    // Window 2: My School Timetable & DegreeWorks
    const mySchoolCard = buildSpineCard({
      title: 'My School Timetable & DegreeWorks',
      meta: '44% Reqs · 29% Credits · Biochem \'30 · Mon–Fri room schedule',
      span2: activeWindow === 'myschool',
      extraHeadNodes: [el('span', 'v4-badge is-blue', 'Fall 2026')]
    });
    mySchoolCard.card.setAttribute('data-school-window', 'myschool');
    if (activeWindow !== 'all' && activeWindow !== 'myschool') {
      mySchoolCard.card.hidden = true;
    }

    const degreeOverview = el('div', 'veta-degreeworks-band');
    const degreeStats = el('div', 'veta-degreeworks-meta');
    degreeStats.append(
      el('strong', 'veta-card-title', 'Biochemistry B.S. \'30'),
      el('p', 'veta-card-meta', '44% Reqs · 29% Credits · 12 Org-Units Synced'),
      buildProgressBar(44, 'DegreeWorks requirements'),
      buildProgressBar(29, 'DegreeWorks credits', 'is-green')
    );
    degreeOverview.append(buildDegreeWorksRingSvg(), degreeStats);
    mySchoolCard.body.appendChild(degreeOverview);

    const timetable = el('div', 'veta-school-timetable');
    timetable.setAttribute('role', 'grid');
    timetable.setAttribute('aria-label', 'Fall 2026 Monday through Friday class timetable');

    SCHOOL_TIMETABLE.forEach((dayCol) => {
      const col = el('div', 'veta-timetable-day');
      col.appendChild(el('div', 'veta-timetable-day-head', dayCol.day));
      dayCol.blocks.forEach((blk) => {
        const isMatched = activeCourse !== 'all' && blk.course === activeCourse;
        const isDimmed = activeCourse !== 'all' && blk.course !== activeCourse;
        const blockBtn = el('button', `veta-timetable-block${isMatched ? ' is-highlighted' : ''}${isDimmed ? ' is-dimmed' : ''}`);
        blockBtn.setAttribute('type', 'button');
        blockBtn.setAttribute('aria-pressed', String(isMatched));
        blockBtn.append(
          el('strong', 'veta-timetable-course', blk.course),
          el('span', 'veta-timetable-time', `${blk.time} · ${blk.kind}`),
          el('span', 'veta-timetable-room', blk.room)
        );
        blockBtn.addEventListener('click', () => {
          filterSchoolCourse(activeCourse === blk.course ? 'all' : blk.course);
        });
        col.appendChild(blockBtn);
      });
      timetable.appendChild(col);
    });
    mySchoolCard.body.appendChild(timetable);
    grid.appendChild(mySchoolCard.card);

    // Window 3: My School Vault (VetaVault/School/classes/)
    const vaultCard = buildSpineCard({
      title: 'My School Vault (VetaVault/School/classes/)',
      meta: 'Structured study sheets, stoichiometry notes & schedule index',
      span2: true,
      extraHeadNodes: [buildLinkButton('Open Full Graph in Knowledge', 'knowledge', 'school', false)]
    });
    vaultCard.card.setAttribute('data-school-window', 'vault');
    if (activeWindow !== 'all' && activeWindow !== 'vault') {
      vaultCard.card.hidden = true;
    }

    const vaultSplit = el('div', 'veta-vault-preview-split');
    const vaultList = el('div', 'veta-vault-doc-list');
    vaultList.setAttribute('role', 'listbox');
    vaultList.setAttribute('aria-label', 'School Vault notes');

    SCHOOL_VAULT_DOCS.forEach((doc) => {
      const isSelected = doc.id === activeDoc.id;
      const itemBtn = el('button', `veta-vault-doc-btn${isSelected ? ' is-active' : ''}`);
      itemBtn.setAttribute('type', 'button');
      itemBtn.setAttribute('role', 'option');
      itemBtn.setAttribute('aria-selected', String(isSelected));
      itemBtn.append(
        el('strong', 'veta-card-title', doc.title),
        el('span', 'veta-card-meta', doc.meta)
      );
      itemBtn.addEventListener('click', () => selectSchoolVaultDoc(doc.id));
      vaultList.appendChild(itemBtn);
    });

    const reader = el('div', 'veta-vault-reader');
    const readerTags = el('div', 'veta-filter-row');
    activeDoc.tags.forEach((tag) => readerTags.appendChild(el('span', 'v4-badge is-neutral', tag)));

    const bulletList = el('ul', 'veta-vault-bullets');
    activeDoc.bullets.forEach((line) => bulletList.appendChild(el('li', null, line)));

    const readerActions = el('div', 'veta-pillar-actions');
    readerActions.appendChild(buildLinkButton('Open Full Graph in Knowledge', 'knowledge', 'school', true));

    reader.append(
      el('span', 'veta-kpi-label', activeDoc.path),
      el('h4', 'veta-card-title', activeDoc.title),
      readerTags,
      el('p', 'veta-card-meta', activeDoc.summary),
      bulletList,
      readerActions
    );

    vaultSplit.append(vaultList, reader);
    vaultCard.body.appendChild(vaultSplit);
    grid.appendChild(vaultCard.card);

    shell.appendChild(grid);
    panel.replaceChildren(shell);
    if (!isRenderingAll) {
      dispatchDomainsRendered('school');
    }
  }

  /* --------------------------------------------------------------------------
   * Panel 3: #panel-fitness (Spider-Man / Stark Holographic Body HUD)
   * -------------------------------------------------------------------------- */

  function renderFitnessPanel() {
    const panel = document.getElementById('panel-fitness');
    if (!panel) return;

    const activeZone = FITNESS_ZONES.find((z) => z.id === state.fitnessZone) || FITNESS_ZONES.find((z) => z.id === 'core-combat') || FITNESS_ZONES[0];
    const activeDay = state.fitnessDay;
    const visibleExercises = activeDay === 'All Blocks'
      ? state.fitnessExercises
      : state.fitnessExercises.filter((ex) => ex.day === activeDay);

    const workoutDone = visibleExercises.filter((ex) => ex.done).length;
    const workoutPct = visibleExercises.length > 0 ? Math.round((workoutDone / visibleExercises.length) * 100) : 0;
    const dietDone = state.primalChecklist.filter((d) => d.done).length;
    const baselinePct = 40; // 2 / 5 days logged
    const macros = state.fitnessMacros;
    const fitdays = state.fitdaysMetrics;
    const hevy = state.hevyState;
    const activeCaution = activeZone.readiness < 90;

    const shell = el('div', 'veta-pillar-shell');
    shell.appendChild(
      buildHeader({
        eyebrow: '03 / FITNESS · E.D.I.T.H. HOLO HUD',
        title: 'Fitness Spine',
        subtitle: 'Territory Studio E.D.I.T.H. anatomical AR telemetry, Hevy Pro routine sync, Fitdays smart scale & MyFitnessPal macros.',
        actions: [
          buildMacroStrip('fitness'),
          buildLinkButton('Back to Life Spine', 'life', null, false)
        ]
      })
    );

    shell.appendChild(
      buildKpiBand([
        { label: 'Fitdays Weight', value: `${fitdays.weightLbs} lbs`, delta: `${fitdays.bodyFatPct}% BF · ${fitdays.smmLbs} lb SMM` },
        { label: 'MyFitnessPal', value: `${macros.calories.toLocaleString()} kcal`, delta: `${macros.proteinG}g / ${macros.proteinGoal}g Protein` },
        { label: 'EDITH Readiness', value: '91%', delta: `${activeZone.label}: ${activeZone.shortReadiness}${activeCaution ? ' (Caution)' : ' (Nominal)'}` },
        { label: 'Hevy Pro Split', value: hevy.nextRoutine, delta: `${hevy.split} · ${hevy.lastSync}` }
      ])
    );

    // Main 2-Column E.D.I.T.H. Holographic Body HUD Stage
    const hudLayout = el('div', 'veta-body-hud-layout');

    // Left: Interactive E.D.I.T.H. Holo-Body Stage + Quick Zone Chips
    const stageCard = buildSpineCard({
      title: 'E.D.I.T.H. Anatomical Telemetry HUD',
      meta: 'Nominal >= 90% (Cyan) · Caution < 90% (Amber) · Click any zone or reticle',
      span2: false,
      cardClass: 'veta-body-stage-card',
      extraHeadNodes: [
        el('span', activeCaution ? 'v4-badge is-amber' : 'v4-badge is-blue', `${activeZone.label} · ${activeZone.shortReadiness}`)
      ]
    });
    const stageWrap = el('div', 'veta-body-stage');
    stageWrap.appendChild(buildHoloBodyHudSvg(activeZone.id));
    stageCard.body.append(
      stageWrap,
      buildFilterRow(
        FITNESS_ZONES.map((z) => ({ id: z.id, label: `${z.label} · ${z.shortReadiness}` })),
        activeZone.id,
        (zoneId) => selectFitnessZone(zoneId),
        'Select anatomical telemetry zone'
      )
    );

    // Right Column Stack: Telemetry Card + Training Drills + Primal Checklist
    const rightCol = el('div', 'veta-body-telemetry-col');

    // 1. Selected Zone Telemetry Card
    const teleCard = buildSpineCard({
      title: `${activeZone.label} · ${activeZone.shortReadiness} Readiness`,
      meta: activeZone.subtitle,
      span2: false,
      extraHeadNodes: [
        el('span', activeCaution ? 'v4-badge is-amber' : 'v4-badge is-green', activeCaution ? 'Caution <90%' : 'Nominal >=90%')
      ]
    });
    const bioRings = el('div', 'veta-biometric-rings');
    bioRings.append(
      buildBiometricRingSvg(activeZone.ringValue, activeZone.label, activeCaution ? 'is-amber' : 'is-primary'),
      buildBiometricRingSvg(91, 'System HRV', 'is-green'),
      buildBiometricRingSvg(baselinePct, 'Baseline 2/5d', 'is-amber')
    );
    teleCard.body.append(
      bioRings,
      buildScheduleRow('Target Muscle Groups', activeZone.muscles, activeCaution ? 'Caution' : 'Nominal'),
      buildScheduleRow('Load Recommendation', activeZone.load, activeZone.shortReadiness),
      buildScheduleRow('Recovery & Form Cue', activeZone.note, 'EDITH HUD')
    );

    // 2. Interactive Training & Combat Drills (#fitness-training-list)
    const trainCard = buildSpineCard({
      title: 'Training & Combat Drills',
      meta: `${workoutDone} / ${visibleExercises.length} logged · Emphasizing ${activeZone.label}`,
      span2: false,
      bodyId: 'fitness-training-list',
      extraHeadNodes: [el('span', 'v4-badge is-blue', `${workoutPct}% Complete`)]
    });
    trainCard.body.append(
      buildFilterRow(
        FITNESS_DAYS.map((d) => ({ id: d, label: d })),
        activeDay,
        (dayId) => {
          state.fitnessDay = dayId;
          renderFitnessPanel();
        },
        'Filter training blocks'
      ),
      buildProgressBar(workoutPct, 'Training block completion')
    );

    // Sort zone-matched exercises first when viewing All Blocks
    const orderedExercises = [...visibleExercises].sort((a, b) => {
      const aMatch = a.zone === activeZone.id ? 0 : 1;
      const bMatch = b.zone === activeZone.id ? 0 : 1;
      return aMatch - bMatch;
    });
    orderedExercises.forEach((exercise) => {
      const matchesZone = exercise.zone === activeZone.id;
      trainCard.body.appendChild(
        buildCheckRow(
          exercise,
          (item) => {
            item.done = !item.done;
            renderFitnessPanel();
          },
          matchesZone ? 'is-zone-match' : '',
          matchesZone ? activeZone.label : null,
          'fitness'
        )
      );
    });

    // 3. Primal Diet & Recovery Protocol
    const dietCard = buildSpineCard({
      title: 'Primal Diet & Recovery Protocol',
      meta: `${dietDone} / ${state.primalChecklist.length} adherence checks · MetricBridge 2 / 5d`,
      span2: false,
      extraHeadNodes: [el('span', 'v4-badge is-amber', '2 / 5 Days')]
    });
    dietCard.body.appendChild(buildProgressBar(baselinePct, 'MetricBridge 5-day baseline progress'));
    state.primalChecklist.forEach((entry) => {
      dietCard.body.appendChild(
        buildCheckRow(entry, (item) => {
          item.done = !item.done;
          renderFitnessPanel();
        }, '', null, 'fitness')
      );
    });
    dietCard.body.append(
      buildScheduleRow('Wrestling (4 yrs) + Muay Thai Conditioning', '45m hitting, clinch rounds, sprawls & shot drills', 'Combat')
    );

    rightCol.append(teleCard.card, trainCard.card, dietCard.card);
    hudLayout.append(stageCard.card, rightCol);
    shell.appendChild(hudLayout);

    // Connector Telemetry Strip (#fitness-connectors) — Hevy Pro API, Fitdays, MyFitnessPal
    const connectorStrip = el('section', 'veta-connector-strip');
    connectorStrip.id = 'fitness-connectors';
    connectorStrip.setAttribute('aria-label', 'Fitness telemetry connectors');

    // Card 1: Hevy Pro API
    const hevyCard = buildSpineCard({
      title: 'Hevy Pro API (api.hevyapp.com/v1)',
      meta: `${hevy.split} · Next: ${hevy.nextRoutine}`,
      span2: false,
      extraHeadNodes: [el('span', 'v4-badge is-blue', hevy.lastSync)]
    });
    const hevyActions = el('div', 'veta-pillar-actions');
    const syncHevyBtn = el('button', 'obs-btn obs-btn-pill is-primary', 'Sync Hevy Workouts');
    syncHevyBtn.id = 'btn-hevy-sync';
    syncHevyBtn.setAttribute('type', 'button');
    syncHevyBtn.setAttribute('data-hevy-action', 'sync');
    syncHevyBtn.addEventListener('click', () => syncHevyRoutines('sync'));

    const pushHevyBtn = el('button', 'obs-btn obs-btn-pill', 'Push Routine → Hevy');
    pushHevyBtn.id = 'btn-hevy-push';
    pushHevyBtn.setAttribute('type', 'button');
    pushHevyBtn.setAttribute('data-hevy-action', 'push');
    pushHevyBtn.addEventListener('click', () => syncHevyRoutines('push'));

    hevyActions.append(syncHevyBtn, pushHevyBtn);
    hevyCard.body.append(
      buildScheduleRow(`${hevy.split} · Next: ${hevy.nextRoutine}`, hevy.pushedRoutine ? `Queued: ${hevy.pushedRoutine}` : 'Adaptive routine slot linked to EDITH readiness', 'Hevy Pro'),
      hevyActions
    );

    // Card 2: Fitdays (Apple Health / MetricBridge)
    const fitdaysCard = buildSpineCard({
      title: 'Fitdays (Apple Health / MetricBridge)',
      meta: 'Smart scale body-composition telemetry',
      span2: false,
      extraHeadNodes: [el('span', 'v4-badge is-green', '2 / 5d Lock')]
    });
    fitdaysCard.body.append(
      buildScheduleRow(
        `${fitdays.weightLbs} lbs · ${fitdays.bodyFatPct}% BF · ${fitdays.smmLbs} lb SMM · Visceral Fat ${fitdays.visceralFat}`,
        'Apple Health -> MetricBridge body composition baseline',
        'Fitdays'
      )
    );

    // Card 3: MyFitnessPal (Apple Health / MetricBridge)
    const mfpCard = buildSpineCard({
      title: 'MyFitnessPal (Apple Health / MetricBridge)',
      meta: `${macros.calories.toLocaleString()} / ${macros.calorieGoal.toLocaleString()} kcal · ${macros.proteinG}g / ${macros.proteinGoal}g Protein · ${macros.carbsG}g C · ${macros.fatG}g F`,
      span2: false,
      extraHeadNodes: [el('span', macros.proteinG >= macros.proteinGoal ? 'v4-badge is-green' : 'v4-badge is-amber', `${macros.proteinG}g P`)]
    });
    const mfpPct = Math.min(100, Math.round((macros.proteinG / macros.proteinGoal) * 100));
    const mfpActions = el('div', 'veta-pillar-actions');
    const logProteinBtn = el('button', 'obs-btn obs-btn-pill is-primary', '+40g Protein');
    logProteinBtn.id = 'btn-fitness-log-protein';
    logProteinBtn.setAttribute('type', 'button');
    logProteinBtn.setAttribute('data-fitness-action', 'log-protein');
    logProteinBtn.addEventListener('click', () => logFitnessProtein(40));
    mfpActions.appendChild(logProteinBtn);
    if (macros.lastLogged) {
      mfpActions.appendChild(el('span', 'v4-badge is-green', macros.lastLogged));
    }

    mfpCard.body.append(
      buildProgressBar(mfpPct, 'Daily protein goal completion', macros.proteinG >= macros.proteinGoal ? 'is-green' : ''),
      buildScheduleRow(
        `${macros.calories.toLocaleString()} / ${macros.calorieGoal.toLocaleString()} kcal · ${macros.proteinG}g / ${macros.proteinGoal}g Protein`,
        `${macros.carbsG}g Carbs · ${macros.fatG}g Fat · Primal single-ingredient fuel`,
        'MFP Sync'
      ),
      mfpActions
    );

    connectorStrip.append(hevyCard.card, fitdaysCard.card, mfpCard.card);
    shell.appendChild(connectorStrip);

    panel.replaceChildren(shell);
    if (!isRenderingAll) {
      dispatchDomainsRendered('fitness');
    }
  }

  /* --------------------------------------------------------------------------
   * Panel 4: #panel-money (Equity Curve + Papertrade :8768 + Spend Cap)
   * -------------------------------------------------------------------------- */

  function renderMoneyPanel() {
    const panel = document.getElementById('panel-money');
    if (!panel) return;

    const activeFilter = state.moneyFilter;
    const visiblePositions = activeFilter === 'All'
      ? state.moneyPositions
      : state.moneyPositions.filter((pos) => pos.status === activeFilter);

    const guardDone = state.moneyGuardrails.filter((g) => g.done).length;
    const openRouterUsed = 1.84;
    const openRouterCap = 5.0;
    const openRouterPct = Math.round((openRouterUsed / openRouterCap) * 100);

    const shell = el('div', 'veta-pillar-shell');
    shell.appendChild(
      buildHeader({
        eyebrow: '04 / MONEY · PAPERTRADE',
        title: 'Money Spine',
        subtitle: 'Simulated papertrade equity curve, Alpaca /v1beta1/screener candidates, seam->ntfy alert bridge, and strict $5/day API cap.',
        actions: [
          buildMacroStrip('money'),
          buildLinkButton('Inspect Agent Fleet in Engine', 'engine', null, true)
        ]
      })
    );

    shell.appendChild(
      buildKpiBand([
        { label: 'Papertrade Equity', value: '$156,635.22', delta: 'Papertrade :8768 · Simulated/Paper' },
        { label: 'Available Cash', value: '$79,319.64', delta: '50.6% liquid reserve' },
        { label: 'Executed Trades', value: '10 Active', delta: 'Simulated/Paper ledger' },
        { label: 'OpenRouter Daily Cap', value: '$5.00 / Day', delta: `$${openRouterUsed.toFixed(2)} used · Zero silent burn` }
      ])
    );

    const grid = el('div', 'veta-pillar-grid');

    // Card 1: Equity Curve + $5.00 / Day OpenRouter Budget
    const equityCard = buildSpineCard({
      title: 'Papertrade Equity Curve & $5.00 / Day Spend Cap',
      meta: '10-trade trajectory toward $156,635.22 equity vs $79,319.64 cash reserve',
      span2: true,
      extraHeadNodes: [el('span', 'v4-badge is-green', '+$13,835.22 Sim')]
    });
    const budgetWrap = el('div', 'veta-budget-bar-wrap');
    const budgetRow = el('div', 'veta-budget-head');
    budgetRow.append(
      el('strong', 'veta-card-title', 'OpenRouter Daily Budget Ceiling'),
      el('span', 'veta-card-meta', `$${openRouterUsed.toFixed(2)} / $${openRouterCap.toFixed(2)} (${openRouterPct}%) · Zero silent burn`)
    );
    budgetWrap.append(budgetRow, buildProgressBar(openRouterPct, 'OpenRouter $5.00 daily spend cap', 'is-green'));
    equityCard.body.append(buildMoneyEquitySvg(), budgetWrap);
    grid.appendChild(equityCard.card);

    // Card 2: Papertrade Engine (:8768) & Screener Signals
    const posCard = buildSpineCard({
      title: 'Papertrade Engine (:8768) & Screener Signals',
      meta: 'Alpaca /v1beta1/screener candidates · Papertrade :8768 · Simulated/Paper',
      span2: true,
      bodyId: 'money-positions-list',
      extraHeadNodes: [el('span', 'v4-badge is-amber', 'Simulated/Paper')]
    });
    posCard.body.appendChild(
      buildFilterRow(
        MONEY_FILTERS.map((f) => ({ id: f, label: f })),
        activeFilter,
        (nextFilter) => {
          state.moneyFilter = nextFilter;
          renderMoneyPanel();
        },
        'Filter papertrade positions and screener signals'
      )
    );
    visiblePositions.forEach((pos) => {
      const badge = pos.priority === 'high' ? `${pos.status} · High` : pos.status;
      posCard.body.appendChild(
        buildScheduleRow(
          `${pos.symbol} · ${pos.allocation}`,
          `${pos.signal} · ${pos.venue}`,
          badge,
          'money',
          pos.id,
          Boolean(pos.done)
        )
      );
    });
    grid.appendChild(posCard.card);

    // Card 3: Alert Bridge & Automation Schedule
    const autoCard = buildSpineCard({
      title: 'Alert Bridge & Automation Schedule',
      meta: 'Local seam notification routing & market session windows',
      span2: false,
      extraHeadNodes: [buildLinkButton('Inspect Agent Fleet in Engine', 'engine', null, false)]
    });
    MONEY_AUTOMATIONS.forEach((auto) => {
      autoCard.body.appendChild(buildScheduleRow(auto.title, auto.meta, 'Bridge'));
    });
    grid.appendChild(autoCard.card);

    // Card 4: Spend & Income Guardrails
    const guardCard = buildSpineCard({
      title: 'Spend & Income Guardrails',
      meta: `${guardDone} / ${state.moneyGuardrails.length} daily cost-honesty checks`,
      span2: true,
      extraHeadNodes: [el('span', 'v4-badge is-blue', '$5.00 / Day Cap')]
    });
    guardCard.body.appendChild(buildProgressBar(Math.round((guardDone / state.moneyGuardrails.length) * 100), 'Guardrail compliance'));
    state.moneyGuardrails.forEach((item) => {
      guardCard.body.appendChild(
        buildCheckRow(item, (target) => {
          target.done = !target.done;
          renderMoneyPanel();
        }, '', null, 'money')
      );
    });
    grid.appendChild(guardCard.card);

    shell.appendChild(grid);
    panel.replaceChildren(shell);
    if (!isRenderingAll) {
      dispatchDomainsRendered('money');
    }
  }

  /* --------------------------------------------------------------------------
   * Public Controller API
   * -------------------------------------------------------------------------- */

  function addLifeTask(text, meta) {
    const cleanText = String(text || '').trim();
    if (!cleanText) return null;
    const cleanMeta = String(meta || '').trim() || 'Focus · Quick Capture';
    const task = {
      id: `life-custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      text: cleanText,
      meta: cleanMeta,
      done: false
    };
    state.lifeTasks.unshift(task);
    renderLifePanel();
    return { ...task };
  }

  function selectLifeDay(dayId) {
    const raw = String(dayId || 'Mon').trim();
    const matched = LIFE_WEEK_DAYS.find((d) => d.id.toLowerCase() === raw.toLowerCase());
    state.lifeDay = matched ? matched.id : 'Mon';
    renderLifePanel();
    return state.lifeDay;
  }

  function filterSchoolCourse(courseId) {
    const raw = String(courseId || 'all').trim();
    const matched = KNOWN_COURSES.find((c) => c.toLowerCase() === raw.toLowerCase()) || 'all';
    state.schoolCourse = matched;
    state.brightspaceCourse = matched;
    renderSchoolPanel();
    return matched;
  }

  function normalizeBrightspaceCourse(courseId) {
    const raw = String(courseId || 'all').trim().toLowerCase().replace(/\s+/g, '-');
    if (!raw || raw === 'all') return 'all';
    if (raw === 'phys' || raw === 'phys-131' || raw === 'physics') return 'PHYS-131';
    if (raw === 'chem' || raw === 'chem-107') return 'CHEM-107';
    if (raw === 'chem-105') return 'CHEM-105';
    if (raw === 'cs' || raw === 'cs-220') return 'CS-220';
    if (raw === 'math' || raw.includes('224') || raw.includes('225')) return 'MATH-224/225';
    if (raw === 'phil' || raw === 'phil-150') return 'PHIL-150';
    const direct = BRIGHTSPACE_COURSES.find((c) => c.id.toLowerCase() === raw || c.label.toLowerCase().replace(/\s+/g, '-') === raw);
    return direct ? direct.id : 'all';
  }

  function selectBrightspaceCourse(courseId) {
    const normalized = normalizeBrightspaceCourse(courseId);
    state.brightspaceCourse = normalized;
    if (KNOWN_COURSES.includes(normalized)) {
      state.schoolCourse = normalized;
    }
    const matching = normalized === 'all'
      ? BRIGHTSPACE_FEED
      : BRIGHTSPACE_FEED.filter((item) => item.course === normalized);
    if (matching.length > 0 && !matching.some((item) => item.id === state.brightspaceSelectedId)) {
      state.brightspaceSelectedId = matching[0].id;
    }
    renderSchoolPanel();
    return state.brightspaceCourse;
  }

  function sendBrightspaceToLife(itemId) {
    const bsCourse = state.brightspaceCourse || 'all';
    const pool = bsCourse === 'all'
      ? BRIGHTSPACE_FEED
      : BRIGHTSPACE_FEED.filter((item) => item.course === bsCourse);
    const target = (itemId && BRIGHTSPACE_FEED.find((item) => item.id === itemId))
      || pool.find((item) => item.id === state.brightspaceSelectedId)
      || pool.find((item) => item.urgent)
      || pool[0]
      || BRIGHTSPACE_FEED[0];
    if (!target) return null;

    const titleText = `${target.course}: ${target.title}`;
    const alreadyExists = state.lifeTasks.some((t) => t.text.toLowerCase() === titleText.toLowerCase());
    let added = null;
    if (!alreadyExists) {
      added = addLifeTask(titleText, `${target.course} · Brightspace`);
    }
    state.brightspaceLastSent = titleText;
    renderSchoolPanel();
    return {
      added: Boolean(added),
      item: { ...target },
      title: titleText
    };
  }

  function selectSchoolWindow(windowId) {
    const raw = String(windowId || 'all').trim().toLowerCase();
    const matched = SCHOOL_WINDOWS.find((w) => w.id === raw);
    state.schoolWindow = matched ? matched.id : 'all';
    renderSchoolPanel();
    return state.schoolWindow;
  }

  function selectSchoolVaultDoc(docId) {
    const raw = String(docId || '').trim().toLowerCase();
    const matched = SCHOOL_VAULT_DOCS.find((d) => d.id.toLowerCase() === raw);
    state.schoolVaultDoc = matched ? matched.id : SCHOOL_VAULT_DOCS[0].id;
    renderSchoolPanel();
    return state.schoolVaultDoc;
  }

  function normalizeFitnessZone(zoneId) {
    const raw = String(zoneId || '').trim().toLowerCase();
    if (!raw) return 'core-combat';
    const direct = FITNESS_ZONES.find((z) => z.id === raw);
    if (direct) return direct.id;
    if (raw.includes('lumbar') || raw.includes('lower-back') || raw.includes('lower back') || raw === 'back') return 'lumbar';
    if (raw.includes('shoulder') || raw.includes('delt')) return 'shoulders';
    if (raw.includes('quad') || raw.includes('leg') || raw === 'lower') return 'lower-power';
    if (raw.includes('recover') || raw.includes('cns') || raw.includes('hydrat') || raw.includes('neural')) return 'cns-recovery';
    if (raw.includes('push') || raw.includes('chest')) return 'upper-push';
    if (raw.includes('pull') || raw.includes('lat') || raw.includes('grip')) return 'upper-pull';
    if (raw.includes('core') || raw.includes('combat') || raw.includes('guard')) return 'core-combat';
    return 'core-combat';
  }

  function selectFitnessZone(zoneId) {
    state.fitnessZone = normalizeFitnessZone(zoneId);
    renderFitnessPanel();
    return state.fitnessZone;
  }

  function logFitnessProtein(grams = 40) {
    const amount = Math.max(1, Math.round(Number(grams) || 40));
    state.fitnessMacros.proteinG += amount;
    state.fitnessMacros.calories += amount * 4;
    state.fitnessMacros.lastLogged = `+${amount}g P logged`;
    renderFitnessPanel();
    return {
      ...state.fitnessMacros,
      addedGrams: amount
    };
  }

  function syncHevyRoutines(mode = 'sync') {
    const act = String(mode || 'sync').toLowerCase();
    state.hevyState.syncCount += 1;
    if (act === 'push') {
      const zoneObj = FITNESS_ZONES.find((z) => z.id === state.fitnessZone);
      const routineLabel = state.fitnessZone === 'lumbar'
        ? 'Pull B (Lumbar Deload)'
        : `${state.hevyState.nextRoutine} (${zoneObj ? zoneObj.label : 'EDITH'})`;
      state.hevyState.pushedRoutine = routineLabel;
      state.hevyState.lastSync = `Pushed ${routineLabel}`;
    } else {
      state.hevyState.lastSync = `Synced · ${14 + state.hevyState.syncCount} workouts`;
    }
    renderFitnessPanel();
    return { ...state.hevyState };
  }

  function routeToDomain(domain, subTarget) {
    const target = String(domain || 'life').trim().toLowerCase() || 'life';
    const detail = { domain: target, subTarget: subTarget ?? null };

    if (target === 'school' && subTarget) {
      const matchedCourse = KNOWN_COURSES.find((c) => c.toLowerCase() === String(subTarget).toLowerCase());
      if (matchedCourse) {
        state.schoolCourse = matchedCourse;
        renderSchoolPanel();
      }
    }

    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
      window.dispatchEvent(new CustomEvent('veta:select-domain', { detail }));
    }

    if (window.__vetaTabs && typeof window.__vetaTabs.selectVetaDomain === 'function') {
      window.__vetaTabs.selectVetaDomain(target, subTarget);
    }

    return detail;
  }

  function cloneList(arr) {
    return (arr || []).map((item) => ({ ...item }));
  }

  function exportSnapshot() {
    return {
      lifeDay: state.lifeDay,
      lifeHeatmapIdx: state.lifeHeatmapIdx,
      schoolCourse: state.schoolCourse,
      brightspaceCourse: state.brightspaceCourse,
      brightspaceSelectedId: state.brightspaceSelectedId,
      brightspaceLastSent: state.brightspaceLastSent,
      schoolWindow: state.schoolWindow,
      schoolVaultDoc: state.schoolVaultDoc,
      fitnessDay: state.fitnessDay,
      fitnessZone: state.fitnessZone,
      moneyFilter: state.moneyFilter,
      fitnessMacros: { ...state.fitnessMacros },
      hevyState: { ...state.hevyState },
      lifeTasks: cloneList(state.lifeTasks),
      routineAnchors: cloneList(state.routineAnchors),
      schoolDueItems: cloneList(state.schoolDueItems),
      fitnessExercises: cloneList(state.fitnessExercises),
      primalChecklist: cloneList(state.primalChecklist),
      moneyPositions: cloneList(state.moneyPositions),
      moneyGuardrails: cloneList(state.moneyGuardrails)
    };
  }

  function importSnapshot(snap) {
    if (!snap || typeof snap !== 'object') return false;
    if (typeof snap.lifeDay === 'string') state.lifeDay = snap.lifeDay;
    if (typeof snap.lifeHeatmapIdx === 'number') state.lifeHeatmapIdx = snap.lifeHeatmapIdx;
    if (typeof snap.schoolCourse === 'string') state.schoolCourse = snap.schoolCourse;
    if (typeof snap.brightspaceCourse === 'string') state.brightspaceCourse = snap.brightspaceCourse;
    if (typeof snap.brightspaceSelectedId === 'string') state.brightspaceSelectedId = snap.brightspaceSelectedId;
    if (typeof snap.brightspaceLastSent === 'string') state.brightspaceLastSent = snap.brightspaceLastSent;
    if (typeof snap.schoolWindow === 'string') state.schoolWindow = snap.schoolWindow;
    if (typeof snap.schoolVaultDoc === 'string') state.schoolVaultDoc = snap.schoolVaultDoc;
    if (typeof snap.fitnessDay === 'string') state.fitnessDay = snap.fitnessDay;
    if (typeof snap.fitnessZone === 'string') state.fitnessZone = snap.fitnessZone;
    if (typeof snap.moneyFilter === 'string') state.moneyFilter = snap.moneyFilter;
    if (snap.fitnessMacros && typeof snap.fitnessMacros === 'object') {
      state.fitnessMacros = { ...state.fitnessMacros, ...snap.fitnessMacros };
    }
    if (snap.hevyState && typeof snap.hevyState === 'object') {
      state.hevyState = { ...state.hevyState, ...snap.hevyState };
    }
    if (Array.isArray(snap.lifeTasks)) state.lifeTasks = cloneList(snap.lifeTasks);
    if (Array.isArray(snap.routineAnchors)) state.routineAnchors = cloneList(snap.routineAnchors);
    if (Array.isArray(snap.schoolDueItems)) state.schoolDueItems = cloneList(snap.schoolDueItems);
    if (Array.isArray(snap.fitnessExercises)) state.fitnessExercises = cloneList(snap.fitnessExercises);
    if (Array.isArray(snap.primalChecklist)) state.primalChecklist = cloneList(snap.primalChecklist);
    if (Array.isArray(snap.moneyPositions)) state.moneyPositions = cloneList(snap.moneyPositions);
    if (Array.isArray(snap.moneyGuardrails)) state.moneyGuardrails = cloneList(snap.moneyGuardrails);
    renderAll();
    return true;
  }

  function getSelectableIds(domain) {
    const d = String(domain || '').trim().toLowerCase();
    if (d === 'life') {
      return [
        ...state.lifeTasks.map((t) => t.id),
        ...state.routineAnchors.map((r) => r.id)
      ];
    }
    if (d === 'school') {
      const visible = state.schoolCourse === 'all'
        ? state.schoolDueItems
        : state.schoolDueItems.filter((item) => item.course === state.schoolCourse);
      return visible.map((s) => s.id);
    }
    if (d === 'fitness') {
      const visible = state.fitnessDay === 'All Blocks'
        ? state.fitnessExercises
        : state.fitnessExercises.filter((ex) => ex.day === state.fitnessDay);
      const activeZone = FITNESS_ZONES.find((z) => z.id === state.fitnessZone) || FITNESS_ZONES[2];
      const ordered = [...visible].sort((a, b) => {
        const aMatch = a.zone === activeZone.id ? 0 : 1;
        const bMatch = b.zone === activeZone.id ? 0 : 1;
        return aMatch - bMatch;
      });
      return [
        ...ordered.map((e) => e.id),
        ...state.primalChecklist.map((p) => p.id)
      ];
    }
    if (d === 'money') {
      const visiblePos = state.moneyFilter === 'All'
        ? state.moneyPositions
        : state.moneyPositions.filter((pos) => pos.status === state.moneyFilter);
      return [
        ...visiblePos.map((p) => p.id),
        ...state.moneyGuardrails.map((g) => g.id)
      ];
    }
    return [];
  }

  function getDomainCollections() {
    return [
      { domain: 'life', label: 'Life', list: state.lifeTasks },
      { domain: 'life', label: 'Routine', list: state.routineAnchors },
      { domain: 'school', label: 'School', list: state.schoolDueItems },
      { domain: 'fitness', label: 'Fitness', list: state.fitnessExercises },
      { domain: 'fitness', label: 'Primal', list: state.primalChecklist },
      { domain: 'money', label: 'Money', list: state.moneyGuardrails },
      { domain: 'money', label: 'Papertrade', list: state.moneyPositions }
    ];
  }

  function isHighPriority(item) {
    return item.priority === 'high' || /\bhigh\b/i.test(String(item.meta || ''));
  }

  function sortOpenAndPriority(list) {
    const before = list.map((x) => x.id).join(',');
    list.sort((a, b) => {
      if (Boolean(a.done) !== Boolean(b.done)) return a.done ? 1 : -1;
      const aHigh = isHighPriority(a) ? 0 : 1;
      const bHigh = isHighPriority(b) ? 0 : 1;
      return aHigh - bHigh;
    });
    const after = list.map((x) => x.id).join(',');
    return before !== after ? 1 : 0;
  }

  function promoteItemToLife(item, sourceLabel) {
    const text = item.text || (item.symbol ? `${item.symbol} · ${item.allocation}` : '');
    if (!text) return false;
    const norm = text.trim().toLowerCase();
    const existing = state.lifeTasks.find((t) => t.text.trim().toLowerCase() === norm || t.promotedFrom === item.id);
    if (existing) {
      existing.priority = 'high';
      if (!/\bhigh\b/i.test(existing.meta)) {
        existing.meta = existing.meta ? `${existing.meta} · High` : 'High';
      }
      return true;
    }
    state.lifeTasks.unshift({
      id: `life-promo-${item.id}`,
      text,
      meta: `${sourceLabel} · High`,
      done: Boolean(item.done),
      priority: 'high',
      promotedFrom: item.id
    });
    return true;
  }

  function applyBulkAction(action, items) {
    const act = String(action || '').trim().toLowerCase();
    const rawItems = Array.isArray(items) ? items : [];
    const pairSet = new Set();
    const idSet = new Set();
    const scopedDomains = new Set();

    rawItems.forEach((entry) => {
      if (typeof entry === 'string') {
        idSet.add(entry);
      } else if (entry && entry.id) {
        idSet.add(String(entry.id));
        if (entry.domain) {
          pairSet.add(`${entry.domain}::${entry.id}`);
          scopedDomains.add(entry.domain);
        }
      }
    });

    const matches = (domain, id) => {
      if (pairSet.size > 0) {
        return pairSet.has(`${domain}::${id}`) || (scopedDomains.size === 0 && idSet.has(id));
      }
      return idSet.has(id);
    };

    let changedCount = 0;

    if (act === 'complete') {
      getDomainCollections().forEach(({ domain, list }) => {
        list.forEach((item) => {
          if (matches(domain, item.id) && !item.done) {
            item.done = true;
            changedCount += 1;
          }
        });
      });
      renderAll();
      return {
        changedCount,
        summary: changedCount > 0 ? `Completed ${changedCount} ${changedCount === 1 ? 'item' : 'items'}` : 'Selected items already completed'
      };
    }

    if (act === 'reopen') {
      getDomainCollections().forEach(({ domain, list }) => {
        list.forEach((item) => {
          if (matches(domain, item.id) && item.done) {
            item.done = false;
            changedCount += 1;
          }
        });
      });
      renderAll();
      return {
        changedCount,
        summary: changedCount > 0 ? `Reopened ${changedCount} ${changedCount === 1 ? 'item' : 'items'}` : 'No completed items reopened'
      };
    }

    if (act === 'priority-high') {
      getDomainCollections().forEach(({ domain, list }) => {
        list.forEach((item) => {
          if (matches(domain, item.id)) {
            const wasHigh = isHighPriority(item);
            item.priority = 'high';
            if (item.meta && !/\bhigh\b/i.test(item.meta)) {
              item.meta = `${item.meta} · High`;
            } else if (!item.meta && !item.symbol) {
              item.meta = 'High';
            }
            if (!wasHigh) changedCount += 1;
          }
        });
      });
      renderAll();
      return {
        changedCount,
        summary: `Marked ${changedCount || rawItems.length} ${(changedCount || rawItems.length) === 1 ? 'item' : 'items'} Priority: High`
      };
    }

    if (act === 'promote-life') {
      const toPromote = [];
      getDomainCollections().forEach(({ domain, label, list }) => {
        list.forEach((item) => {
          if (matches(domain, item.id)) {
            toPromote.push({ domain, label, item });
          }
        });
      });
      for (let i = toPromote.length - 1; i >= 0; i -= 1) {
        const { domain, label, item } = toPromote[i];
        if (domain === 'life' && state.lifeTasks.some((t) => t.id === item.id)) {
          item.priority = 'high';
          if (!/\bhigh\b/i.test(item.meta)) item.meta = `${item.meta} · High`;
          changedCount += 1;
        } else if (promoteItemToLife(item, label)) {
          changedCount += 1;
        }
      }
      renderAll();
      return {
        changedCount,
        summary: `Promoted ${changedCount} ${changedCount === 1 ? 'item' : 'items'} to Life Spine`
      };
    }

    if (act === 'sort-open') {
      const targets = scopedDomains.size > 0
        ? getDomainCollections().filter((c) => scopedDomains.has(c.domain))
        : getDomainCollections();
      targets.forEach(({ list }) => {
        changedCount += sortOpenAndPriority(list);
      });
      renderAll();
      return {
        changedCount,
        summary: 'Sorted open & high-priority items first'
      };
    }

    return { changedCount: 0, summary: `Unknown bulk action: ${act}` };
  }

  function runPillarMacro(macroId) {
    let changedCount = 0;

    if (macroId === 'triage-all') {
      const topSchool = state.schoolDueItems
        .filter((s) => !s.done && (s.course === 'CHEM-107' || s.course === 'PHYS-131'))
        .slice(0, 3);
      for (let i = topSchool.length - 1; i >= 0; i -= 1) {
        if (promoteItemToLife(topSchool[i], topSchool[i].course)) changedCount += 1;
      }
      changedCount += sortOpenAndPriority(state.lifeTasks);
      if (state.fitnessZone !== 'core-combat') {
        state.fitnessZone = 'core-combat';
        changedCount += 1;
      }
      state.moneyGuardrails.forEach((g) => {
        if (!g.done && /\$5\/day|ledger|openrouter/i.test(`${g.text} ${g.meta}`)) {
          g.done = true;
          changedCount += 1;
        }
      });
      renderAll();
      return {
        changedCount,
        summary: `Triage All: promoted ${topSchool.length} deadlines, sorted Life, locked Core & Guard (95%), verified $5/day cap`
      };
    }

    if (macroId === 'organize-school') {
      const topSchool = state.schoolDueItems
        .filter((s) => !s.done && (s.course === 'CHEM-107' || s.course === 'PHYS-131'))
        .slice(0, 3);
      for (let i = topSchool.length - 1; i >= 0; i -= 1) {
        if (promoteItemToLife(topSchool[i], topSchool[i].course)) changedCount += 1;
      }
      state.schoolCourse = 'all';
      state.schoolWindow = 'all';
      changedCount += sortOpenAndPriority(state.schoolDueItems);
      renderAll();
      return {
        changedCount,
        summary: `Mass Organize School: promoted ${topSchool.length} deadlines to Life & sorted All Courses`
      };
    }

    if (macroId === 'organize-life') {
      const seen = new Set();
      const deduped = [];
      state.lifeTasks.forEach((task) => {
        const key = String(task.text || '').trim().toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          deduped.push(task);
        } else {
          changedCount += 1;
        }
      });
      state.lifeTasks = deduped;
      changedCount += sortOpenAndPriority(state.lifeTasks);
      state.routineAnchors.forEach((anchor) => {
        if (!anchor.done && /morning|primal|sync/i.test(`${anchor.text} ${anchor.meta}`)) {
          anchor.done = true;
          changedCount += 1;
        }
      });
      renderAll();
      return {
        changedCount,
        summary: `Mass Organize Life: sorted open/high priorities, deduplicated & locked morning anchors`
      };
    }

    if (macroId === 'organize-fitness') {
      if (state.fitnessZone !== 'core-combat') {
        state.fitnessZone = 'core-combat';
        changedCount += 1;
      }
      state.fitnessDay = 'All Blocks';
      const rank = (ex) => {
        if (ex.done) return 3;
        if (ex.zone === 'core-combat' || /muay thai/i.test(`${ex.day} ${ex.text}`)) return 0;
        if (ex.zone === 'upper-push') return 1;
        return 2;
      };
      state.fitnessExercises.sort((a, b) => rank(a) - rank(b));
      changedCount += 1;
      renderAll();
      return {
        changedCount,
        summary: 'Combat Readiness: locked Core & Guard (95%) and prioritized Muay Thai & Upper Push'
      };
    }

    if (macroId === 'organize-money') {
      if (state.moneyFilter !== 'Long Bias') {
        state.moneyFilter = 'Long Bias';
        changedCount += 1;
      }
      state.moneyGuardrails.forEach((g) => {
        if (!g.done && /\$5\/day|ledger|openrouter|cash/i.test(`${g.text} ${g.meta}`)) {
          g.done = true;
          changedCount += 1;
        }
      });
      renderAll();
      return {
        changedCount,
        summary: 'Verify Money: filtered Long Bias signals & verified $5/day + ledger guardrails'
      };
    }

    return { changedCount: 0, summary: `Unknown macro: ${macroId}` };
  }

  function getState() {
    const activeZoneObj = FITNESS_ZONES.find((z) => z.id === state.fitnessZone) || FITNESS_ZONES[0];
    return {
      lifeDay: state.lifeDay,
      lifeHeatmapIdx: state.lifeHeatmapIdx,
      schoolCourse: state.schoolCourse,
      brightspaceCourse: state.brightspaceCourse,
      brightspaceSelectedId: state.brightspaceSelectedId,
      brightspaceLastSent: state.brightspaceLastSent,
      schoolWindow: state.schoolWindow,
      schoolVaultDoc: state.schoolVaultDoc,
      fitnessDay: state.fitnessDay,
      fitnessZone: state.fitnessZone,
      fitnessZoneMeta: activeZoneObj ? { ...activeZoneObj } : null,
      fitnessMacros: { ...state.fitnessMacros },
      hevyState: { ...state.hevyState },
      fitdaysMetrics: { ...state.fitdaysMetrics },
      moneyFilter: state.moneyFilter,
      lifeTasks: state.lifeTasks.map((t) => ({ ...t })),
      routineAnchors: state.routineAnchors.map((r) => ({ ...r })),
      schoolDueItems: state.schoolDueItems.map((s) => ({ ...s })),
      fitnessExercises: state.fitnessExercises.map((f) => ({ ...f })),
      primalChecklist: state.primalChecklist.map((p) => ({ ...p })),
      moneyPositions: state.moneyPositions.map((p) => ({ ...p })),
      moneyGuardrails: state.moneyGuardrails.map((m) => ({ ...m }))
    };
  }

  function renderAll() {
    isRenderingAll = true;
    try {
      renderLifePanel();
      renderSchoolPanel();
      renderFitnessPanel();
      renderMoneyPanel();
    } finally {
      isRenderingAll = false;
    }
    dispatchDomainsRendered('all');
  }

  window.__vetaDomains = {
    renderAll,
    addLifeTask,
    filterSchoolCourse,
    selectBrightspaceCourse,
    sendBrightspaceToLife,
    routeToDomain,
    getState,
    selectFitnessZone,
    logFitnessProtein,
    syncHevyRoutines,
    selectSchoolWindow,
    selectSchoolVaultDoc,
    selectLifeDay,
    exportSnapshot,
    importSnapshot,
    getSelectableIds,
    applyBulkAction,
    runPillarMacro
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderAll);
  } else {
    renderAll();
  }
})();
