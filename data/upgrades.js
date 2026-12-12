// data/upgrades.js — 6 Jalur Modifikasi PMKR (Stage 1–3) + Cat Gratis
window.JEEK_UPGRADES = [
  {
    id: "induction",
    name: "Induksi & Intercooler",
    pmkrTopic: "Sistem Pemasukan & Turbocharger",
    visualTag: "intercooler",
    visualDesc: "Front-Mount Intercooler (FMIC) & piping aluminium",
    stages: [
      { stage: 1, title: "Open Air Filter & Cold Pipe", cost: 150, power: 25, weight: -5, grip: 0 },
      { stage: 2, title: "Front-Mount Intercooler (FMIC)", cost: 280, power: 55, weight: 6, grip: 0 },
      { stage: 3, title: "Big Turbo Kit + High-Flow FMIC", cost: 450, power: 115, weight: 10, grip: 0 }
    ]
  },
  {
    id: "engine_cooling",
    name: "Intake & Hood Scoop",
    pmkrTopic: "Sistem Pendinginan & Ventilasi Mesin",
    visualTag: "hoodScoop",
    visualDesc: "Carbon Hood Scoop & ram-air duct",
    stages: [
      { stage: 1, title: "High-Flow Radiator & Thermostat", cost: 120, power: 18, weight: -4, grip: 0 },
      { stage: 2, title: "Vented Hood Scoop (Ram-Air)", cost: 240, power: 40, weight: -12, grip: 1 },
      { stage: 3, title: "Forged Internals + Carbon Hood", cost: 400, power: 85, weight: -28, grip: 2 }
    ]
  },
  {
    id: "exhaust",
    name: "Knalpot Racing",
    pmkrTopic: "Sistem Pembuangan Gas (Exhaust)",
    visualTag: "exhaust",
    visualDesc: "Titanium Muffler Tip + efek api knalpot (backfire)",
    stages: [
      { stage: 1, title: "Cat-Back Sport Exhaust", cost: 130, power: 20, weight: -8, grip: 0 },
      { stage: 2, title: "Downpipe + Resonator Delete", cost: 240, power: 45, weight: -15, grip: 0 },
      { stage: 3, title: "Full Titanium Straight-Pipe", cost: 380, power: 80, weight: -24, grip: 0 }
    ]
  },
  {
    id: "ecu_fuel",
    name: "Remap ECU & Bahan Bakar",
    pmkrTopic: "Sistem EFI, Pengapian & EMS",
    visualTag: "ecu",
    visualDesc: "Timing pengapian & AFR optimal (Launch Control)",
    stages: [
      { stage: 1, title: "Stage 1 Piggyback & Iridium Plugs", cost: 150, power: 30, weight: 0, grip: 1 },
      { stage: 2, title: "High-Flow Injector & Fuel Pump", cost: 280, power: 65, weight: 0, grip: 2 },
      { stage: 3, title: "Standalone ECU + Anti-Lag Map", cost: 450, power: 120, weight: -2, grip: 4 }
    ]
  },
  {
    id: "wheels_tires",
    name: "Velg & Ban Drag",
    pmkrTopic: "Sistem Roda, Ban & Traksi",
    visualTag: "wheels",
    visualDesc: "Velg Forged TE37-style Bronze/Gold + ban semi-slick",
    stages: [
      { stage: 1, title: "Alloy Sport Wheels + UHP Tires", cost: 140, power: 0, weight: -14, grip: 8 },
      { stage: 2, title: "Forged JDM 6-Spoke + Semi-Slick", cost: 260, power: 0, weight: -26, grip: 16 },
      { stage: 3, title: "Ultra-Light Drag Spec + Drag Radial", cost: 400, power: 0, weight: -38, grip: 26 }
    ]
  },
  {
    id: "aero_wing",
    name: "GT Wing & Weight Reduction",
    pmkrTopic: "Aerodinamika & Struktur Bodi",
    visualTag: "gtWing",
    visualDesc: "Carbon GT Wing belakang + body strip",
    stages: [
      { stage: 1, title: "Front Lip & Rear Diffuser", cost: 120, power: 0, weight: -18, grip: 5 },
      { stage: 2, title: "Carbon GT Wing + Bucket Seat", cost: 240, power: 0, weight: -45, grip: 11 },
      { stage: 3, title: "Full Aero Kit + Rollcage Carbon", cost: 380, power: 0, weight: -85, grip: 18 }
    ]
  }
];

window.JEEK_PAINTS = [
  { name: "Championship White", hex: "#f8fafc" },
  { name: "Midnight Pearl", hex: "#1e293b" },
  { name: "Tokyo Crimson", hex: "#dc2626" },
  { name: "Bayside Blue", hex: "#2563eb" },
  { name: "Spoon Yellow", hex: "#eab308" },
  { name: "Takata Green", hex: "#16a34a" },
  { name: "Gunmetal Grey", hex: "#64748b" },
  { name: "Sunset Orange", hex: "#ea580c" }
];

window.calcJeekStats = function (car, mods = {}) {
  let power = car.basePower;
  let weight = car.baseWeight;
  let grip = car.baseGrip;
  let totalStage = 0;

  window.JEEK_UPGRADES.forEach((upg) => {
    const stage = mods[upg.id] || 0;
    totalStage += stage;
    for (let s = 0; s < stage; s++) {
      power += upg.stages[s].power;
      weight += upg.stages[s].weight;
      grip += upg.stages[s].grip;
    }
  });

  return {
    power,
    weight: Math.max(700, weight),
    grip: Math.min(100, grip),
    totalStage
  };
};
