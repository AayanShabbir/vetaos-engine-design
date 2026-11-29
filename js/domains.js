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

  // Demo fitness fixture, not live health data.
  const DEMO_ACTIVITY = [{label:'Move',value:420,goal:600,unit:'kcal'}, {label:'Exercise',value:24,goal:30,unit:'min'}, {label:'Stand',value:9,goal:12,unit:'h'}];
  // Demo today stats. Not live Health data.
  const DEMO_FITNESS_TODAY = { steps: 8420, distanceKm: 6.4, flights: 12, restingHr: 54 };
  // Demo weekly move, kcal. Not a live Activity log. Goal matches DEMO_ACTIVITY Move.
  const DEMO_FITNESS_WEEK = [
    { label: 'Mon', kcal: 380 },
    { label: 'Tue', kcal: 510 },
    { label: 'Wed', kcal: 640 },
    { label: 'Thu', kcal: 470 },
    { label: 'Fri', kcal: 420 },
    { label: 'Sat', kcal: 260 },
    { label: 'Sun', kcal: 180 }
  ];
  const DEMO_FITNESS_MOVE_GOAL = 600;
  const DEMO_FITNESS_WORKOUTS = [
    { id: 'run', title: 'Night Run', minutes: 32, kcal: 420, image: 'assets/generated/workout-run.webp' },
    { id: 'strength', title: 'Strength', minutes: 45, kcal: 380, image: 'assets/generated/workout-strength.webp' },
    { id: 'yoga', title: 'Evening Yoga', minutes: 20, kcal: 140, image: 'assets/generated/workout-yoga.webp' }
  ];
  // Demo workout history. Not a live training log.
  const DEMO_FITNESS_HISTORY = [
    { title: 'Muay Thai clinch rounds', meta: 'Yesterday · 45 min · 520 kcal' },
    { title: 'Hevy Pull B', meta: 'Tue · 48 min · 410 kcal' },
    { title: 'Fitdays weigh-in', meta: 'Tue · 140.2 lb' },
    { title: 'MyFitnessPal log', meta: 'Today · 182g protein' },
    { title: 'Night Run', meta: 'Mon · 32 min · 420 kcal' },
    { title: 'Upper Push', meta: 'Sat · 40 min · 360 kcal' }
  ];
  const LIFE_WEEK_DAYS = [
    {
      id: 'Mon',
      label: 'Mon',
      school: 4.5,
      code: 2.5,
      fitness: 1.5,
      money: 0.8,
      focus: 'CHEM-107 lecture + lab · Upper Push · Muay Thai rounds'
    },
    {
      id: 'Tue',
      label: 'Tue',
      school: 3.8,
      code: 3.2,
      fitness: 1.2,
      money: 1.0,
      focus: 'PHYS-131 ACT + lecture · VetaOS design work · Papertrade scan'
    },
    {
      id: 'Wed',
      label: 'Wed',
      school: 4.2,
      code: 2.8,
      fitness: 1.6,
      money: 0.7,
      focus: 'CHEM · MATH · PHYS DIS · Upper Pull & clinch'
    },
    {
      id: 'Thu',
      label: 'Thu',
      school: 4.6,
      code: 2.4,
      fitness: 1.4,
      money: 0.9,
      focus: 'PHYS-131 · PHIL-150 · CHEM evening · Wrestling shots'
    },
    {
      id: 'Fri',
      label: 'Fri',
      school: 4.0,
      code: 3.1,
      fitness: 1.8,
      money: 1.1,
      focus: 'CHEM · MATH · PHYS · Lower Power · 45m conditioning'
    },
    {
      id: 'Sat',
      label: 'Sat',
      school: 2.2,
      code: 4.2,
      fitness: 2.0,
      money: 0.6,
      focus: 'FRESH WAX build · Savant KG sync · Combat sparring'
    },
    {
      id: 'Sun',
      label: 'Sun',
      school: 3.4,
      code: 3.5,
      fitness: 1.0,
      money: 0.8,
      focus: 'Exam sheet review · CNS recovery · Weekly ledger'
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
        'MATH-224/225: MWF 9:45–11:15a (LH 011) · Differential to integral calculus sequence.',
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
    { label: 'T10', equity: 147350.86 }
  ];

  const MONEY_POSITIONS = [
    {
      id: 'pos-nvda',
      symbol: 'NVDA',
      status: 'Long Bias',
      venue: 'Paper account',
      allocation: '',
      signal: 'Momentum screener · Momentum leader'
    },
    {
      id: 'pos-qqq',
      symbol: 'QQQ',
      status: 'Long Bias',
      venue: 'Paper account',
      allocation: '',
      signal: 'Papertrade core index posture'
    },
    {
      id: 'pos-msft',
      symbol: 'MSFT',
      status: 'Long Bias',
      venue: 'Paper account',
      allocation: '',
      signal: 'Cloud & AI infra trend · 10 active trades'
    },
    {
      id: 'pos-amd',
      symbol: 'AMD',
      status: 'Watchlist',
      venue: 'Paper account',
      allocation: 'Watch · Screener candidate',
      signal: 'Momentum screener · Relative volume scan'
    },
    {
      id: 'pos-smh',
      symbol: 'SMH',
      status: 'Watchlist',
      venue: 'Paper account',
      allocation: 'Watch · Sector breadth',
      signal: 'Semiconductor ETF confirmation trigger'
    }
  ];

  const MONEY_AUTOMATIONS = [
    { title: 'seam -> ntfy alert bridge', meta: 'Active · Instant papertrade & threshold push' },
    { title: 'School-day market cron', meta: '9:30a–4:00p EDT · Mon–Fri schedule window' },
    { title: 'money_writer -> seam POST', meta: 'Pipeline status · Local ledger dispatch' },
    { title: 'Momentum screener', meta: '10 active paper trades · $79,319.64 cash reserve' }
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
    fitnessWeightRange: '1M',
    moneyFilter: 'All',
    moneySymbol: 'NVDA',
    moneyRange: '1D',
    moneyQuery: '',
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
      { id: 'life-4', text: 'Paper account open positions & screener review', meta: 'Money · Market', done: false },
      { id: 'life-5', text: 'FRESH WAX Roblox playtest build check', meta: 'Projects · Dev', done: false }
    ],
    routineAnchors: [
      { id: 'routine-1', text: 'Evening workspace reset and plan tomorrow', meta: 'Routine · Daily', done: false },
      { id: 'routine-2', text: 'Mac + Windows rig sync', meta: 'Fleet · Local continuity', done: true },
      { id: 'routine-3', text: 'Morning primal protein + 3.5L electrolytes', meta: 'Primal · 140 lbs · 10% BF', done: true },
      { id: 'routine-4', text: '$5/day OpenRouter spend check', meta: 'Guardrail · Zero silent burn', done: false }
    ],
    schoolDueItems: [
      { id: 'sch-1', course: 'CHEM-107', text: 'CQ9 Reactions & Stoichiometry check', meta: 'CHEM-107 · Stoichiometry', done: false, dueOffset: -3 },
      { id: 'sch-2', course: 'CHEM-107', text: 'Partial Lab Report 1 & 2 — Methods / Intro', meta: 'CHEM-107 · Lab Writeup', done: false, dueOffset: -1 },
      { id: 'sch-3', course: 'CHEM-107', text: 'Lab-03 Quiz & Periodic Table Video Quiz', meta: 'CHEM-107 · Brightspace D2L', done: false, dueOffset: 1 },
      { id: 'sch-4', course: 'PHYS-131', text: 'Exam 1 Study Sheet · Kinematics & Vectors', meta: 'PHYS-131 · Exam Prep', done: false, dueOffset: 0 },
      { id: 'sch-5', course: 'PHYS-131', text: 'HW07–08 Energy (WebAssign)', meta: 'PHYS-131 · WebAssign', done: false, dueOffset: 2 },
      { id: 'sch-6', course: 'MATH-224/225', text: 'Integral calculus prep', meta: 'MATH-224/225 · Sequence', done: false, dueOffset: 14 },
      { id: 'sch-7', course: 'PHIL-150', text: 'Technology, Ethics & Policy reading brief', meta: 'PHIL-150 · Seminar', done: false }
    ],
    schoolQuery: '',
    schoolBoardExtras: makeSchoolExtras(),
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
      { id: 'mon-4', text: 'Paper account EOD cash & exposure check', meta: 'Cash Floor · $79,319.64', done: false }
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
      'aria-label': 'Papertrade equity mini trend toward $147,350.86'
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
      'aria-label': 'Papertrade equity curve reaching $147,350.86 against $79,319.64 cash reserve'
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
    const shell = el('div', 'veta-pillar-shell life-shell');
    const clock = el('div', 'life-clock');
    const time = el('div', 'life-clock-time');
    const date = el('div', 'life-clock-date');
    function updateClock() {
      if (!time.isConnected) return;
      const now = new Date();
      time.textContent = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      date.textContent = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    }
    clock.append(time, date);
    // Hero glance: three live counts beside the clock, drawn from the same data as the cards below.
    const hero = el('div', 'life-hero');
    const glance = el('div', 'life-glance');
    const focusWeek = LIFE_WEEK_DAYS.reduce((sum, d) => sum + d.school + d.code, 0);
    const openSchool = state.schoolDueItems.filter((item) => !item.done).length;
    const agentsUp = (window.VetaV3Shell?.getHarnesses() || []).filter((h) => h.holoStatus === 'working' || h.holoStatus === 'running').length;
    [[focusWeek.toFixed(1) + ' h', 'Focus this week'], [String(openSchool), 'School items open'], [String(agentsUp), 'Agents running']].forEach(([value, label]) => {
      const stat = el('div', 'life-glance-stat');
      stat.append(el('div', 'life-glance-value', value), el('div', 'life-glance-label', label));
      glance.appendChild(stat);
    });
    hero.append(clock, glance); shell.appendChild(hero);
    const sectionHeader = el('header', 'life-section-header');
    const sectionTitle = el('h1', 'life-section-title');
    const sectionDate = el('div', 'life-section-date');
    const today = new Date(); const start = new Date(today); start.setDate(today.getDate() - (today.getDay() + 6) % 7);
    const end = new Date(start); end.setDate(start.getDate() + 6);
    sectionDate.textContent = start.toLocaleDateString([], {month:'short', day:'numeric'}) + ' – ' + end.toLocaleDateString([], {month:'short', day:'numeric', year:'numeric'});
    sectionHeader.append(sectionTitle, sectionDate); shell.appendChild(sectionHeader);
    const grid = el('div', 'life-grid');
    function widget(title, name) {
      const node = el('section', 'life-widget life-' + name);
      node.appendChild(el('h2', 'life-widget-title', title));
      grid.appendChild(node); return node;
    }
    const todayKey = new Date().toLocaleDateString('en-US', {weekday:'short'});
    const todaySchedule = SCHOOL_TIMETABLE.find(d => d.day === todayKey);
    // On days without classes, show the next school day rather than pretending it is today.
    const day = todaySchedule || SCHOOL_TIMETABLE[0];
    const dayNames = {Mon:'Monday',Tue:'Tuesday',Wed:'Wednesday',Thu:'Thursday',Fri:'Friday'};
    const next = day.blocks[0];
    const cls = widget('Next class', 'class');
    cls.append(el('div', 'life-course', next.course), el('div', 'life-class-kind', next.kind), el('div', 'life-muted', next.time + ' · ' + next.room), el('div', 'life-widget-foot', todaySchedule ? 'Today' : (dayNames[day.day] || day.day)));
    const nextClasses = el('div', 'life-wide-detail');
    day.blocks.slice(1, 3).forEach(block => nextClasses.appendChild(el('div', 'life-detail-row', block.time + ' · ' + block.course + ' · ' + block.room)));
    cls.appendChild(nextClasses);
    const due = widget('Due soon', 'due');
    state.schoolDueItems.filter(item => !item.done).slice(0,4).forEach(item => {
      const row = el('div', 'life-due-row');
      row.append(el('span', 'life-course-tag', item.course), el('span', 'life-row-text', item.text));
      if (item.dueDate) row.appendChild(el('span', 'life-muted life-due-date', item.dueDate));
      due.appendChild(row);
    });
    const activity = widget('Activity', 'activity');
    const rings = el('div', 'life-rings'); activity.appendChild(rings);
    if (window.VetaCharts) window.VetaCharts.mountRings(rings, {rings: DEMO_ACTIVITY});
    const moveWeek = el('div', 'life-move-week');
    moveWeek.appendChild(el('span', 'life-muted', '7-day Move'));
    const bars = el('div', 'life-move-bars');
    DEMO_FITNESS_WEEK.forEach(day => { const col = el('div', 'life-move-day'); const bar = el('span', 'life-move-bar'); bar.style.height = Math.max(4, Math.round(day.kcal / 640 * 32)) + 'px'; bar.title = day.label + ': ' + day.kcal + ' kcal'; col.append(bar, el('small', '', day.label)); bars.appendChild(col); });
    moveWeek.appendChild(bars); activity.appendChild(moveWeek);
    const stocks = widget('Stocks · Paper account', 'stocks');
    Object.entries(DEMO_MONEY_PAPER.holdings).forEach(([symbol, holding]) => {
      const quote = moneyQuote(symbol);
      const series = demoMoneySeries(quote, '1D');
      const change = (series.values[series.values.length - 1] / series.prevClose - 1) * 100;
      const row = el('div', 'life-stock-row');
      row.append(el('strong', '', symbol), el('span', 'life-muted life-row-text', holding.shares + ' sh · ' + moneyUsd(holding.shares * series.values[series.values.length - 1])), moneySparkline(series.values, change >= 0), el('span', 'life-stock-change ' + (change >= 0 ? 'is-up' : 'is-down'), moneyPct(change)));
      stocks.appendChild(row);
    });
    const paper = Object.entries(DEMO_MONEY_PAPER.holdings).reduce((sum, [symbol, holding]) => { const q = moneyQuote(symbol); sum.value += holding.shares * q.price; sum.day += holding.shares * q.change; return sum; }, {value:0, day:0});
    stocks.appendChild(el('div', 'life-detail-row', 'Total ' + moneyUsd(paper.value) + ' · Day ' + (paper.day >= 0 ? '+' : '−') + moneyUsd(Math.abs(paper.day))));
    const athena = widget('Athena', 'athena');
    athena.append(el('div', 'life-athena-title', 'Your day at a glance'), el('p', 'life-muted', state.schoolDueItems.filter(item => !item.done).length + ' school items are open. Review your priorities and plan a focus block.' ));
    const priorities = el('div', 'life-priorities');
    state.lifeTasks.filter(item => !item.done).slice(0, 3).forEach(item => priorities.appendChild(el('div', 'life-detail-row', item.text)));
    athena.appendChild(priorities);
    const ask = el('button', 'life-ask', 'Ask Athena'); ask.type = 'button'; ask.addEventListener('click', () => { const b = document.querySelector('[aria-label*="Athena"]'); if (b) b.click(); }); athena.appendChild(ask);
    const agents = widget('Running agents', 'agents');
    const agentGrid = el('div', 'life-agent-grid');
    (window.VetaOrbs ? window.VetaOrbs.harnesses : []).forEach(harness => { const fixture = window.VetaV3Shell && window.VetaV3Shell.getHarnesses().find(item => item.id === harness.id); const status = fixture ? fixture.holoStatus : 'idle'; const orbState = status; const label = status === 'working' ? 'Running' : status === 'attention' ? 'Error' : status === 'offline' ? 'Offline' : 'Idle'; const cell = el('div', 'life-agent'); cell.append(window.VetaOrbs.createOrb(harness, orbState, 32), el('span', 'life-agent-name', harness.name), el('span', 'life-agent-status', label)); agentGrid.appendChild(cell); }); agents.appendChild(agentGrid);
    const calendar = widget('Today calendar', 'calendar');
    if (!todaySchedule) calendar.appendChild(el('div', 'life-muted', 'No classes today. Next: ' + (dayNames[day.day] || day.day)));
    day.blocks.slice(0, todaySchedule ? 3 : 2).forEach(block => { const row = el('div', 'life-calendar-row'); row.append(el('span', 'life-muted', block.time), el('span', '', block.course + ' · ' + block.kind), el('span', 'life-muted', block.room)); calendar.appendChild(row); });
    const recent = widget('Recent activity', 'recent');
    DEMO_FITNESS_HISTORY.slice(0, 4).forEach(item => {
      const row = el('div', 'life-recent-row');
      row.append(el('span', 'life-row-text', item.title), el('span', 'life-muted', item.meta));
      recent.appendChild(row);
    });
    grid.dataset.lifePane = 'today'; shell.appendChild(grid);
    const week = el('section', 'life-week'); week.dataset.lifePane = 'week';
    const agenda = el('div', 'life-agenda');
    LIFE_WEEK_DAYS.forEach(d => { const col = el('article', 'life-widget life-day'); col.appendChild(el('h2', 'life-widget-title', d.label)); const schedule = SCHOOL_TIMETABLE.find(day => day.day === d.label); if (schedule) schedule.blocks.forEach(block => { const row = el('div', 'life-day-event'); const [startT, endT = ''] = block.time.split('–'); const start = /[ap]$/.test(startT) ? startT : startT + (endT.slice(-1) || ''); row.append(el('span', 'life-muted', start), el('span', 'life-row-text', block.kind === 'Lecture' ? block.course : block.course + ' · ' + block.kind)); col.appendChild(row); }); d.focus.split(' · ').forEach(text => col.appendChild(el('div', 'life-day-event life-row-text', text))); agenda.appendChild(col); });
    const chartCard = el('section', 'life-widget life-week-chart'); chartCard.appendChild(el('h2', 'life-widget-title', 'Focus hours'));
    const bar = el('div', 'life-focus-chart'); chartCard.appendChild(bar); week.append(agenda, chartCard); shell.appendChild(week);
    const goals = el('section', 'life-goals'); goals.dataset.lifePane = 'goals';
    const goalData = [
      {label:'School priorities',value:state.schoolDueItems.filter(i => i.done).length,target:state.schoolDueItems.length,unit:'items'},
      {label:'Life priorities',value:state.lifeTasks.filter(i => i.done).length,target:state.lifeTasks.length,unit:'items'},
      {label:'Routine anchors',value:state.routineAnchors.filter(i => i.done).length,target:state.routineAnchors.length,unit:'items'},
      {label:'Nutrition checklist',value:state.primalChecklist.filter(i => i.done).length,target:state.primalChecklist.length,unit:'items'}
    ];
    const goalCharts = [];
    goalData.forEach((g, index) => {
      const card = el('article', 'life-widget life-goal'); card.appendChild(el('h2', 'life-widget-title', g.label));
      const items = [state.schoolDueItems, state.lifeTasks, state.routineAnchors, state.primalChecklist][index];
      if (!items.length) { card.append(el('div', 'life-muted', 'No priorities yet.'), el('div', 'life-muted', 'Add an item in its station.')); }
      else { const host = el('div', 'life-goal-chart'); card.appendChild(host); goalCharts.push([host,g]); const list = el('div', items.length > 4 ? 'life-goal-list is-two-col' : 'life-goal-list'); items.forEach(item => { const row = el('div', 'life-goal-item'); row.append(el('span', item.done ? 'life-goal-check is-done' : 'life-goal-check', item.done ? '✓' : '○'), el('span', 'life-row-text', item.text)); list.appendChild(row); }); card.appendChild(list); }
      goals.appendChild(card);
    });
    const summary = el('section', 'life-widget life-goal-summary');
    summary.appendChild(el('h2', 'life-widget-title', 'Progress summary'));
    const summaryItems = el('div', 'life-summary-items');
    goalData.forEach(g => {
      const item = el('div', 'life-summary-item');
      item.append(el('strong', '', g.value + ' / ' + g.target), el('span', 'life-muted', g.label));
      summaryItems.appendChild(item);
    });
    summary.appendChild(summaryItems); goals.appendChild(summary);
    shell.appendChild(goals); panel.replaceChildren(shell); updateClock();
    if (window.VetaCharts) window.VetaCharts.mountBar(bar, {label:'Focus hours',unit:'h',lifeFocus:true,labels:LIFE_WEEK_DAYS.map(d => d.label),values:LIFE_WEEK_DAYS.map(d => d.school + d.code)});
    if (window.VetaCharts) goalCharts.forEach(([host,g]) => window.VetaCharts.mountBullet(host,g));
    if (window.lifeClockTimer) clearInterval(window.lifeClockTimer);
    if (window.setInterval) window.lifeClockTimer = window.setInterval(updateClock, 1000);
    if (!isRenderingAll) dispatchDomainsRendered('life');
  }

  /* School is an Apple Reminders board. Extra rows live outside schoolDueItems so Life's "7 school items are open" sentence stays stable. */
  function makeSchoolExtras() {
    const assignments = {
      'CHEM-107': ['Atomic structure problem set', 'Stoichiometry corrections', 'Limiting reagent worksheet', 'Solution concentration practice', 'Thermochemistry lab notes', 'Calorimetry analysis', 'Gas laws practice', 'Molecular geometry models', 'Bond polarity worksheet', 'Equilibrium calculations', 'Acid-base titration prep', 'Titration lab report', 'Solubility rules review', 'Electrochemistry worksheet', 'Reaction rates discussion', 'Final lab notebook'],
      'PHYS-131': ['Motion graphs practice', 'Vector components worksheet', 'Projectile motion lab', 'Newton’s laws problems', 'Friction experiment analysis', 'Work and energy worksheet', 'Conservation of energy lab', 'Momentum practice', 'Collision lab report', 'Rotational motion problems', 'Torque discussion', 'Angular momentum review', 'Oscillations worksheet', 'Wave properties lab', 'Electric fields practice', 'Final formula review'],
      'MATH-224/225': ['Limits and continuity review', 'Derivative rules practice', 'Implicit differentiation', 'Related rates problems', 'Optimization worksheet', 'Integration techniques', 'Area between curves', 'Volumes of revolution', 'Sequences and series', 'Convergence tests', 'Taylor polynomial practice', 'Parametric curves', 'Partial derivatives', 'Multiple integrals', 'Vector fields review', 'Final exam practice'],
      'PHIL-150': ['Argument structure notes', 'Validity and soundness', 'Plato reading response', 'Aristotle discussion', 'Descartes reflection', 'Empiricism comparison', 'Hume reading notes', 'Kant discussion questions', 'Utilitarianism response', 'Virtue ethics outline', 'Free will position paper', 'Justice reading notes', 'Moral responsibility debate', 'Ethics essay draft', 'Peer feedback revision', 'Final essay submission']
    };
    const out = [];
    Object.entries(assignments).forEach(([course, titles], courseIndex) => {
      titles.forEach((text, index) => {
        const done = index < 4;
        const dueOffset = index < 8 ? -28 + index * 3 + courseIndex : index < 12 ? (index - 8) * 2 + courseIndex : 8 + (index - 12) * 4 + courseIndex;
        out.push({ id: 'sch-' + (8 + courseIndex * titles.length + index), course, text, meta: course, done, dueOffset });
      });
    });
    return out;
  }

  function schoolCourseColor(course) {
    const colors = {
      'CHEM-107': '#30D158',
      'PHYS-131': '#0A84FF',
      'MATH-224/225': '#FF9F0A',
      'PHIL-150': '#BF5AF2',
      'CHEM-105': '#FFD60A',
      'CS-220': '#64D2FF'
    };
    return colors[course] || '#8E8E93';
  }

  function schoolTint(hex) {
    return hex + '33';
  }

  function schoolStart(date) {
    const next = new Date(date);
    next.setHours(0, 0, 0, 0);
    return next;
  }

  function schoolDueDate(item, today) {
    if (!item) return null;
    if (typeof item.dueOffset === 'number' && Number.isFinite(item.dueOffset)) {
      const due = schoolStart(today);
      due.setDate(due.getDate() + item.dueOffset);
      return due;
    }
    if (item.due) {
      const parsed = new Date(item.due);
      if (!Number.isNaN(parsed.getTime())) return schoolStart(parsed);
    }
    return null;
  }

  function schoolColumnKey(item, today) {
    if (item.done) return 'done';
    const due = schoolDueDate(item, today);
    if (!due) return 'later';
    const start = schoolStart(today);
    if (due < start) return 'overdue';
    const weekEnd = new Date(start);
    weekEnd.setDate(weekEnd.getDate() + 7);
    if (due < weekEnd) return 'week';
    return 'later';
  }

  function schoolFormatDue(date) {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  function currentSchoolPane() {
    const search = window.location && window.location.search ? window.location.search : '';
    const raw = String(new URLSearchParams(search).get('school') || 'board').toLowerCase();
    return raw === 'calendar' || raw === 'courses' ? raw : 'board';
  }

  function schoolAllItems() {
    return state.schoolDueItems.concat(state.schoolBoardExtras || []);
  }

  function schoolPlate() {
    const svg = svgEl('svg', {
      class: 'school-plate',
      viewBox: '0 0 100 100',
      preserveAspectRatio: 'none',
      focusable: 'false'
    });
    svg.appendChild(svgEl('rect', { x: '0', y: '0', width: '100', height: '100', fill: 'rgba(255,255,255,0.03)' }));
    return svg;
  }

  function schoolGlyph(kind) {
    const svg = svgEl('svg', {
      class: 'school-glyph',
      viewBox: '0 0 16 16',
      width: '16',
      height: '16',
      fill: 'none',
      'aria-hidden': 'true'
    });
    if (kind === 'overdue') {
      svg.append(
        svgEl('circle', { cx: '8', cy: '8', r: '6.25', stroke: 'currentColor', 'stroke-width': '1.5' }),
        svgEl('path', { d: 'M8 4.5v4.2', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round' }),
        svgEl('circle', { cx: '8', cy: '11.2', r: '0.8', fill: 'currentColor' })
      );
    } else if (kind === 'week' || kind === 'calendar') {
      svg.append(
        svgEl('rect', { x: '2.5', y: '3.5', width: '11', height: '10', rx: '2', stroke: 'currentColor', 'stroke-width': '1.5' }),
        svgEl('path', { d: 'M2.5 6.5h11M5.5 2.5v2M10.5 2.5v2', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round' })
      );
    } else if (kind === 'later') {
      svg.append(
        svgEl('circle', { cx: '8', cy: '8', r: '6.25', stroke: 'currentColor', 'stroke-width': '1.5' }),
        svgEl('path', { d: 'M8 5v3.2l2.2 1.4', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
      );
    } else {
      svg.append(
        svgEl('circle', { cx: '8', cy: '8', r: '6.25', stroke: 'currentColor', 'stroke-width': '1.5' }),
        svgEl('path', { d: 'M5.2 8.1l1.8 1.8 3.8-4', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
      );
    }
    return svg;
  }

  const schoolRowCache = new Map();
  const schoolUndoStack = [];
  let schoolUndoKeyBound = false;
  let schoolPendingFocusId = null;
  let schoolPendingFocusCol = null;

  function restoreSchoolRowFocus(panel, itemId, colKey) {
    if (!panel || typeof panel.querySelector !== 'function') return;
    const rowAction = itemId ? panel.querySelector('[data-row-id="' + itemId + '"] .school-row-action') : null;
    if (rowAction && !rowAction.closest('[hidden]') && typeof rowAction.focus === 'function') {
      rowAction.focus({ preventScroll: false });
      return;
    }
    const colHeading = colKey ? panel.querySelector('.school-col[data-column="' + colKey + '"] .school-col-title') : null;
    const fallback = colHeading || panel.querySelector('.school-col-title');
    if (fallback && typeof fallback.focus === 'function') {
      fallback.focus({ preventScroll: false });
    }
  }

  function undoSchoolAction() {
    if (!schoolUndoStack.length) return null;
    const entry = schoolUndoStack.pop();
    const item = schoolAllItems().find((it) => it.id === entry.id);
    const panel = document.getElementById('panel-school');
    if (!item) {
      renderSchoolPanel();
      if (panel) restoreSchoolRowFocus(panel, null, entry.prevCol);
      return null;
    }
    item.done = Boolean(entry.prevDone);
    const colKey = schoolColumnKey(item, new Date());
    schoolPendingFocusId = item.id;
    schoolPendingFocusCol = colKey;
    renderSchoolPanel();
    return item;
  }

  function ensureSchoolUndoKeyListener() {
    if (schoolUndoKeyBound || typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
    schoolUndoKeyBound = true;
    window.addEventListener('keydown', (e) => {
      if (!(e.metaKey || e.ctrlKey) || e.shiftKey || e.altKey) return;
      if (String(e.key || '').toLowerCase() !== 'z') return;
      if (!schoolUndoStack.length) return;
      const panel = document.getElementById('panel-school');
      const vShell = document.getElementById('v4-viewport-shell');
      const isSchoolActive = panel && !panel.hidden && (!vShell || vShell.getAttribute('data-active-tab') === 'school' || vShell.getAttribute('data-domain') === 'school');
      if (!isSchoolActive) return;
      if (document.querySelector && document.querySelector('.school-ql-scrim')) return;
      const activeEl = document.activeElement;
      const tag = activeEl ? String(activeEl.tagName || '').toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (activeEl && activeEl.isContentEditable)) return;
      e.preventDefault();
      if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
      undoSchoolAction();
    }, true);
  }

  function schoolRow(item, today, columnKey) {
    const due = schoolDueDate(item, today);
    const late = columnKey === 'overdue' || Boolean(!item.done && due && due < schoolStart(today));
    const color = schoolCourseColor(item.course);
    const dueText = due ? schoolFormatDue(due) : 'No date';

    const cached = schoolRowCache.get(item.id);
    // Rows built before VetaSchoolQuickLook loaded have thumbEl null; skip cache so thumbs attach.
    if (cached && !cached.thumbEl && window.VetaSchoolQuickLook) {
      if (cached.row.parentNode && typeof cached.row.parentNode.removeChild === 'function') {
        cached.row.parentNode.removeChild(cached.row);
      }
      schoolRowCache.delete(item.id);
    } else if (cached && cached.course === item.course && cached.text === item.text && cached.itemRef === item) {
      if (cached.row.parentNode && typeof cached.row.parentNode.removeChild === 'function') {
        cached.row.parentNode.removeChild(cached.row);
      }
      if (cached.done !== Boolean(item.done)) {
        cached.done = Boolean(item.done);
        cached.row.className = cached.done ? 'school-row is-done' : 'school-row';
        cached.action.setAttribute('aria-pressed', cached.done ? 'true' : 'false');
        cached.action.setAttribute('aria-label', (cached.done ? 'Mark incomplete: ' : 'Mark complete: ') + item.text);
        if (cached.done) {
          if (!cached.check.childNodes.length) cached.check.appendChild(createSvgCheckIcon());
        } else {
          cached.check.replaceChildren();
        }
      }
      if (cached.late !== late || cached.dueText !== dueText) {
        cached.late = late;
        cached.dueText = dueText;
        cached.dueEl.className = late ? 'school-due is-late' : 'school-due';
        cached.dueEl.textContent = dueText;
      }
      return cached.row;
    }

    const row = el('div', item.done ? 'school-row is-done' : 'school-row');
    const action = el('button', 'school-row-action');
    action.type = 'button';
    row.setAttribute('role', 'listitem');
    row.setAttribute('data-row-id', item.id);
    row.setAttribute('data-row-domain', 'school');
    row.style.setProperty('--course', color);
    action.setAttribute('aria-pressed', item.done ? 'true' : 'false');
    action.setAttribute('aria-label', (item.done ? 'Mark incomplete: ' : 'Mark complete: ') + item.text);
    const check = el('span', 'school-check');
    check.setAttribute('aria-hidden', 'true');
    if (item.done) check.appendChild(createSvgCheckIcon());
    const title = el('span', 'school-title', item.text);
    const tagWrap = el('span', 'school-tag-wrap');
    const tag = el('span', 'school-tag', item.course);
    tag.style.backgroundColor = schoolTint(color);
    tag.style.color = color;
    tagWrap.appendChild(tag);
    const dueEl = el('span', late ? 'school-due is-late' : 'school-due', dueText);
    const copy = el('span', 'school-row-copy');
    copy.append(title, tagWrap, dueEl);
    action.append(check, copy);
    row.appendChild(action);
    let thumbEl = null;
    if (window.VetaSchoolQuickLook) {
      thumbEl = window.VetaSchoolQuickLook.thumb(item, color, due);
      row.appendChild(thumbEl);
    }
    action.addEventListener('click', () => {
      const now = new Date();
      schoolUndoStack.push({ id: item.id, prevDone: Boolean(item.done), prevCol: schoolColumnKey(item, now) });
      while (schoolUndoStack.length > 30) schoolUndoStack.shift();
      item.done = !item.done;
      const nextCol = schoolColumnKey(item, now);
      schoolPendingFocusId = item.id;
      schoolPendingFocusCol = nextCol;
      renderSchoolPanel();
    });
    schoolRowCache.set(item.id, {
      row,
      action,
      check,
      titleEl: title,
      dueEl,
      thumbEl,
      itemRef: item,
      course: item.course,
      text: item.text,
      done: Boolean(item.done),
      late,
      dueText
    });
    return row;
  }

  function updateSchoolListFade(list) {
    if (!list || !list.classList) return;
    const sh = Number(list.scrollHeight) || 0;
    const ch = Number(list.clientHeight) || 0;
    const st = Number(list.scrollTop) || 0;
    const hasOverflow = sh > ch + 1;
    const top = hasOverflow && st > 1;
    const bottom = hasOverflow && (st + ch < sh - 1);
    list.classList.toggle('has-fade-top', top);
    list.classList.toggle('has-fade-bottom', bottom);
    if (list.dataset) {
      list.dataset.fadeTop = top ? 'true' : 'false';
      list.dataset.fadeBottom = bottom ? 'true' : 'false';
    }
  }

  function bindSchoolListScroll(list) {
    if (!list || (list.dataset && list.dataset.fadeBound === '1')) return;
    if (list.dataset) list.dataset.fadeBound = '1';
    if (typeof list.addEventListener === 'function') {
      list.addEventListener('scroll', () => updateSchoolListFade(list), { passive: true });
    }
  }

  function updateAllSchoolScrollFades(panel) {
    if (!panel || typeof panel.querySelectorAll !== 'function') return;
    panel.querySelectorAll('.school-col-list, .school-upnext-list').forEach((list) => {
      bindSchoolListScroll(list);
      updateSchoolListFade(list);
    });
  }

  let schoolFadeResizeBound = false;
  let schoolFadeObserver = null;

  function ensureSchoolFadeObservers(panel) {
    if (!panel) return;
    if (typeof ResizeObserver === 'function') {
      const boardEl = panel.querySelector('.school-board');
      if (boardEl) {
        if (!schoolFadeObserver) {
          schoolFadeObserver = new ResizeObserver(() => {
            const p = document.getElementById('panel-school');
            if (p) updateAllSchoolScrollFades(p);
          });
        }
        if (!boardEl.dataset || boardEl.dataset.fadeObserved !== '1') {
          if (boardEl.dataset) boardEl.dataset.fadeObserved = '1';
          schoolFadeObserver.observe(boardEl);
        }
      }
    }
    if (!schoolFadeResizeBound && typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      schoolFadeResizeBound = true;
      window.addEventListener('resize', () => {
        const p = document.getElementById('panel-school');
        if (p) updateAllSchoolScrollFades(p);
      });
    }
  }

  function populateSchoolColumnList(colEl, spec, items, today) {
    const countNum = colEl.querySelector('.school-col-count-num');
    if (countNum) countNum.textContent = String(items.length);
    const list = colEl.querySelector('.school-col-list');
    if (!list) return;
    if (!items.length) {
      const empty = el('div', 'school-col-empty');
      const mark = el('span', 'school-col-empty-icon');
      mark.appendChild(schoolGlyph('done'));
      empty.append(mark, el('span', 'school-col-empty-label', spec.empty));
      list.replaceChildren(empty);
    } else {
      list.replaceChildren(...items.map((item) => schoolRow(item, today, spec.key)));
    }
    bindSchoolListScroll(list);
  }

  function schoolColumn(spec, items, today) {
    const col = el('section', 'school-col');
    col.setAttribute('data-column', spec.key);
    col.appendChild(schoolPlate());
    const head = el('header', 'school-col-head');
    const icon = el('span', 'school-col-icon');
    icon.style.color = spec.color;
    icon.appendChild(schoolGlyph(spec.kind));
    const countWrap = el('span', spec.key === 'overdue' ? 'school-col-count is-alert' : 'school-col-count');
    countWrap.appendChild(el('span', 'school-col-count-num', String(items.length)));
    const titleEl = el('h2', 'school-col-title', spec.title);
    titleEl.tabIndex = -1;
    head.append(icon, titleEl, countWrap);
    const list = el('div', 'school-col-list');
    list.setAttribute('role', 'list');
    col.append(head, list);
    populateSchoolColumnList(col, spec, items, today);
    return col;
  }

  function populateSchoolUpNextList(list, items, today) {
    const start = schoolStart(today);
    const ranked = items
      .filter((item) => !item.done && schoolDueDate(item, today))
      .sort((a, b) => schoolDueDate(a, today) - schoolDueDate(b, today));
    const future = ranked.filter((item) => schoolDueDate(item, today) >= start);
    const pool = future.length ? future : ranked;
    const seenDays = new Set();
    const next = [];
    pool.forEach((item) => {
      if (next.length >= 3) return;
      const key = schoolDueDate(item, today).getTime();
      if (seenDays.has(key)) return;
      seenDays.add(key);
      next.push(item);
    });
    if (!next.length) {
      const empty = el('div', 'school-col-empty');
      empty.appendChild(el('span', 'school-col-empty-label', 'Nothing scheduled'));
      list.replaceChildren(empty);
      return;
    }
    const cards = next.map((item) => {
      const due = schoolDueDate(item, today);
      const days = Math.round((due - start) / 86400000);
      const color = schoolCourseColor(item.course);
      const card = el('button', 'school-next');
      card.type = 'button';
      card.dataset.qlId = item.id;
      card.dataset.testid = 'school-upnext-' + item.id;
      card.style.setProperty('--course', color);
      const copy = el('span', 'school-next-copy');
      copy.append(el('span', 'school-next-title', item.text), el('span', 'school-next-meta', item.course));
      const daysWrap = el('span', 'school-next-days');
      daysWrap.append(
        el('span', days < 0 ? 'school-next-num is-late' : 'school-next-num', String(days)),
        el('span', 'school-next-unit', days === 0 ? 'today' : (Math.abs(days) === 1 ? 'day' : 'days'))
      );
      card.append(copy, daysWrap);
      card.addEventListener('click', () => {
        if (window.VetaSchoolQuickLook && typeof window.VetaSchoolQuickLook.open === 'function') {
          window.VetaSchoolQuickLook.open(item, color, due, card);
        }
      });
      return card;
    });
    list.replaceChildren(...cards);
    bindSchoolListScroll(list);
  }

  function schoolUpNext(items, today) {
    const panel = el('aside', 'school-upnext');
    panel.setAttribute('aria-label', 'Up next');
    panel.appendChild(schoolPlate());
    const head = el('header', 'school-col-head');
    head.appendChild(el('h2', 'school-col-title', 'Up next'));
    const list = el('div', 'school-upnext-list');
    populateSchoolUpNextList(list, items, today);
    panel.append(head, list);
    return panel;
  }

  function switchSchoolTab(panel, paneName) {
    if (!panel) return;
    const target = paneName === 'calendar' || paneName === 'courses' ? paneName : 'board';
    const tabBtn = panel.parentElement
      ? panel.parentElement.querySelector('[data-testid="school-tab-' + target + '"]')
      : null;
    const insideBtn = panel.querySelector('[data-testid="school-tab-' + target + '"]');
    const btn = insideBtn || tabBtn;
    if (btn && typeof btn.click === 'function') {
      btn.click();
      return;
    }
    const shell = panel.querySelector('.school-shell');
    if (shell) {
      shell.dataset.pane = target;
      shell.querySelectorAll('[data-school-pane]').forEach((node) => {
        node.hidden = node.getAttribute('data-school-pane') !== target;
      });
    }
  }

  function populateSchoolCalendarPane(paneEl, visibleItems, today, panel) {
    const scroll = paneEl.querySelector('.school-cal-scroll') || el('div', 'school-cal-scroll');
    const dated = visibleItems
      .map((item) => ({ item, due: schoolDueDate(item, today) }))
      .filter((entry) => entry.due !== null)
      .sort((a, b) => {
        const diff = a.due.getTime() - b.due.getTime();
        if (diff !== 0) return diff;
        if (Boolean(a.item.done) !== Boolean(b.item.done)) return a.item.done ? 1 : -1;
        return String(a.item.text || '').localeCompare(String(b.item.text || ''));
      });

    if (!dated.length) {
      const empty = el('div', 'school-cal-empty');
      const mark = el('span', 'school-empty-icon');
      mark.appendChild(schoolGlyph('calendar'));
      const msg = el('span', 'school-cal-empty-msg', 'No dated assignments match the current filter.');
      const backBtn = el('button', 'school-cal-empty-btn', 'Return to Board');
      backBtn.type = 'button';
      backBtn.dataset.testid = 'school-calendar-to-board';
      backBtn.addEventListener('click', () => switchSchoolTab(panel, 'board'));
      empty.append(mark, msg, backBtn);
      scroll.replaceChildren(empty);
      if (!scroll.parentNode) paneEl.appendChild(scroll);
      return;
    }

    const start = schoolStart(today);
    const groups = [];
    const byDay = new Map();
    dated.forEach((entry) => {
      const ts = entry.due.getTime();
      let grp = byDay.get(ts);
      if (!grp) {
        grp = { due: entry.due, items: [] };
        byDay.set(ts, grp);
        groups.push(grp);
      }
      grp.items.push(entry.item);
    });

    const groupNodes = groups.map((grp) => {
      const section = el('section', 'school-cal-group');
      const days = Math.round((grp.due.getTime() - start.getTime()) / 86400000);
      const dayLabel = schoolFormatDue(grp.due);
      const rel = days === 0 ? 'Today' : (days === 1 ? 'Tomorrow' : (days === -1 ? 'Yesterday' : (days < 0 ? Math.abs(days) + ' days overdue' : grp.due.toLocaleDateString('en-US', { weekday: 'short' }))));
      const caption = el('h3', 'school-cal-caption', dayLabel + ' · ' + rel);
      const list = el('div', 'school-cal-entries');
      grp.items.forEach((item) => {
        const color = schoolCourseColor(item.course);
        const late = !item.done && grp.due < start;
        const entryBtn = el('button', item.done ? 'school-cal-entry is-done' : 'school-cal-entry');
        entryBtn.type = 'button';
        entryBtn.dataset.qlId = item.id;
        entryBtn.dataset.testid = 'school-cal-entry-' + item.id;
        const dot = el('span', 'school-dot');
        dot.style.backgroundColor = color;
        const copy = el('span', 'school-cal-copy');
        const titleEl = el('span', 'school-cal-title', item.text);
        const metaText = item.course + ' · ' + dayLabel + (item.done ? ' · Done' : (late ? ' · Overdue' : ''));
        const metaEl = el('span', late ? 'school-cal-meta is-late' : 'school-cal-meta', metaText);
        copy.append(titleEl, metaEl);
        entryBtn.append(dot, copy);
        entryBtn.addEventListener('click', () => {
          if (window.VetaSchoolQuickLook && typeof window.VetaSchoolQuickLook.open === 'function') {
            window.VetaSchoolQuickLook.open(item, color, grp.due, entryBtn);
          }
        });
        list.appendChild(entryBtn);
      });
      section.append(caption, list);
      return section;
    });

    scroll.replaceChildren(...groupNodes);
    if (!scroll.parentNode) paneEl.appendChild(scroll);
  }

  function populateSchoolCoursesPane(paneEl, allItems, today, panel) {
    const grid = paneEl.querySelector('.school-courses-grid') || el('div', 'school-courses-grid');
    const courses = KNOWN_COURSES.filter((c) => c !== 'all');
    const cards = courses.map((course) => {
      const items = allItems.filter((i) => i.course === course);
      const openCount = items.filter((i) => !i.done).length;
      const doneCount = items.length - openCount;
      const overdueCount = items.filter((i) => schoolColumnKey(i, today) === 'overdue').length;
      const weekCount = items.filter((i) => schoolColumnKey(i, today) === 'week').length;
      const nextOpen = items
        .filter((i) => !i.done)
        .sort((a, b) => {
          const ad = schoolDueDate(a, today);
          const bd = schoolDueDate(b, today);
          if (!ad && !bd) return 0;
          if (!ad) return 1;
          if (!bd) return -1;
          return ad - bd;
        })[0];
      const color = schoolCourseColor(course);
      const slug = course.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const card = el('button', 'school-course-card');
      card.type = 'button';
      card.dataset.course = course;
      card.dataset.testid = 'school-course-' + slug;
      card.style.setProperty('--course', color);
      const head = el('div', 'school-course-head');
      const dot = el('span', 'school-dot');
      dot.style.backgroundColor = color;
      head.append(dot, el('span', 'school-course-title', course));
      const counts = el('span', 'school-course-counts', openCount + ' open · ' + doneCount + ' done · ' + items.length + ' total');
      const urgency = el('span', overdueCount > 0 ? 'school-course-urgency is-late' : 'school-course-urgency', overdueCount + ' overdue · ' + weekCount + ' this week');
      const nextLine = el('span', 'school-course-next', nextOpen ? 'Next: ' + nextOpen.text : 'All assignments complete');
      card.append(head, counts, urgency, nextLine);
      card.addEventListener('click', () => {
        filterSchoolCourse(course);
        switchSchoolTab(panel, 'board');
      });
      return card;
    });
    grid.replaceChildren(...cards);
    if (!grid.parentNode) paneEl.appendChild(grid);
  }

  function schoolCalendarPane(visibleItems, today, panel) {
    const pane = el('div', 'school-pane school-cal-pane');
    pane.setAttribute('data-school-pane', 'calendar');
    pane.appendChild(schoolPlate());
    populateSchoolCalendarPane(pane, visibleItems, today, panel);
    return pane;
  }

  function schoolCoursesPane(allItems, today, panel) {
    const pane = el('div', 'school-pane school-courses-pane');
    pane.setAttribute('data-school-pane', 'courses');
    pane.appendChild(schoolPlate());
    populateSchoolCoursesPane(pane, allItems, today, panel);
    return pane;
  }

  function renderSchoolPanel() {
    const panel = document.getElementById('panel-school');
    if (!panel) return;
    ensureSchoolUndoKeyListener();

    const today = new Date();
    const pane = currentSchoolPane();
    const query = String(state.schoolQuery || '').trim().toLowerCase();
    const visible = schoolAllItems().filter((item) => {
      if (state.schoolCourse !== 'all' && item.course !== state.schoolCourse) return false;
      if (!query) return true;
      return (item.text + ' ' + item.course).toLowerCase().includes(query);
    });
    const grouped = { overdue: [], week: [], later: [], done: [] };
    visible.forEach((item) => {
      grouped[schoolColumnKey(item, today)].push(item);
    });
    const byDue = (a, b) => {
      const ad = schoolDueDate(a, today);
      const bd = schoolDueDate(b, today);
      if (!ad && !bd) return 0;
      if (!ad) return 1;
      if (!bd) return -1;
      return ad - bd;
    };
    grouped.overdue.sort(byDue);
    grouped.week.sort(byDue);
    grouped.later.sort(byDue);
    grouped.done.sort(byDue);

    const columns = [
      { key: 'overdue', kind: 'overdue', title: 'Overdue', color: '#FF453A', empty: 'Nothing overdue' },
      { key: 'week', kind: 'week', title: 'This Week', color: '#0A84FF', empty: 'Nothing this week' },
      { key: 'later', kind: 'later', title: 'Later', color: 'rgba(235,235,245,0.6)', empty: 'Nothing later' },
      { key: 'done', kind: 'done', title: 'Done', color: '#30D158', empty: 'Nothing done' }
    ];
    const openCount = visible.filter((item) => !item.done).length;
    const weekCount = grouped.week.length;
    const doneCount = grouped.done.length;
    const countsText = openCount + ' open · ' + weekCount + ' due this week · ' + doneCount + ' done';

    const existingShell = panel.querySelector('.school-shell');
    if (existingShell) {
      existingShell.querySelectorAll('.school-chip').forEach((chip) => {
        const id = chip.dataset ? chip.dataset.courseId : chip.getAttribute('data-course-id');
        const active = state.schoolCourse === id;
        chip.classList.toggle('is-active', active);
        chip.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      const searchInput = existingShell.querySelector('#school-search');
      if (searchInput && document.activeElement !== searchInput && searchInput.value !== (state.schoolQuery || '')) {
        searchInput.value = state.schoolQuery || '';
      }
      columns.forEach((spec) => {
        const colEl = existingShell.querySelector('.school-col[data-column="' + spec.key + '"]');
        if (colEl) populateSchoolColumnList(colEl, spec, grouped[spec.key], today);
      });
      const upNextList = existingShell.querySelector('.school-upnext-list');
      if (upNextList) populateSchoolUpNextList(upNextList, visible, today);
      const countsEl = existingShell.querySelector('.school-footer-counts');
      if (countsEl) countsEl.textContent = countsText;
      const undoBtn = existingShell.querySelector('[data-testid="school-undo"]');
      if (undoBtn) undoBtn.hidden = schoolUndoStack.length === 0;
      const calPane = existingShell.querySelector('[data-school-pane="calendar"]');
      if (calPane) populateSchoolCalendarPane(calPane, visible, today, panel);
      const crsPane = existingShell.querySelector('[data-school-pane="courses"]');
      if (crsPane) populateSchoolCoursesPane(crsPane, schoolAllItems(), today, panel);
      updateAllSchoolScrollFades(panel);
      ensureSchoolFadeObservers(panel);
      if (schoolPendingFocusId !== null) {
        const fid = schoolPendingFocusId;
        const fcol = schoolPendingFocusCol;
        schoolPendingFocusId = null;
        schoolPendingFocusCol = null;
        restoreSchoolRowFocus(panel, fid, fcol);
      }
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => updateAllSchoolScrollFades(panel));
      }
      return;
    }

    const shell = el('div', 'veta-pillar-shell school-shell');
    shell.dataset.pane = pane;

    const board = el('div', 'school-pane school-board-pane');
    board.setAttribute('data-school-pane', 'board');

    const toolbar = el('div', 'school-toolbar');
    const chips = el('div', 'school-chips');
    chips.setAttribute('role', 'group');
    chips.setAttribute('aria-label', 'Filter by course');
    KNOWN_COURSES.forEach((id) => {
      const chip = el('button', state.schoolCourse === id ? 'school-chip is-active' : 'school-chip');
      chip.type = 'button';
      chip.dataset.courseId = id;
      chip.setAttribute('data-course-id', id);
      chip.dataset.testid = 'school-chip-' + id.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      chip.setAttribute('aria-pressed', state.schoolCourse === id ? 'true' : 'false');
      if (id !== 'all') {
        const dot = el('span', 'school-dot');
        dot.style.backgroundColor = schoolCourseColor(id);
        chip.appendChild(dot);
      }
      chip.appendChild(el('span', 'school-chip-label', id === 'all' ? 'All' : id));
      chip.addEventListener('click', () => filterSchoolCourse(id));
      chips.appendChild(chip);
    });

    const search = el('label', 'school-search');
    const searchInput = el('input', 'school-search-input');
    searchInput.id = 'school-search';
    searchInput.type = 'search';
    searchInput.placeholder = 'Search';
    searchInput.setAttribute('aria-label', 'Search assignments');
    searchInput.value = state.schoolQuery || '';
    searchInput.addEventListener('input', () => {
      state.schoolQuery = searchInput.value;
      renderSchoolPanel();
    });
    search.appendChild(searchInput);

    const add = el('label', 'school-add');
    const addInput = el('input', 'school-add-input');
    addInput.id = 'school-add';
    addInput.type = 'text';
    addInput.placeholder = 'Add assignment…';
    addInput.setAttribute('aria-label', 'Add assignment');
    addInput.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      const text = String(addInput.value || '').trim();
      if (!text) return;
      const course = state.schoolCourse !== 'all' ? state.schoolCourse : 'CHEM-107';
      state.schoolDueItems.unshift({
        id: 'sch-add-' + Date.now(),
        course: course,
        text: text,
        meta: course,
        done: false,
        dueOffset: 1
      });
      addInput.value = '';
      renderSchoolPanel();
    });
    add.appendChild(addInput);
    toolbar.append(chips, search, add);

    const grid = el('div', 'school-board');
    columns.forEach((spec) => grid.appendChild(schoolColumn(spec, grouped[spec.key], today)));
    grid.appendChild(schoolUpNext(visible, today));

    const footer = el('div', 'school-footer');
    footer.setAttribute('aria-label', 'Assignment counts');
    const footerCounts = el('span', 'school-footer-counts', countsText);
    const undoBtn = el('button', 'school-undo-btn', 'Undo');
    undoBtn.type = 'button';
    undoBtn.dataset.testid = 'school-undo';
    undoBtn.hidden = schoolUndoStack.length === 0;
    undoBtn.addEventListener('click', () => undoSchoolAction());
    footer.append(footerCounts, undoBtn);

    board.append(toolbar, grid, footer);
    const calendar = schoolCalendarPane(visible, today, panel);
    const courses = schoolCoursesPane(schoolAllItems(), today, panel);
    board.hidden = pane !== 'board';
    calendar.hidden = pane !== 'calendar';
    courses.hidden = pane !== 'courses';
    shell.append(board, calendar, courses);
    panel.replaceChildren(shell);
    updateAllSchoolScrollFades(panel);
    ensureSchoolFadeObservers(panel);
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => updateAllSchoolScrollFades(panel));
    }
    if (!isRenderingAll) dispatchDomainsRendered('school');
  }


  /* --------------------------------------------------------------------------
   * Panel 3: #panel-fitness (Apple Fitness station, EDITH body scan)
   * -------------------------------------------------------------------------- */

  function fitnessText(className, text) {
    const wrap = el('span', className);
    wrap.appendChild(el('span', '', text));
    return wrap;
  }

  function fitnessPaneName() {
    const search = window.location && window.location.search ? window.location.search : '';
    const raw = String(new URLSearchParams(search).get('fitness') || 'summary').toLowerCase();
    return raw === 'workouts' || raw === 'trends' ? raw : 'summary';
  }

  function fitnessTodayIndex() {
    return (new Date().getDay() + 6) % 7;
  }

  function fitnessWeightPoints(range) {
    const days = range === '1W' ? 7 : range === '3M' ? 90 : 30;
    const end = state.fitdaysMetrics.weightLbs;
    const start = new Date();
    start.setHours(12, 0, 0, 0);
    start.setDate(start.getDate() - (days - 1));
    const points = [];
    for (let i = 0; i < days; i += 1) {
      const t = days === 1 ? 1 : i / (days - 1);
      const wave = Math.sin(i / 4.5) * 0.55 + Math.sin(i / 9.5) * 0.3;
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      points.push({
        lb: i === days - 1 ? end : Math.round((end + (1 - t) * 2.2 + wave) * 10) / 10,
        label: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      });
    }
    return points;
  }

  function fitnessCard(title, className) {
    const card = el('section', 'fitness-card' + (className ? ' ' + className : ''));
    const head = el('div', 'fitness-card-head');
    head.appendChild(el('h2', 'fitness-card-title', title));
    card.appendChild(head);
    card.head = head;
    return card;
  }

  function fitnessRangeControl() {
    const control = el('div', 'fitness-range');
    control.setAttribute('role', 'group');
    control.setAttribute('aria-label', 'Weight range');
    ['1W', '1M', '3M'].forEach((id) => {
      const button = el('button', state.fitnessWeightRange === id ? 'fitness-range-btn is-active' : 'fitness-range-btn');
      button.type = 'button';
      button.dataset.testid = 'fitness-range-' + id.toLowerCase();
      button.setAttribute('aria-pressed', state.fitnessWeightRange === id ? 'true' : 'false');
      button.appendChild(fitnessText('fitness-range-label', id));
      button.addEventListener('click', () => {
        state.fitnessWeightRange = id;
        renderFitnessPanel();
      });
      control.appendChild(button);
    });
    return control;
  }

  function fitnessMoveCard() {
    const card = fitnessCard('Weekly Move', 'fitness-move');
    card.head.appendChild(fitnessText('fitness-card-meta', 'kcal'));
    const host = el('div', 'fitness-chart');
    host.setAttribute('data-chart', 'move');
    card.appendChild(host);
    return card;
  }

  function fitnessWeightCard() {
    const card = fitnessCard('Weight', 'fitness-weight');
    card.head.appendChild(fitnessRangeControl());
    const host = el('div', 'fitness-chart');
    host.setAttribute('data-chart', 'weight');
    card.appendChild(host);
    return card;
  }

  function fitnessActivityCard() {
    const card = fitnessCard('Activity', 'fitness-activity');
    const body = el('div', 'fitness-rings-body');
    const host = el('div', 'fitness-chart fitness-rings-host');
    host.setAttribute('data-chart', 'rings');
    const values = el('div', 'fitness-ring-values');
    DEMO_ACTIVITY.forEach((ring, index) => {
      const unit = ring.unit === 'h' ? 'hr' : ring.unit;
      const button = el('button', 'fitness-ring-value');
      button.type = 'button';
      const swatch = el('span', 'fitness-ring-swatch');
      swatch.style.background = ['#FA114F', '#92E82A', '#1EEAEF'][index] || '#1EEAEF';
      button.append(swatch, fitnessText('fitness-ring-label', ring.label + ' '), fitnessText('fitness-ring-figure', ring.value + '/' + ring.goal + ' ' + unit));
      values.appendChild(button);
    });
    body.append(host, values);
    card.appendChild(body);
    return card;
  }

  function fitnessTodayCard() {
    const card = fitnessCard('Today', 'fitness-today');
    const list = el('div', 'fitness-stats');
    [
      ['Steps', DEMO_FITNESS_TODAY.steps.toLocaleString('en-US')],
      ['Distance', DEMO_FITNESS_TODAY.distanceKm.toFixed(1) + ' km'],
      ['Flights', String(DEMO_FITNESS_TODAY.flights)],
      ['Resting HR', DEMO_FITNESS_TODAY.restingHr + ' bpm']
    ].forEach(([label, value]) => {
      const row = el('button', 'fitness-stat');
      row.type = 'button';
      row.append(fitnessText('fitness-stat-label', label), fitnessText('fitness-stat-value', value));
      list.appendChild(row);
    });
    card.appendChild(list);
    return card;
  }

  function buildBodyScanSvg(fitdays) {
    const svg = svgEl('svg', {
      id: 'fitness-body-hud-svg',
      class: 'fitness-scan-svg',
      viewBox: '0 0 320 460',
      role: 'img',
      'aria-label': 'Body scan. Body fat ' + fitdays.bodyFatPct + ' percent. Skeletal muscle mass ' + fitdays.smmLbs + ' pounds.'
    });
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    const shift = -30;
    function pts(points) {
      return points.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x, y) => {
        return (Number(x) + shift) + ',' + y;
      });
    }
    const defs = svgEl('defs');
    const pattern = svgEl('pattern', {
      id: 'fitness-scanlines',
      width: '320',
      height: '5',
      patternUnits: 'userSpaceOnUse'
    });
    pattern.appendChild(svgEl('line', {
      x1: '0', y1: '1', x2: '320', y2: '1',
      stroke: '#1EEAEF', 'stroke-opacity': '0.28', 'stroke-width': '1'
    }));
    defs.appendChild(pattern);
    const clip = svgEl('clipPath', { id: 'fitness-body-clip' });
    [
      '190,34 206,42 208,64 198,79 182,79 172,64 174,42',
      '182,79 198,79 204,94 226,102 154,102 176,94',
      '154,102 226,102 242,118 228,162 218,220 162,220 152,162 138,118',
      '138,118 152,134 136,184 128,236 116,232 122,176',
      '242,118 228,134 244,184 252,236 264,232 258,176',
      '162,220 218,220 226,248 196,256 184,256 154,248',
      '154,248 184,256 182,324 174,394 168,424 156,424 158,386 150,320',
      '226,248 196,256 198,324 206,394 212,424 224,424 222,386 230,320'
    ].forEach((points) => {
      clip.appendChild(svgEl('polygon', { points: pts(points) }));
    });
    defs.appendChild(clip);
    svg.appendChild(defs);

    svg.appendChild(svgEl('rect', {
      x: '70', y: '30', width: '180', height: '400',
      fill: 'url(#fitness-scanlines)',
      'clip-path': 'url(#fitness-body-clip)',
      stroke: 'none'
    }));

    const figure = svgEl('g', {
      fill: 'rgba(30,234,239,0.08)',
      stroke: '#1EEAEF',
      'stroke-width': '1.2',
      'stroke-linejoin': 'round'
    });
    [
      '190,34 206,42 208,64 198,79 182,79 172,64 174,42',
      '182,79 198,79 204,94 226,102 154,102 176,94',
      '154,102 226,102 242,118 228,162 218,220 162,220 152,162 138,118',
      '138,118 152,134 136,184 128,236 116,232 122,176',
      '242,118 228,134 244,184 252,236 264,232 258,176',
      '162,220 218,220 226,248 196,256 184,256 154,248',
      '154,248 184,256 182,324 174,394 168,424 156,424 158,386 150,320',
      '226,248 196,256 198,324 206,394 212,424 224,424 222,386 230,320'
    ].forEach((points) => {
      figure.appendChild(svgEl('polygon', { points: pts(points), class: 'fitness-wire' }));
    });
    figure.append(
      svgEl('line', { x1: 160, y1: 82, x2: 160, y2: 248, fill: 'none' }),
      svgEl('line', { x1: 122, y1: 136, x2: 198, y2: 136, fill: 'none' }),
      svgEl('line', { x1: 132, y1: 184, x2: 188, y2: 184, fill: 'none' }),
      svgEl('line', { x1: 130, y1: 204, x2: 190, y2: 204, fill: 'none' })
    );
    svg.appendChild(figure);

    const reticle = svgEl('g', { class: 'fitness-reticle', fill: 'none', stroke: '#7FF6F8', 'stroke-width': '1.25' });
    reticle.append(
      svgEl('circle', { cx: '160', cy: '136', r: '12' }),
      svgEl('path', { d: 'M160 118v6M160 148v6M142 136h6M172 136h6' })
    );
    svg.appendChild(reticle);

    svg.appendChild(svgEl('circle', {
      class: 'edith-zone--caution',
      cx: '160',
      cy: '210',
      r: '3.5',
      fill: 'none',
      stroke: '#1EEAEF',
      'stroke-width': '1.25'
    }));

    const scan = svgEl('g', { class: 'fitness-scan-line' });
    scan.appendChild(svgEl('line', {
      x1: '108', y1: '70', x2: '212', y2: '70',
      stroke: '#7FF6F8', 'stroke-width': '1.5', 'stroke-linecap': 'round'
    }));
    svg.appendChild(scan);

    svg.appendChild(svgEl('ellipse', {
      cx: '160', cy: '432', rx: '46', ry: '7',
      fill: 'none', stroke: '#1EEAEF', 'stroke-opacity': '0.55'
    }));

    svg.appendChild(svgEl('path', { d: 'M86 128 L124 136 M236 292 L198 320', fill: 'none', stroke: '#1EEAEF', 'stroke-width': '1' }));
    return svg;
  }

  function fitnessScanCard() {
    const card = fitnessCard('Body Scan', 'fitness-scan');
    const stage = el('div', 'fitness-scan-stage');
    stage.appendChild(buildBodyScanSvg(state.fitdaysMetrics));
    const left = el('div', 'fitness-callout-text fitness-callout-left'); left.append(el('span', '', 'Body fat'), el('strong', '', state.fitdaysMetrics.bodyFatPct + '%'));
    const right = el('div', 'fitness-callout-text fitness-callout-right'); right.append(el('span', '', 'Muscle mass'), el('strong', '', state.fitdaysMetrics.smmLbs + ' lb'));
    stage.append(left, right);
    card.appendChild(stage);
    return card;
  }

  function fitnessPlayIcon() {
    const icon = svgEl('svg', { viewBox: '0 0 24 24', width: '22', height: '22', 'aria-hidden': 'true' });
    icon.append(
      svgEl('circle', { cx: '12', cy: '12', r: '10', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5' }),
      svgEl('path', { d: 'M10 8.2v7.6l6.2-3.8z', fill: 'currentColor' })
    );
    return icon;
  }

  function fitnessWorkoutCard(workout) {
    const card = el('article', 'fitness-workout');
    const img = el('img', 'fitness-workout-img');
    img.setAttribute('src', workout.image);
    img.setAttribute('alt', workout.title);
    const foot = el('div', 'fitness-workout-foot');
    const copy = el('div', 'fitness-workout-copy');
    copy.append(
      fitnessText('fitness-workout-title', workout.title),
      fitnessText('fitness-workout-meta', workout.minutes + ' min · ' + workout.kcal + ' kcal')
    );
    const play = el('button', 'fitness-play');
    play.type = 'button';
    play.setAttribute('aria-label', 'Play ' + workout.title);
    play.appendChild(fitnessPlayIcon());
    foot.append(copy, play);
    card.append(img, foot);
    return card;
  }

  function fitnessHistoryList(withConnectors) {
    const card = el('section', 'fitness-card fitness-history');
    if (withConnectors) {
      card.id = 'fitness-connectors';
      card.setAttribute('aria-label', 'Fitness telemetry connectors');
    } else {
      card.setAttribute('aria-label', 'Workout history');
    }
    const head = el('div', 'fitness-card-head');
    head.appendChild(el('h2', 'fitness-card-title', 'History'));
    card.appendChild(head);
    const list = el('div', 'fitness-history-list');
    DEMO_FITNESS_HISTORY.forEach((item) => {
      const row = el('button', 'fitness-history-row');
      row.type = 'button';
      row.append(fitnessText('fitness-history-title', item.title), fitnessText('fitness-history-meta', item.meta));
      list.appendChild(row);
    });
    card.appendChild(list);
    return card;
  }

  function fitnessSummaryPane() {
    const pane = el('div', 'fitness-pane fitness-summary');
    pane.setAttribute('data-fitness-pane', 'summary');
    const left = el('div', 'fitness-col fitness-left');
    left.append(fitnessActivityCard(), fitnessTodayCard());
    const center = el('div', 'fitness-col fitness-center');
    center.append(fitnessMoveCard(), fitnessWeightCard());
    const right = el('div', 'fitness-col fitness-scan-col');
    right.appendChild(fitnessScanCard());
    const bottom = el('section', 'fitness-bottom');
    bottom.appendChild(el('h2', 'fitness-bottom-title', 'Your Workouts'));
    DEMO_FITNESS_WORKOUTS.forEach((workout) => bottom.appendChild(fitnessWorkoutCard(workout)));
    const wideHistory = fitnessHistoryList(false);
    wideHistory.classList.add('fitness-summary-history');
    bottom.appendChild(wideHistory);
    pane.append(left, center, right, bottom);
    return pane;
  }

  function fitnessWorkoutsPane() {
    const pane = el('div', 'fitness-pane fitness-workouts-pane');
    pane.setAttribute('data-fitness-pane', 'workouts');
    const grid = el('div', 'fitness-workout-grid');
    DEMO_FITNESS_WORKOUTS.forEach((workout) => grid.appendChild(fitnessWorkoutCard(workout)));
    pane.append(grid, fitnessHistoryList(true));
    return pane;
  }

  function fitnessTrendsPane() {
    const pane = el('div', 'fitness-pane fitness-trends');
    pane.setAttribute('data-fitness-pane', 'trends');
    pane.append(fitnessMoveCard(), fitnessWeightCard());
    return pane;
  }

  function mountFitnessCharts(root) {
    if (!window.VetaCharts || !root) return;
    const points = fitnessWeightPoints(state.fitnessWeightRange || '1M');
    root.querySelectorAll('[data-chart="rings"]').forEach((host) => {
      window.VetaCharts.mountRings(host, { rings: DEMO_ACTIVITY });
    });
    root.querySelectorAll('[data-chart="move"]').forEach((host) => {
      window.VetaCharts.mountBar(host, {
        label: 'Weekly Move',
        unit: 'kcal',
        labels: DEMO_FITNESS_WEEK.map((day) => day.label),
        values: DEMO_FITNESS_WEEK.map((day) => day.kcal),
        accent: '#FA114F',
        goal: DEMO_FITNESS_MOVE_GOAL,
        ticks: [0, 200, 400, 600, 800],
        highlightIndex: fitnessTodayIndex(),
        nice: true,
        fill: true
      });
    });
    root.querySelectorAll('[data-chart="weight"]').forEach((host) => {
      window.VetaCharts.mountLine(host, {
        svg: true,
        label: 'Weight',
        unit: 'lb',
        labels: points.map((point) => point.label),
        values: points.map((point) => point.lb),
        accent: '#64D2FF',
        digits: 1,
        fill: true,
        nice: true
      });
    });
  }

  function renderFitnessPanel() {
    const panel = document.getElementById('panel-fitness');
    if (!panel) return;
    const pane = fitnessPaneName();
    const shell = el('div', 'veta-pillar-shell fitness-shell');
    shell.dataset.pane = pane;
    const summary = fitnessSummaryPane();
    const workouts = fitnessWorkoutsPane();
    const trends = fitnessTrendsPane();
    summary.hidden = pane !== 'summary';
    workouts.hidden = pane !== 'workouts';
    trends.hidden = pane !== 'trends';
    shell.append(summary, workouts, trends);
    panel.replaceChildren(shell);
    mountFitnessCharts(shell);
    if (!isRenderingAll) dispatchDomainsRendered('fitness');
  }

  /* --------------------------------------------------------------------------
   * Panel 4: #panel-money (Apple Stocks station)
   * DEMO_MONEY_HISTORY is a named fixture path, not a live quote.
   * Missing vendor history is synthesized from this seed so charts render offline.
   * -------------------------------------------------------------------------- */

  const DEMO_MONEY_ASOF = Date.UTC(2026, 10, 25, 21, 0, 0);
  const DEMO_MONEY_RANGES = ['1D', '1W', '1M', '3M', '6M', 'YTD', '1Y', 'ALL'];
  const DEMO_MONEY_QUOTES = [
    { symbol: 'AAPL', company: 'Apple Inc.', venue: 'NASDAQ', price: 189.37, change: 2.36, changePct: 1.26, open: 187.42, high: 190.15, low: 186.80, vol: '48.2M', pe: '29.40', mkt: '2.89T', hi52: '237.23', lo52: '164.08', avg: '52.1M', yld: '0.52%', ranges: { '1D': 1.26, '1W': 2.10, '1M': -1.40, '3M': 4.80, '6M': 8.20, 'YTD': 12.40, '1Y': 18.60, 'ALL': 42.00 } },
    { symbol: 'NVDA', company: 'NVIDIA', venue: 'NASDAQ', price: 146.13, change: 5.14, changePct: 3.65, open: 143.60, high: 148.00, low: 140.88, vol: '38.21M', pe: '65.37', mkt: '1.79T', hi52: '174.21', lo52: '108.13', avg: '46.8M', yld: '0.03%', ranges: { '1D': 3.65, '1W': 5.20, '1M': 8.10, '3M': -4.40, '6M': 22.50, 'YTD': 31.20, '1Y': 48.00, 'ALL': 120.00 } },
    { symbol: 'TSLA', company: 'Tesla, Inc.', venue: 'NASDAQ', price: 212.08, change: -5.01, changePct: -2.31, open: 216.40, high: 217.12, low: 210.55, vol: '92.4M', pe: '62.10', mkt: '678.4B', hi52: '271.00', lo52: '138.80', avg: '88.2M', yld: '—', ranges: { '1D': -2.31, '1W': -4.10, '1M': 6.20, '3M': 11.40, '6M': -8.50, 'YTD': 3.10, '1Y': -12.40, 'ALL': 35.00 } },
    { symbol: 'MSFT', company: 'Microsoft', venue: 'NASDAQ', price: 418.41, change: 3.61, changePct: 0.87, open: 415.20, high: 419.80, low: 413.05, vol: '18.6M', pe: '35.12', mkt: '3.11T', hi52: '468.35', lo52: '344.79', avg: '21.4M', yld: '0.74%', ranges: { '1D': 0.87, '1W': 1.40, '1M': -0.80, '3M': 3.20, '6M': 6.50, 'YTD': 9.10, '1Y': 14.20, 'ALL': 55.00 } },
    { symbol: 'SPY', company: 'SPDR S&P 500 ETF', venue: 'NYSE', price: 608.24, change: 3.39, changePct: 0.56, open: 605.10, high: 609.40, low: 603.88, vol: '42.7M', pe: '—', mkt: '—', hi52: '612.00', lo52: '492.15', avg: '48.9M', yld: '1.24%', ranges: { '1D': 0.56, '1W': 1.10, '1M': 2.40, '3M': 4.10, '6M': 7.80, 'YTD': 11.20, '1Y': 16.40, 'ALL': 38.00 } },
    { symbol: 'QQQ', company: 'Invesco QQQ Trust', venue: 'NASDAQ', price: 528.40, change: 4.12, changePct: 0.79, open: 524.80, high: 529.15, low: 523.20, vol: '31.2M', pe: '—', mkt: '—', hi52: '540.20', lo52: '410.88', avg: '36.4M', yld: '0.56%', ranges: { '1D': 0.79, '1W': 1.80, '1M': 3.10, '3M': 5.40, '6M': 9.20, 'YTD': 14.60, '1Y': 22.10, 'ALL': 61.00 } },
    { symbol: 'AMD', company: 'AMD', venue: 'NASDAQ', price: 142.55, change: -1.88, changePct: -1.30, open: 144.10, high: 145.02, low: 141.60, vol: '44.8M', pe: '108.40', mkt: '230.6B', hi52: '227.30', lo52: '98.42', avg: '49.1M', yld: '—', ranges: { '1D': -1.30, '1W': -3.20, '1M': 4.50, '3M': -6.10, '6M': 12.40, 'YTD': 8.80, '1Y': -4.20, 'ALL': 28.00 } },
    { symbol: 'AMZN', company: 'Amazon.com, Inc.', venue: 'NASDAQ', price: 214.72, change: 1.48, changePct: 0.69, open: 213.40, high: 215.60, low: 212.15, vol: '36.5M', pe: '42.18', mkt: '2.26T', hi52: '242.52', lo52: '151.61', avg: '39.8M', yld: '—', ranges: { '1D': 0.69, '1W': 1.50, '1M': -2.10, '3M': 6.40, '6M': 10.20, 'YTD': 15.80, '1Y': 24.30, 'ALL': 48.00 } },
    { symbol: 'GOOGL', company: 'Alphabet Inc.', venue: 'NASDAQ', price: 176.28, change: 0.92, changePct: 0.52, open: 175.40, high: 177.05, low: 174.80, vol: '22.1M', pe: '22.40', mkt: '2.17T', hi52: '207.05', lo52: '140.53', avg: '26.4M', yld: '0.44%', ranges: { '1D': 0.52, '1W': 0.90, '1M': 2.80, '3M': -1.20, '6M': 5.60, 'YTD': 9.40, '1Y': 18.10, 'ALL': 33.00 } },
    { symbol: 'SMH', company: 'VanEck Semi ETF', venue: 'NASDAQ', price: 248.16, change: 5.62, changePct: 2.32, open: 243.40, high: 249.10, low: 242.88, vol: '6.8M', pe: '—', mkt: '—', hi52: '283.40', lo52: '170.12', avg: '7.4M', yld: '0.38%', ranges: { '1D': 2.32, '1W': 3.40, '1M': 6.10, '3M': -2.80, '6M': 18.40, 'YTD': 26.10, '1Y': 41.20, 'ALL': 88.00 } }
  ];
  const outstanding = { AAPL: 15300000000, NVDA: 24400000000, TSLA: 3220000000, MSFT: 7430000000, AMD: 1620000000, AMZN: 10500000000, GOOGL: 12300000000 };
  DEMO_MONEY_QUOTES.forEach(quote => { quote.sharesOutstanding = outstanding[quote.symbol] || null; });
  const DEMO_MONEY_PAPER = {
    cash: 79319.64,
    holdings: {
      NVDA: { shares: 100, avg: 138 },
      MSFT: { shares: 62, avg: 410.25 },
      QQQ: { shares: 52, avg: 490 }
    }
  };
  DEMO_MONEY_PAPER.equity = DEMO_MONEY_PAPER.cash + Object.entries(DEMO_MONEY_PAPER.holdings).reduce((total, [symbol, holding]) => total + holding.shares * moneyQuote(symbol).price, 0);
  state.moneyPositions.forEach(position => { const holding = DEMO_MONEY_PAPER.holdings[position.symbol]; if (holding) position.allocation = holding.shares + ' sh · ' + moneyUsd(holding.shares * moneyQuote(position.symbol).price); });
  const DEMO_MONEY_NEWS = [
    { image: 'assets/generated/news-chips.webp', source: 'Reuters', time: '1h ago', headline: 'Chip foundries stay bid as the night session leans on AI supply' },
    { image: 'assets/generated/news-markets.webp', source: 'Bloomberg', time: '2h ago', headline: 'City lights track a quiet green close across the major indexes' },
    { image: 'assets/generated/news-ev.webp', source: 'CNBC', time: '4h ago', headline: 'Charging networks draw a cool bid after the evening demand print' }
  ];
  const DEMO_MONEY_BUDGET = {
    month: 'November',
    income: 3200,
    categories: [
      { name: 'Rent', spent: 1450, budget: 1450 },
      { name: 'Food', spent: 620, budget: 700 },
      { name: 'Transit', spent: 90, budget: 150 },
      { name: 'School', spent: 280, budget: 400 },
      { name: 'Training', spent: 210, budget: 250 },
      { name: 'Software', spent: 48, budget: 80 },
      { name: 'Buffer', spent: 0, budget: 170 }
    ],
    months: [
      { label: 'Jun', spent: 2860 },
      { label: 'Jul', spent: 3010 },
      { label: 'Aug', spent: 2740 },
      { label: 'Sep', spent: 3120 },
      { label: 'Oct', spent: 2950 },
      { label: 'Nov', spent: 2698 }
    ]
  };

  function moneyWrap(className, text) {
    const node = el('span', className);
    node.appendChild(el('span', '', text));
    return node;
  }

  function moneyUsd(value, signed) {
    const n = Number(value);
    const abs = Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if (signed) return (n > 0 ? '+' : n < 0 ? '−' : '') + '$' + abs;
    return (n < 0 ? '−' : '') + '$' + abs;
  }

  function moneyPct(value) {
    const n = Number(value);
    const sign = n > 0 ? '+' : n < 0 ? '−' : '';
    return sign + Math.abs(n).toFixed(2) + '%';
  }

  function moneyUpClass(value) {
    return Number(value) < 0 ? 'is-down' : 'is-up';
  }

  function moneyPaneName() {
    const search = window.location && window.location.search ? window.location.search : '';
    const raw = String(new URLSearchParams(search).get('money') || 'stocks').toLowerCase();
    if (raw === 'budget') return 'budget';
    if (raw === 'paper' || raw === 'papertrade') return 'paper';
    return 'stocks';
  }

  function moneyQuote(symbol) {
    return DEMO_MONEY_QUOTES.find((item) => item.symbol === symbol) || DEMO_MONEY_QUOTES[1];
  }

  function moneyTickLabel(ts, range) {
    const date = new Date(ts * 1000);
    const zone = 'America/New_York';
    if (range === '1D') return new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit', hour12: false, timeZone: zone }).format(date) + ' ET';
    if (range === '1W' || range === '1M') return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: zone }).format(date);
    if (range === 'ALL') return new Intl.DateTimeFormat('en-US', { month: 'short', year: '2-digit', timeZone: zone }).format(date);
    return new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: zone }).format(date);
  }

  // Last regular US session on or before today (weekends roll back to Friday), as a UTC date.
  function moneySessionDay() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short' }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t).value;
    const d = new Date(Date.UTC(Number(get('year')), Number(get('month')) - 1, Number(get('day'))));
    const back = { Sat: 1, Sun: 2 }[get('weekday')] || 0;
    d.setUTCDate(d.getUTCDate() - back);
    return d;
  }

  function moneySessionLabel() {
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(moneySessionDay());
  }

  function demoMoneyTimes(range) {
    if (range === '1D') {
      const day = moneySessionDay();
      const start = Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), 14, 30, 0);
      const out = [];
      for (let i = 0; i < 79; i += 1) out.push((start + i * 5 * 60 * 1000) / 1000);
      return out;
    }
    if (range === '1W') {
      const out = [];
      const cursor = new Date(DEMO_MONEY_ASOF);
      const days = [];
      while (days.length < 5) {
        const dow = cursor.getUTCDay();
        if (dow !== 0 && dow !== 6) days.push(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth(), cursor.getUTCDate()));
        cursor.setUTCDate(cursor.getUTCDate() - 1);
      }
      days.reverse().forEach((day) => {
        const open = day + 14.5 * 3600 * 1000;
        for (let i = 0; i < 14; i += 1) out.push(Math.floor((open + i * 30 * 60 * 1000) / 1000));
      });
      return out;
    }
    const count = range === '1M' ? 22 : range === '3M' ? 66 : range === '6M' ? 130 : range === 'YTD' ? 230 : range === '1Y' ? 252 : 520;
    const out = [];
    const cursor = new Date(DEMO_MONEY_ASOF);
    while (out.length < count) {
      const dow = cursor.getUTCDay();
      if (dow !== 0 && dow !== 6) out.push(Math.floor(cursor.getTime() / 1000));
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    }
    return out.reverse();
  }

  function demoMoneyTicks(times, range) {
    if (range === '1D') return [times[0], times[30], times[times.length - 1]];
    const seen = new Set();
    const ticks = [];
    times.forEach((ts) => {
      const label = moneyTickLabel(ts, range);
      if (seen.has(label)) return;
      seen.add(label);
      ticks.push(ts);
    });
    if (ticks.length <= 7) return ticks.filter((_, index) => index > 0 && index < ticks.length - 1).length >= 3
      ? ticks.filter((_, index) => index > 0 && index < ticks.length - 1)
      : ticks;
    const step = Math.ceil(ticks.length / 6);
    const picked = ticks.filter((_, index) => index % step === 0);
    return picked.length > 3 ? picked.slice(1, -1) : picked;
  }

  function demoMoneySeries(quote, range) {
    const pct = quote.ranges && quote.ranges[range] != null ? quote.ranges[range] : quote.changePct;
    const end = quote.price;
    const start = range === '1D' ? quote.open : end / (1 + pct / 100);
    const times = demoMoneyTimes(range);
    const values = times.map((_, index) => {
      if (index === times.length - 1) return end;
      const t = times.length === 1 ? 1 : index / (times.length - 1);
      const seed = Array.from(quote.symbol).reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
      const wave = Math.sin(index / (2.3 + seed % 13 / 10) + seed % 7) * 0.35 + Math.sin(index / (5 + seed % 19 / 10) + seed % 11) * 0.2 + Math.sin(index / (1.4 + seed % 9 / 10)) * 0.12;
      const drift = start + (end - start) * t;
      return Math.round((drift + end * 0.008 * wave * (1 - t * 0.15)) * 100) / 100;
    });
    if (range === '1D' && values.length > 1) {
      const last = values.length - 1;
      const step = Math.max(0.01, Math.abs(end) * 0.0003);
      values[last - 1] = Math.round((end + (quote.changePct >= 0 ? -step : step)) * 100) / 100;
    }
    const prevClose = range === '1D' ? Math.round((end - quote.change) * 100) / 100 : values[0];
    return { times, values, prevClose, pct, ticks: demoMoneyTicks(times, range) };
  }

  function moneySparkline(values, up) {
    const slice = values.slice();
    const w = 56;
    const h = 24;
    const pad = 2;
    const min = Math.min.apply(null, slice);
    const max = Math.max.apply(null, slice);
    const span = max - min || 1;
    const pts = slice.map((value, index) => {
      const x = pad + (index / (slice.length - 1)) * (w - pad * 2);
      const y = h - pad - ((value - min) / span) * (h - pad * 2);
      return x.toFixed(1) + ',' + y.toFixed(1);
    }).join(' ');
    const svg = svgEl('svg', {
      class: 'money-spark',
      viewBox: '0 0 56 24',
      width: '56',
      height: '24',
      'aria-hidden': 'true'
    });
    svg.appendChild(svgEl('polyline', {
      points: pts,
      fill: 'none',
      stroke: up ? '#30D158' : '#FF453A',
      'stroke-width': '1.5',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    }));
    return svg;
  }

  function moneyWatchRow(quote, selected) {
    const row = el('button', selected ? 'money-row is-selected' : 'money-row');
    row.type = 'button';
    row.setAttribute('aria-pressed', selected ? 'true' : 'false');
    row.setAttribute('aria-label', quote.symbol + ' ' + quote.price.toFixed(2) + ' ' + moneyPct(quote.changePct));
    const copy = el('span', 'money-copy');
    copy.append(el('span', 'money-symbol', quote.symbol), el('span', 'money-company', quote.company));
    const series = demoMoneySeries(quote, '1D');
    const quoteCol = el('span', 'money-quote');
    quoteCol.append(
      moneyWrap('money-last', quote.price.toFixed(2)),
      moneyWrap('money-change-pill ' + moneyUpClass(quote.changePct), moneyPct(quote.changePct))
    );
    row.append(copy, moneySparkline(series.values, quote.changePct >= 0), quoteCol);
    row.addEventListener('click', () => {
      state.moneySymbol = quote.symbol;
      renderMoneyPanel();
    });
    return row;
  }

  function moneyRangeControl(quote) {
    const control = el('div', 'money-range');
    control.setAttribute('role', 'group');
    control.setAttribute('aria-label', 'Chart range');
    DEMO_MONEY_RANGES.forEach((id) => {
      const button = el('button', state.moneyRange === id ? 'money-range-btn is-active' : 'money-range-btn');
      button.type = 'button';
      button.dataset.testid = 'money-range-' + id.toLowerCase();
      button.setAttribute('aria-pressed', state.moneyRange === id ? 'true' : 'false');
      button.appendChild(moneyWrap('money-range-label', id));
      button.addEventListener('click', () => {
        state.moneyRange = id;
        renderMoneyPanel();
      });
      control.appendChild(button);
    });
    return control;
  }

  function moneyStat(label, value) {
    const cell = el('div', 'money-stat');
    cell.append(el('span', 'money-stat-label', label), el('span', 'money-stat-value', value));
    return cell;
  }

  function moneyPair(label, value, valueClass) {
    const row = el('button', 'money-pair');
    row.type = 'button';
    const left = el('span', 'money-pair-label');
    left.appendChild(el('span', '', label));
    const right = el('span', valueClass ? 'money-pair-value ' + valueClass : 'money-pair-value');
    right.appendChild(el('span', '', value));
    row.append(left, right);
    return row;
  }

  function moneyCard(title, className) {
    const card = el('section', 'money-card' + (className ? ' ' + className : ''));
    card.appendChild(el('h2', 'money-card-title', title));
    return card;
  }

  function moneyStocksPane() {
    const pane = el('div', 'money-pane money-stocks');
    pane.setAttribute('data-money-pane', 'stocks');
    const query = String(state.moneyQuery || '').trim().toLowerCase();
    const visible = DEMO_MONEY_QUOTES.filter((quote) => {
      if (!query) return true;
      return (quote.symbol + ' ' + quote.company).toLowerCase().includes(query);
    });
    const selected = moneyQuote(state.moneySymbol);
    const range = DEMO_MONEY_RANGES.includes(state.moneyRange) ? state.moneyRange : '1D';
    const series = demoMoneySeries(selected, range);
    const holding = DEMO_MONEY_PAPER.holdings[selected.symbol];

    const watch = el('div', 'money-watch');
    const search = el('input', 'money-search');
    search.type = 'search';
    search.placeholder = 'Search';
    search.setAttribute('aria-label', 'Search watchlist');
    search.value = state.moneyQuery || '';
    search.addEventListener('input', () => {
      state.moneyQuery = search.value;
      renderMoneyPanel();
      const next = document.querySelector('#panel-money .money-search');
      if (next) {
        next.focus();
        const pos = next.value.length;
        if (next.setSelectionRange) next.setSelectionRange(pos, pos);
      }
    });
    const list = el('div', 'money-watch-list');
    if (!visible.length) {
      const empty = el('button', 'money-row money-empty');
      empty.type = 'button';
      empty.appendChild(moneyWrap('money-company', 'No matches'));
      list.appendChild(empty);
    } else {
      visible.forEach((quote) => list.appendChild(moneyWatchRow(quote, quote.symbol === selected.symbol)));
    }
    watch.append(search, list);

    const main = el('div', 'money-main');
    const head = el('div', 'money-head');
    const id = el('div', 'money-id');
    id.append(moneyWrap('money-id-symbol', selected.symbol), moneyWrap('money-id-company', selected.company));
    head.append(id, el('p', 'money-venue', selected.venue + ' · USD · ' + moneySessionLabel()));
    const changeAbs = range === '1D' ? selected.change : selected.price - selected.price / (1 + series.pct / 100);
    const priceRow = el('div', 'money-price-row');
    priceRow.append(
      moneyWrap('money-price', selected.price.toFixed(2)),
      moneyWrap('money-price-change ' + moneyUpClass(series.pct), moneyUsd(changeAbs, true) + ' (' + moneyPct(series.pct) + ')')
    );
    const slot = el('div', 'money-chart-slot');
    const chart = el('div', 'money-chart');
    chart.setAttribute('data-chart', 'price');
    chart.dataset.symbol = selected.symbol;
    chart.dataset.range = range;
    slot.appendChild(chart);
    const stats = el('div', 'money-stats');
    const intraday = demoMoneySeries(selected, '1D').values;
    [
      ['Open', intraday[0].toFixed(2)],
      ['High', Math.max(...intraday).toFixed(2)],
      ['Low', Math.min(...intraday).toFixed(2)],
      ['Vol', selected.vol],
      ['P/E', selected.pe],
      ['Mkt Cap', selected.sharesOutstanding ? (selected.price * selected.sharesOutstanding / 1e12).toFixed(2) + 'T' : '—'],
      ['52W H', selected.hi52],
      ['52W L', selected.lo52],
      ['Avg Vol', selected.avg],
      ['Yield', selected.yld]
    ].forEach(([label, value]) => stats.appendChild(moneyStat(label, value)));
    main.append(head, priceRow, moneyRangeControl(selected), slot, stats);

    const rail = el('div', 'money-rail');
    const position = moneyCard('Paper position', 'money-position');
    const rows = el('div', 'money-position-rows');
    if (holding) {
      const market = holding.shares * selected.price;
      const pnl = market - holding.shares * holding.avg;
      const pnlPct = ((selected.price - holding.avg) / holding.avg) * 100;
      rows.append(
        moneyPair('Shares', holding.shares.toLocaleString('en-US')),
        moneyPair('Avg cost', moneyUsd(holding.avg)),
        moneyPair('Market value', moneyUsd(market)),
        moneyPair('P&L', moneyUsd(pnl, true) + ' (' + moneyPct(pnlPct) + ')', moneyUpClass(pnl))
      );
    } else {
      rows.append(
        moneyPair('Shares', '—'),
        moneyPair('Avg cost', '—'),
        moneyPair('Market value', '—'),
        moneyPair('P&L', 'No paper position')
      );
    }
    position.appendChild(rows);
    const news = moneyCard('News', 'money-news');
    const newsList = el('div', 'money-news-list');
    DEMO_MONEY_NEWS.forEach((item) => {
      const button = el('button', 'money-news-item');
      button.type = 'button';
      button.setAttribute('aria-label', item.source + ', ' + item.headline);
      const img = el('img', 'money-news-img');
      img.setAttribute('src', item.image);
      img.setAttribute('alt', '');
      img.width = 64;
      img.height = 64;
      const copy = el('span', 'money-news-copy');
      copy.append(el('span', 'money-source', item.source + ' · ' + item.time), el('span', 'money-headline', item.headline));
      button.append(img, copy);
      newsList.appendChild(button);
    });
    news.appendChild(newsList);
    rail.append(position, news);
    pane.append(watch, main, rail);
    return pane;
  }

  function moneyBudgetPane() {
    const pane = el('div', 'money-pane money-budget');
    pane.setAttribute('data-money-pane', 'budget');
    const spent = DEMO_MONEY_BUDGET.categories.reduce((sum, cat) => sum + cat.spent, 0);
    const listCard = moneyCard(DEMO_MONEY_BUDGET.month, 'money-budget-list-card');
    listCard.appendChild(el('p', 'money-budget-assigned', 'Assigned ' + moneyUsd(DEMO_MONEY_BUDGET.income) + ' · Spent ' + moneyUsd(spent)));
    const list = el('div', 'money-budget-list');
    DEMO_MONEY_BUDGET.categories.forEach((cat) => {
      const row = el('button', 'money-budget-row');
      row.type = 'button';
      const name = el('span', 'money-budget-name');
      name.appendChild(el('span', '', cat.name));
      const track = el('span', 'money-budget-track');
      const pct = cat.budget ? Math.max(0, Math.min(100, (cat.spent / cat.budget) * 100)) : 0;
      const fill = el('span', 'money-budget-fill ' + (cat.spent > cat.budget ? 'is-down' : 'is-up'));
      fill.style.width = pct + '%';
      track.appendChild(fill);
      const nums = el('span', 'money-budget-nums');
      nums.appendChild(el('span', '', moneyUsd(cat.spent) + ' / ' + moneyUsd(cat.budget)));
      row.append(name, track, nums);
      list.appendChild(row);
    });
    listCard.appendChild(list);
    const chartCard = moneyCard('Monthly spend', 'money-budget-chart-card');
    const host = el('div', 'money-chart');
    host.setAttribute('data-chart', 'budget');
    chartCard.appendChild(host);
    pane.append(listCard, chartCard);
    return pane;
  }

  function moneyPaperPane() {
    const pane = el('div', 'money-pane money-paper');
    pane.setAttribute('data-money-pane', 'paper');
    const head = el('div', 'money-paper-head');
    head.append(
      el('h2', 'money-card-title', 'Paper account'),
      el('p', 'money-paper-equity', moneyUsd(DEMO_MONEY_PAPER.equity)),
      el('p', 'money-paper-cash', 'Cash ' + moneyUsd(DEMO_MONEY_PAPER.cash) + ' · Paper account')
    );
    const table = el('div', 'money-paper-table');
    const header = el('div', 'money-paper-header');
    ['Symbol', 'Shares', 'Avg', 'Last', 'Market value', 'P&L'].forEach((label) => {
      header.appendChild(moneyWrap('money-paper-h', label));
    });
    table.appendChild(header);
    const body = el('div', 'money-paper-body');
    Object.keys(DEMO_MONEY_PAPER.holdings).forEach((symbol) => {
      const holding = DEMO_MONEY_PAPER.holdings[symbol];
      const quote = moneyQuote(symbol);
      const market = holding.shares * quote.price;
      const pnl = market - holding.shares * holding.avg;
      const row = el('button', 'money-paper-row');
      row.type = 'button';
      [symbol, String(holding.shares), moneyUsd(holding.avg), quote.price.toFixed(2), moneyUsd(market), moneyUsd(pnl, true)].forEach((value, index) => {
        const cell = el('span', index === 5 ? 'money-paper-cell ' + moneyUpClass(pnl) : 'money-paper-cell');
        cell.appendChild(el('span', '', value));
        row.appendChild(cell);
      });
      row.addEventListener('click', () => {
        state.moneySymbol = symbol;
        renderMoneyPanel();
      });
      body.appendChild(row);
    });
    body.appendChild(moneyPair('Cash', moneyUsd(DEMO_MONEY_PAPER.cash)));
    table.appendChild(body);
    const chartCard = moneyCard('P&L', 'money-pnl');
    const host = el('div', 'money-chart');
    host.setAttribute('data-chart', 'pnl');
    host.appendChild(buildMoneyEquitySvg());
    chartCard.appendChild(host);
    pane.append(head, table, chartCard);
    return pane;
  }

  function mountMoneyCharts(root) {
    if (!window.VetaCharts || !root) return;
    root.querySelectorAll('[data-chart="price"]').forEach((host) => {
      const quote = moneyQuote(host.dataset.symbol || state.moneySymbol);
      const range = host.dataset.range || state.moneyRange || '1D';
      const series = demoMoneySeries(quote, range);
      if (typeof window.VetaCharts.mountPrice !== 'function') return;
      window.VetaCharts.mountPrice(host, {
        label: quote.symbol + ' price',
        times: series.times,
        values: series.values,
        prevClose: series.prevClose,
        ticks: series.ticks,
        accent: series.pct < 0 ? '#FF453A' : '#30D158',
        digits: 2,
        tickLabel: (ts) => moneyTickLabel(ts, range)
      });
    });
    root.querySelectorAll('[data-chart="budget"]').forEach((host) => {
      window.VetaCharts.mountBar(host, {
        label: 'Monthly spend',
        unit: 'USD',
        labels: DEMO_MONEY_BUDGET.months.map((month) => month.label),
        values: DEMO_MONEY_BUDGET.months.map((month) => month.spent),
        accent: '#30D158',
        ticks: [0, 1000, 2000, 3000, 4000],
        highlightIndex: DEMO_MONEY_BUDGET.months.length - 1,
        fill: true
      });
    });
    root.querySelectorAll('[data-chart="pnl"]').forEach((host) => {
      window.VetaCharts.mountLine(host, {
        svg: true,
        label: 'Paper equity',
        unit: 'USD',
        labels: MONEY_EQUITY_SERIES.map((point) => point.label),
        values: MONEY_EQUITY_SERIES.map((point) => point.equity),
        accent: '#30D158',
        fillColor: 'rgba(48,209,88,0.18)',
        digits: 0,
        fill: true,
        nice: true
      });
      const svg = host.querySelector('svg');
      if (svg) svg.id = 'money-equity-svg';
    });
  }

  function renderMoneyPanel() {
    const panel = document.getElementById('panel-money');
    if (!panel) return;
    const pane = moneyPaneName();
    const shell = el('div', 'veta-pillar-shell money-shell');
    shell.dataset.pane = pane;
    const stocks = moneyStocksPane();
    const budget = moneyBudgetPane();
    const paper = moneyPaperPane();
    stocks.hidden = pane !== 'stocks';
    budget.hidden = pane !== 'budget';
    paper.hidden = pane !== 'paper';
    shell.append(stocks, budget, paper);
    panel.replaceChildren(shell);
    mountMoneyCharts(shell);
    if (!isRenderingAll) dispatchDomainsRendered('money');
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
      paperAccount: { equity: DEMO_MONEY_PAPER.equity, cash: DEMO_MONEY_PAPER.cash, holdings: Object.keys(DEMO_MONEY_PAPER.holdings).length },
      moneyFilter: state.moneyFilter,
      fitnessMacros: { ...state.fitnessMacros },
      hevyState: { ...state.hevyState },
      lifeTasks: cloneList(state.lifeTasks),
      routineAnchors: cloneList(state.routineAnchors),
      schoolDueItems: cloneList(state.schoolDueItems),
      schoolBoardExtras: cloneList(state.schoolBoardExtras || []),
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
    if (Array.isArray(snap.schoolBoardExtras)) state.schoolBoardExtras = cloneList(snap.schoolBoardExtras);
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
      paperAccount: { equity: DEMO_MONEY_PAPER.equity, cash: DEMO_MONEY_PAPER.cash, holdings: Object.keys(DEMO_MONEY_PAPER.holdings).length },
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

  if (!window.__fitnessPaneBound) {
    window.__fitnessPaneBound = true;
    window.addEventListener('veta:station-pane', (event) => {
      if (!event || !event.detail || event.detail.id !== 'fitness') return;
      const panel = document.getElementById('panel-fitness');
      if (panel) mountFitnessCharts(panel);
    });
  }

  if (!window.__moneyPaneBound) {
    window.__moneyPaneBound = true;
    window.addEventListener('veta:station-pane', (event) => {
      if (!event || !event.detail || event.detail.id !== 'money') return;
      const panel = document.getElementById('panel-money');
      if (panel) mountMoneyCharts(panel);
    });
    window.addEventListener('veta:domain-change', (event) => {
      if (!event || !event.detail || event.detail.domain !== 'money') return;
      const panel = document.getElementById('panel-money');
      if (!panel) return;
      const needsMount = Array.from(panel.querySelectorAll('[data-chart]')).some((host) => !host.querySelector('.chart-frame'));
      if (needsMount) {
        requestAnimationFrame(() => mountMoneyCharts(panel));
      }
    });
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
