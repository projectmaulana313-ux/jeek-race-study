// js/car_renderer_2d.js — Renderer 2D Realistis HD (Metallic Shading, Glass Reflection, Multi-Spoke Wheels + Brembo Caliper, Dynamic Mods)
(function () {
  function shadeColor(hex, percent) {
    const num = parseInt(hex.replace("#", ""), 16);
    const r = Math.min(255, Math.max(0, (num >> 16) + percent));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + percent));
    const b = Math.min(255, Math.max(0, (num & 0x0000ff) + percent));
    return `rgb(${r},${g},${b})`;
  }

  function getBodyProfile(style) {
    switch (style) {
      case "hatchback-86":
        return {
          lower: [[44,136],[40,118],[50,94],[118,58],[242,56],[308,86],[404,96],[414,116],[408,136]],
          cabin: [[124,62],[236,61],[296,86],[94,86]],
          wheelX: [118, 336],
          wheelY: 138,
          wheelR: 31,
          headlight: [396, 98, 16, 8],
          taillight: [43, 102, 14, 14],
          twoToneY: 118
        };
      case "hot-hatch":
        return {
          lower: [[66,136],[60,114],[74,78],[112,52],[242,50],[310,82],[386,92],[396,118],[390,136]],
          cabin: [[118,57],[236,56],[296,83],[92,83]],
          wheelX: [130, 326],
          wheelY: 138,
          wheelR: 32,
          headlight: [374, 96, 20, 10],
          taillight: [63, 94, 14, 12],
          carbonRoof: true
        };
      case "coupe-gt":
        return {
          lower: [[42,136],[38,116],[54,94],[126,62],[226,60],[298,86],[406,96],[418,118],[410,136]],
          cabin: [[132,66],[222,65],[286,87],[106,87]],
          wheelX: [116, 338],
          wheelY: 138,
          wheelR: 32,
          headlight: [390, 98, 22, 10],
          taillight: [42, 104, 16, 12],
          stockWing: "supra"
        };
      case "sedan-evo":
        return {
          lower: [[38,136],[36,114],[46,90],[108,86],[140,54],[260,54],[318,86],[406,92],[416,118],[410,136]],
          cabin: [[146,59],[254,59],[306,86],[120,86]],
          wheelX: [118, 342],
          wheelY: 138,
          wheelR: 32,
          headlight: [392, 95, 20, 10],
          taillight: [40, 94, 16, 12],
          stockWing: "evo"
        };
      case "coupe-eclipse":
        return {
          lower: [[42,136],[40,114],[62,90],[136,64],[244,62],[312,86],[406,98],[416,118],[410,136]],
          cabin: [[142,68],[238,67],[298,87],[112,87]],
          wheelX: [118, 340],
          wheelY: 138,
          wheelR: 31,
          headlight: [388, 100, 22, 9],
          taillight: [44, 102, 18, 11],
          stockWing: "hoop"
        };
      case "suv-pajero":
      default:
        return {
          lower: [[44,132],[42,102],[50,64],[96,38],[278,38],[332,74],[408,82],[416,112],[410,132]],
          cabin: [[102,45],[270,45],[318,75],[78,75]],
          wheelX: [120, 340],
          wheelY: 136,
          wheelR: 37,
          headlight: [392, 86, 22, 11],
          taillight: [44, 82, 14, 24],
          roofRails: true
        };
    }
  }

  function drawRealisticCar2D(ctx, car, mods = {}, paintHex = null, opts = {}) {
    const color = paintHex || car.defaultColor || "#dc2626";
    const profile = getBodyProfile(car.bodyStyle);
    const wheelAngle = opts.wheelAngle || 0;
    const scale = opts.scale || 1;
    const x = opts.x || 0;
    const y = opts.y || 0;
    const showFloorShadow = opts.showFloorShadow !== false;
    const nightMode = opts.nightMode !== false;
    const braking = !!opts.braking;
    const showHeadlightBeam = !!opts.showHeadlightBeam && nightMode;

    const hasIntercooler = (mods.induction || 0) >= 2;
    const hasHoodScoop = (mods.engine_cooling || 0) >= 2;
    const hasCarbonHood = (mods.engine_cooling || 0) >= 3;
    const hasExhaust = (mods.exhaust || 0) >= 1;
    const wheelStage = mods.wheels_tires || 0;
    const hasLip = (mods.aero_wing || 0) >= 1;
    const hasGtWing = (mods.aero_wing || 0) >= 2;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    if (showFloorShadow) {
      const shGrad = ctx.createRadialGradient(228, 168, 30, 228, 168, 200);
      shGrad.addColorStop(0, "rgba(0,0,0,0.82)");
      shGrad.addColorStop(0.65, "rgba(0,0,0,0.35)");
      shGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = shGrad;
      ctx.beginPath();
      ctx.ellipse(228, 168, 205, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (showHeadlightBeam) {
      const [hx, hy, hw, hh] = profile.headlight;
      const beam = ctx.createLinearGradient(hx + hw, hy + hh / 2, hx + 220, hy + 28);
      beam.addColorStop(0, "rgba(254, 249, 195, 0.72)");
      beam.addColorStop(0.5, "rgba(186, 230, 253, 0.22)");
      beam.addColorStop(1, "rgba(186, 230, 253, 0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(hx + hw, hy);
      ctx.lineTo(hx + 220, hy - 22);
      ctx.lineTo(hx + 220, hy + 44);
      ctx.lineTo(hx + hw, hy + hh);
      ctx.closePath();
      ctx.fill();
    }

    if (hasGtWing) {
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(54, 54, 6, 40);
      ctx.fillRect(66, 54, 5, 40);
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(28, 46, 54, 10, 3);
      ctx.fill();
      ctx.stroke();
    } else if (profile.stockWing === "evo") {
      ctx.fillStyle = color;
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.5;
      ctx.fillRect(46, 62, 8, 30);
      ctx.fillRect(38, 58, 34, 8);
      ctx.strokeRect(38, 58, 34, 8);
    } else if (profile.stockWing === "supra" || profile.stockWing === "hoop") {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(46, 94);
      ctx.quadraticCurveTo(50, 74, 72, 76);
      ctx.lineTo(84, 82);
      ctx.lineTo(66, 86);
      ctx.closePath();
      ctx.fill();
    }

    if (hasExhaust) {
      const exGrad = ctx.createLinearGradient(22, 128, 48, 128);
      exGrad.addColorStop(0, "#38bdf8");
      exGrad.addColorStop(0.35, "#818cf8");
      exGrad.addColorStop(1, "#94a3b8");
      ctx.fillStyle = exGrad;
      ctx.beginPath();
      ctx.roundRect(22, 126, 28, 10, 3);
      ctx.fill();
      ctx.fillStyle = "#09090b";
      ctx.fillRect(21, 128, 4, 6);
    }

    ctx.save();
    ctx.beginPath();
    profile.lower.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.closePath();

    const bodyGrad = ctx.createLinearGradient(0, 42, 0, 140);
    bodyGrad.addColorStop(0, shadeColor(color, 42));
    bodyGrad.addColorStop(0.28, color);
    bodyGrad.addColorStop(0.55, shadeColor(color, 18));
    bodyGrad.addColorStop(0.75, shadeColor(color, -28));
    bodyGrad.addColorStop(1, shadeColor(color, -60));
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.clip();

    if (profile.twoToneY) {
      ctx.fillStyle = "#111827";
      ctx.fillRect(0, profile.twoToneY, 460, 40);
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(0, profile.twoToneY - 2, 460, 2);
    }
    if (profile.carbonRoof) {
      ctx.fillStyle = "#18181b";
      ctx.fillRect(104, 46, 148, 10);
    }
    if (hasCarbonHood) {
      ctx.fillStyle = "#18181b";
      ctx.fillRect(306, 78, 114, 24);
    }

    const specGrad = ctx.createLinearGradient(50, 86, 400, 96);
    specGrad.addColorStop(0, "rgba(255,255,255,0.05)");
    specGrad.addColorStop(0.35, "rgba(255,255,255,0.42)");
    specGrad.addColorStop(0.7, "rgba(255,255,255,0.22)");
    specGrad.addColorStop(1, "rgba(255,255,255,0.08)");
    ctx.fillStyle = specGrad;
    ctx.fillRect(40, 88, 380, 6);

    ctx.strokeStyle = "rgba(0,0,0,0.35)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(165, 86);
    ctx.lineTo(162, 134);
    ctx.moveTo(268, 86);
    ctx.lineTo(272, 134);
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.roundRect(178, 94, 18, 4, 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = "rgba(15,23,42,0.75)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    profile.lower.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.closePath();
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    profile.cabin.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.closePath();
    const glassGrad = ctx.createLinearGradient(110, 48, 290, 90);
    glassGrad.addColorStop(0, "#1e293b");
    glassGrad.addColorStop(0.45, "#0f172a");
    glassGrad.addColorStop(0.55, "#334155");
    glassGrad.addColorStop(1, "#020617");
    ctx.fillStyle = glassGrad;
    ctx.fill();
    ctx.strokeStyle = "#020617";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(196, 56);
    ctx.lineTo(192, 86);
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(272, 79, 15, 8, 3);
    ctx.fill();
    ctx.restore();

    if (profile.roofRails) {
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(104, 36);
      ctx.lineTo(268, 36);
      ctx.stroke();
    }

    if (hasHoodScoop) {
      ctx.fillStyle = "#111827";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(312, 85);
      ctx.lineTo(356, 89);
      ctx.lineTo(356, 95);
      ctx.lineTo(308, 92);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    if (hasLip) {
      ctx.fillStyle = "#09090b";
      ctx.fillRect(368, 134, 52, 5);
      ctx.fillRect(36, 134, 42, 5);
    }

    if (hasIntercooler) {
      ctx.fillStyle = "#cbd5e1";
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 1.2;
      ctx.fillRect(388, 114, 24, 18);
      ctx.strokeRect(388, 114, 24, 18);
      ctx.strokeStyle = "#64748b";
      for (let fy = 117; fy < 131; fy += 3.5) {
        ctx.beginPath();
        ctx.moveTo(389, fy);
        ctx.lineTo(411, fy);
        ctx.stroke();
      }
    }

    const [hx, hy, hw, hh] = profile.headlight;
    ctx.save();
    ctx.fillStyle = nightMode ? "#fef9c3" : "#cbd5e1";
    if (nightMode) {
      ctx.shadowColor = "#fef08a";
      ctx.shadowBlur = 14;
    }
    ctx.beginPath();
    ctx.roundRect(hx, hy, hw, hh, 3);
    ctx.fill();
    ctx.restore();

    const [tx, ty, tw, th] = profile.taillight;
    ctx.save();
    if (braking) {
      const brkGrad = ctx.createRadialGradient(tx + tw / 2, ty + th / 2, 2, tx + tw / 2, ty + th / 2, 28);
      brkGrad.addColorStop(0, "rgba(255, 40, 56, 0.92)");
      brkGrad.addColorStop(1, "rgba(255, 20, 40, 0)");
      ctx.fillStyle = brkGrad;
      ctx.beginPath();
      ctx.arc(tx + tw / 2, ty + th / 2, 28, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = braking ? "#ff3b4e" : (nightMode ? "#ef4444" : "#7f1d1d");
    ctx.shadowColor = braking ? "#ff1f38" : "#ef4444";
    ctx.shadowBlur = braking ? 20 : (nightMode ? 8 : 0);
    ctx.beginPath();
    ctx.roundRect(tx, ty, tw, th, 2);
    ctx.fill();
    ctx.restore();

    const rimPalette = wheelStage >= 3 ? "#f59e0b" :
                       wheelStage === 2 ? "#d97706" :
                       wheelStage === 1 ? "#e2e8f0" : "#94a3b8";

    profile.wheelX.forEach((wx) => {
      const wy = profile.wheelY;
      const r = profile.wheelR;

      ctx.fillStyle = "#05070c";
      ctx.beginPath();
      ctx.arc(wx, wy, r + 5, Math.PI, 0);
      ctx.fill();

      const tireGrad = ctx.createRadialGradient(wx, wy, r * 0.6, wx, wy, r);
      tireGrad.addColorStop(0, "#1f2937");
      tireGrad.addColorStop(0.85, "#09090b");
      tireGrad.addColorStop(1, "#27272a");
      ctx.fillStyle = tireGrad;
      ctx.beginPath();
      ctx.arc(wx, wy, r, 0, Math.PI * 2);
      ctx.fill();

      const rimR = r * 0.68;
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(wx, wy, rimR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#64748b";
      ctx.beginPath();
      ctx.arc(wx, wy, rimR * 0.72, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = wheelStage >= 2 ? "#ef4444" : "#991b1b";
      ctx.beginPath();
      ctx.arc(wx, wy, rimR * 0.76, -0.45, 0.55);
      ctx.lineTo(wx, wy);
      ctx.closePath();
      ctx.fill();

      ctx.save();
      ctx.translate(wx, wy);
      ctx.rotate(wheelAngle);

      ctx.strokeStyle = rimPalette;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 0, rimR, 0, Math.PI * 2);
      ctx.stroke();

      const spokes = wheelStage >= 1 ? 6 : 5;
      ctx.lineWidth = wheelStage >= 2 ? 3.8 : 3.0;
      for (let i = 0; i < spokes; i++) {
        const ang = (i / spokes) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(ang) * (rimR - 1), Math.sin(ang) * (rimR - 1));
        ctx.stroke();
      }

      ctx.fillStyle = "#09090b";
      ctx.beginPath();
      ctx.arc(0, 0, rimR * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = rimPalette;
      ctx.beginPath();
      ctx.arc(0, 0, rimR * 0.12, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    });

    ctx.restore();
  }

  window.JeekCar2D = { drawRealisticCar2D };
})();
