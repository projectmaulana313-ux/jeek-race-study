// js/time_background.js — Auto Background JDM sesuai Jam Indonesia (WIB / WITA / WIT)
(function () {
  const DEFAULT_TIMEZONE = "Asia/Jakarta"; // WIB; mendukung "Asia/Makassar" (WITA) & "Asia/Jayapura" (WIT)

  const THEMES = {
    pagi: {
      label: "Pagi (05:00–10:59)",
      short: "Pagi",
      icon: "🌅",
      image: "assets/bg-pagi.svg",
      overlay: "linear-gradient(180deg, rgba(15, 23, 42, 0.52), rgba(7, 11, 20, 0.84))"
    },
    siang: {
      label: "Siang (11:00–14:59)",
      short: "Siang",
      icon: "☀️",
      image: "assets/bg-siang.svg",
      overlay: "linear-gradient(180deg, rgba(15, 23, 42, 0.48), rgba(7, 11, 20, 0.82))"
    },
    sore: {
      label: "Sore (15:00–17:59)",
      short: "Sore",
      icon: "🌇",
      image: "assets/bg-sore.svg",
      overlay: "linear-gradient(180deg, rgba(67, 20, 7, 0.45), rgba(7, 11, 20, 0.86))"
    },
    malam: {
      label: "Malam (18:00–04:59)",
      short: "Malam",
      icon: "🌙",
      image: "assets/bg-malam.svg",
      overlay: "linear-gradient(180deg, rgba(5, 9, 20, 0.50), rgba(5, 9, 20, 0.88))"
    }
  };

  let currentTimezone = DEFAULT_TIMEZONE;
  let forcedSlot = null;

  function getIndonesiaHour(tz = currentTimezone) {
    const hourStr = new Intl.DateTimeFormat("id-ID", {
      timeZone: tz,
      hour: "2-digit",
      hourCycle: "h23"
    }).format(new Date());
    return (parseInt(hourStr, 10) || 0) % 24;
  }

  function getTimeSlot(hour) {
    if (hour >= 5 && hour < 11) return "pagi";
    if (hour >= 11 && hour < 15) return "siang";
    if (hour >= 15 && hour < 18) return "sore";
    return "malam";
  }

  function getTzLabel(tz) {
    if (tz === "Asia/Makassar") return "WITA";
    if (tz === "Asia/Jayapura") return "WIT";
    return "WIB";
  }

  function applyJdmBackground(forceSlot = null) {
    if (forceSlot !== undefined && forceSlot !== null) {
      forcedSlot = forceSlot === "auto" ? null : forceSlot;
    }
    const hour = getIndonesiaHour(currentTimezone);
    const slot = forcedSlot || getTimeSlot(hour);
    const theme = THEMES[slot] || THEMES.malam;

    document.body.classList.add("jdm-time-bg");
    const bgSrc = (window.JEEK_TIME_BGS && window.JEEK_TIME_BGS[slot]) || theme.image;
    document.body.style.backgroundImage = `${theme.overlay}, url("${bgSrc}")`;
    document.body.dataset.timeSlot = slot;

    const badge = document.getElementById("time-bg-badge");
    if (badge) {
      badge.textContent = `${theme.icon} ${theme.short} (${getTzLabel(currentTimezone)})`;
      badge.title = `${theme.label} • Zona ${getTzLabel(currentTimezone)}`;
    }
    window.dispatchEvent(new CustomEvent("jeek:time-change", { detail: { slot, theme, hour, timezone: currentTimezone } }));
    return { slot, theme, hour, timezone: currentTimezone };
  }

  function setJdmTimezone(tz) {
    if (tz === "Asia/Jakarta" || tz === "Asia/Makassar" || tz === "Asia/Jayapura") {
      currentTimezone = tz;
      return applyJdmBackground();
    }
    return null;
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyJdmBackground();
    setInterval(() => applyJdmBackground(), 60000);
  });

  window.setJdmTime = applyJdmBackground;
  window.setJdmTimezone = setJdmTimezone;
  window.JEEK_TIME_THEMES = THEMES;
})();
