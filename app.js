(function () {
  "use strict";

  var STORAGE_KEY = "40dc-state-v1";

  // ---------------------------------------------------------------------
  // Build the 40-day view model from the imported sheet data (plan-data.js)
  // ---------------------------------------------------------------------
  var MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

  function dateLine(dateStr, weekday) {
    var parts = dateStr.split("-"); // YYYY-MM-DD
    var mon = MONTHS[parseInt(parts[1], 10) - 1];
    var day = parseInt(parts[2], 10);
    return weekday.toUpperCase() + " · " + mon + " " + day;
  }

  function buildDays() {
    var mealBank = PLAN_DATA.mealBank;
    var workoutBank = PLAN_DATA.workoutBank;
    return PLAN_DATA.daily.map(function (d) {
      var idx = d.mealCycleId - 1;
      return {
        day: d.day,
        dateLine: dateLine(d.date, d.weekday),
        phase: d.phase,
        isDeload: d.phase === "Deload",
        splitDay: d.splitDay,
        workout: workoutBank[d.lookupKey],
        cardio: { on: d.cardio, detail: d.cardioDetail, kcal: d.cardioKcal },
        stepsTarget: d.stepsTarget,
        meals: {
          BREAKFAST: mealBank.Breakfast[idx],
          LUNCH: mealBank.Lunch[idx],
          SNACK: mealBank.Snack[idx],
          DINNER: mealBank.Dinner[idx]
        },
        deloadAddOn: d.deloadAddOn,
        nutrition: {
          calorieTarget: d.calorieIntakeTarget,
          proteinTarget: d.proteinTarget,
          mealCalories: d.mealCaloriesTotal,
          mealProtein: d.mealProteinTotal,
          totalBurn: d.totalBurn,
          netDeficit: d.netDeficit
        },
        note: d.note
      };
    });
  }

  var DAYS = buildDays();
  var TOTAL_DAYS = DAYS.length;

  var TAGLINES = [
    "NO EXCUSES", "OWN THE GRIND", "PAIN IS TEMPORARY", "ONE DAY CLOSER",
    "BEAST MODE", "DISCIPLINE OVER MOTIVATION", "SHOW UP ANYWAY", "EARN IT TODAY",
    "OUTWORK YESTERDAY", "NO ZERO DAYS"
  ];

  // ---------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------
  function defaultState() {
    return { screen: "day", currentDay: 1, theme: "dark", weights: {}, completed: {}, inputDraft: "" };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      var parsed = JSON.parse(raw);
      var s = defaultState();
      s.currentDay = clamp(parsed.currentDay || 1, 1, TOTAL_DAYS);
      s.theme = parsed.theme === "light" ? "light" : "dark";
      s.weights = parsed.weights && typeof parsed.weights === "object" ? parsed.weights : {};
      s.completed = parsed.completed && typeof parsed.completed === "object" ? parsed.completed : {};
      s.inputDraft = s.weights[s.currentDay] !== undefined ? String(s.weights[s.currentDay]) : "";
      return s;
    } catch (e) {
      return defaultState();
    }
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        currentDay: state.currentDay,
        theme: state.theme,
        weights: state.weights,
        completed: state.completed
      }));
    } catch (e) { /* storage unavailable — app still works for this session */ }
  }

  function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

  var state = loadState();

  // ---------------------------------------------------------------------
  // Icons (inline SVG, stroke-based)
  // ---------------------------------------------------------------------
  var ICON = {
    moon: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/><line x1="4.6" y1="4.6" x2="6.7" y2="6.7"/><line x1="17.3" y1="17.3" x2="19.4" y2="19.4"/><line x1="4.6" y1="19.4" x2="6.7" y2="17.3"/><line x1="17.3" y1="6.7" x2="19.4" y2="4.6"/></svg>',
    chevronLeft: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    chevronRight: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
    flame: '<svg viewBox="0 0 24 24" width="12" height="12"><path fill="var(--accent)" d="M12 23c-4 0-7-3-7-7 0-4 3-6 3-10 2 2 3 4 3 6 1-2 1-4 0-6 3 2 5 6 5 10 0 4-3 7-4 7z"/></svg>',
    bowl: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11a8 8 0 0016 0H4z"/><path d="M12 11V4"/></svg>',
    barbell: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="12" x2="20" y2="12"/><line x1="6" y1="7" x2="6" y2="17"/><line x1="3" y1="9" x2="3" y2="15"/><line x1="18" y1="7" x2="18" y2="17"/><line x1="21" y1="9" x2="21" y2="15"/></svg>',
    steps: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="14" width="4" height="7"/><rect x="10" y="9" width="4" height="12"/><rect x="17" y="4" width="4" height="17"/></svg>',
    pulse: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l2 7 4-14 2 7h6"/></svg>',
    pin: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.5-7-11a7 7 0 0114 0c0 4.5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="var(--on-accent)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>'
  };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }

  // ---------------------------------------------------------------------
  // Derived view-model
  // ---------------------------------------------------------------------
  function computeVM() {
    var currentDay = state.currentDay;
    var dayData = DAYS[currentDay - 1];
    var weights = state.weights;
    var completed = state.completed;

    var streak = 0;
    for (var d = 1; d <= TOTAL_DAYS; d++) { if (completed[d]) streak++; else break; }

    var earliestDay = null;
    for (var d1 = 1; d1 <= TOTAL_DAYS; d1++) { if (weights[d1] !== undefined) { earliestDay = d1; break; } }
    var startWeightVal = earliestDay !== null ? weights[earliestDay] : null;
    var currentWeightVal = weights[currentDay] !== undefined ? weights[currentDay] : null;

    var hasDelta = startWeightVal !== null && currentWeightVal !== null;
    var deltaText = "", deltaClass = "muted";
    if (hasDelta) {
      var diff = currentWeightVal - startWeightVal;
      var sign = diff > 0 ? "+" : "";
      deltaText = sign + diff.toFixed(1) + " kg since Day " + earliestDay;
      deltaClass = diff < 0 ? "good" : (diff > 0 ? "bad" : "muted");
    }

    var latestDay = null;
    for (var d2 = TOTAL_DAYS; d2 >= 1; d2--) { if (weights[d2] !== undefined) { latestDay = d2; break; } }
    var latestWeight = latestDay !== null ? weights[latestDay] : null;
    var totalChange = (startWeightVal !== null && latestWeight !== null) ? (latestWeight - startWeightVal) : null;

    var daysCompletedCount = 0;
    for (var d3 = 1; d3 <= TOTAL_DAYS; d3++) { if (completed[d3]) daysCompletedCount++; }

    return {
      currentDay: currentDay, dayData: dayData, streak: streak,
      startWeightVal: startWeightVal, earliestDay: earliestDay,
      currentWeightVal: currentWeightVal, hasDelta: hasDelta, deltaText: deltaText, deltaClass: deltaClass,
      latestWeight: latestWeight, totalChange: totalChange, daysCompletedCount: daysCompletedCount
    };
  }

  // ---------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------
  function renderDayScreen(vm) {
    var d = vm.dayData;
    var isCompleted = !!state.completed[vm.currentDay];
    var tagline = TAGLINES[(vm.currentDay - 1) % TAGLINES.length];

    var badges = "";
    if (vm.streak > 0) {
      badges += '<div class="badge">' + ICON.flame + '<span>' + vm.streak + " DAY STREAK</span></div>";
    }
    if (d.isDeload) {
      badges += '<div class="badge deload">DELOAD WEEK</div>';
    }

    var noteHtml = "";
    if (d.note) {
      noteHtml = '<div class="note-banner">' + ICON.pin + '<div><div class="note-label">CHECKPOINT</div><div class="note-text">' + esc(d.note) + '</div></div></div>';
    }

    var mealOrder = ["BREAKFAST", "LUNCH", "SNACK", "DINNER"];
    var mealsHtml = mealOrder.map(function (type) {
      var m = d.meals[type];
      return '<div class="card meal-card">' +
        '<div class="meal-type">' + type + '</div>' +
        '<div class="meal-name">' + esc(m.name) + '</div>' +
        '<div class="meal-ingredients">' + esc(m.ingredients) + '</div>' +
        '<div class="tag-row">' +
          '<span class="tag">' + m.cal + ' kcal</span>' +
          '<span class="tag">' + m.protein + 'g protein</span>' +
          '<span class="tag">' + m.carbs + 'g carbs</span>' +
          '<span class="tag">' + m.fat + 'g fat</span>' +
        '</div>' +
      '</div>';
    }).join("");

    var addonHtml = "";
    if (d.deloadAddOn) {
      addonHtml = '<div class="addon-strip">' + ICON.flame +
        '<span><strong>Deload add-on:</strong> ' + esc(d.deloadAddOn.food) + ' (+' + d.deloadAddOn.kcal + ' kcal, +' + d.deloadAddOn.protein + 'g protein)</span></div>';
    }

    var n = d.nutrition;
    var fuelSummary = '<div class="fuel-summary">Est. ' + n.mealCalories + ' kcal · ' + n.mealProtein + 'g protein logged toward a ' + n.calorieTarget + ' kcal / ' + n.proteinTarget + 'g target &nbsp;·&nbsp; Burn ~' + n.totalBurn + ' kcal &nbsp;·&nbsp; Net deficit ~' + n.netDeficit + ' kcal</div>';

    var exercisesHtml;
    if (d.workout.isRest) {
      exercisesHtml = '<div class="card rest-card">' + esc(d.workout.restNote) + '</div>';
    } else {
      exercisesHtml = d.workout.exercises.map(function (ex) {
        return '<div class="exercise-row">' +
          '<div class="exercise-name">' + esc(ex.name) + '</div>' +
          '<div class="exercise-reps">' + ex.sets + ' × ' + esc(ex.reps) + '</div>' +
        '</div>';
      }).join("");
    }
    var restBetweenHtml = (!d.workout.isRest && d.workout.restBetweenSets)
      ? '<div class="section-sub">Rest between sets: ' + esc(d.workout.restBetweenSets) + '</div>' : "";
    var workoutKcalPill = (!d.workout.isRest && d.workout.estCalories)
      ? '<span class="pill">~' + d.workout.estCalories + ' kcal</span>' : "";

    var cardioHtml = d.cardio.on
      ? '<div>' + ICON.pulse + '<div class="activity-label">CARDIO</div><div class="activity-detail">' + esc(d.cardio.detail) + '</div><div class="activity-kcal">~' + d.cardio.kcal + ' kcal</div></div>'
      : '<div>' + ICON.pulse + '<div class="activity-label">CARDIO</div><div class="activity-detail">' + esc(d.cardio.detail) + '</div></div>';

    var progressPct = Math.round((vm.currentDay / TOTAL_DAYS) * 100) + "%";
    var deltaHtml = vm.hasDelta
      ? '<div class="delta" style="color:var(--' + vm.deltaClass + ')">' + esc(vm.deltaText) + '</div>'
      : "";

    return (
      '<div class="header">' +
        '<div class="eyebrow-row">' +
          '<div class="eyebrow">40 DAY CHALLENGE</div>' +
          '<button class="icon-btn" data-action="toggle-theme" aria-label="Toggle theme">' + (state.theme === "dark" ? ICON.moon : ICON.sun) + '</button>' +
        '</div>' +
        '<div class="badge-row">' + badges + '</div>' +
        '<div class="day-nav">' +
          '<button class="nav-btn" data-action="prev" aria-label="Previous day"' + (vm.currentDay <= 1 ? " disabled" : "") + '>' + ICON.chevronLeft + '</button>' +
          '<div class="day-count"><span class="display num">' + String(vm.currentDay).padStart(2, "0") + '</span><span class="display of"> / ' + TOTAL_DAYS + '</span></div>' +
          '<button class="nav-btn" data-action="next" aria-label="Next day"' + (vm.currentDay >= TOTAL_DAYS ? " disabled" : "") + '>' + ICON.chevronRight + '</button>' +
        '</div>' +
        '<div class="progress-track"><div class="progress-fill" style="width:' + progressPct + '"></div></div>' +
        '<div class="date-line">' + esc(d.dateLine) + '</div>' +
        '<div class="tagline display">' + esc(tagline) + '</div>' +
      '</div>' +

      '<div class="body-scroll">' +
        noteHtml +

        '<div>' +
          '<div class="section-head">' + ICON.bowl + '<div class="section-title display">TODAY\'S FUEL</div><span class="pill">' + n.calorieTarget + ' kcal · ' + n.proteinTarget + 'g</span></div>' +
          '<div class="meal-list">' + mealsHtml + '</div>' +
          addonHtml +
          fuelSummary +
        '</div>' +

        '<div>' +
          '<div class="section-head">' + ICON.barbell + '<div class="section-title display">' + esc(d.splitDay.toUpperCase()) + (d.workout.isRest ? "" : " DAY") + '</div>' + workoutKcalPill + '</div>' +
          restBetweenHtml +
          '<div class="exercise-list">' + exercisesHtml + '</div>' +
        '</div>' +

        '<div class="activity-grid">' +
          '<div class="card activity-tile"><div>' + ICON.steps + '<div class="activity-label">STEP CHALLENGE</div><div class="activity-value display">' + d.stepsTarget.toLocaleString() + '</div></div></div>' +
          '<div class="card activity-tile">' + cardioHtml + '</div>' +
        '</div>' +

        '<div class="weight-card">' +
          '<div class="weight-label">LOG TODAY\'S WEIGHT</div>' +
          '<div class="weight-row">' +
            '<input class="weight-input" type="number" inputmode="decimal" step="0.1" placeholder="kg" value="' + esc(state.inputDraft) + '" data-role="weight-input" />' +
            '<button class="save-btn" data-action="save-weight">SAVE</button>' +
          '</div>' +
          deltaHtml +
        '</div>' +
      '</div>' +

      '<div class="bottom-bar">' +
        '<button class="complete-btn display" data-action="toggle-complete" style="background:var(--' + (isCompleted ? "good" : "accent") + ')">' +
          (isCompleted ? ICON.check : "") + '<span>' + (isCompleted ? "DAY COMPLETE" : "MARK DAY COMPLETE") + '</span>' +
        '</button>' +
        '<button class="progress-link-btn" data-action="go-progress">VIEW PROGRESS →</button>' +
      '</div>'
    );
  }

  function renderProgressScreen(vm) {
    var loggedDays = [];
    for (var d4 = 1; d4 <= TOTAL_DAYS; d4++) { if (state.weights[d4] !== undefined) loggedDays.push(d4); }
    var hasChartData = loggedDays.length >= 1;
    var chartSvg = "";
    if (hasChartData) {
      var vals = loggedDays.map(function (dd) { return state.weights[dd]; });
      var minV = Math.min.apply(null, vals), maxV = Math.max.apply(null, vals);
      var range = (maxV - minV) || 1;
      var chartW = 330, chartH = 100, padX = 10, padY = 10;
      var denom = TOTAL_DAYS > 1 ? (TOTAL_DAYS - 1) : 1;
      var points = loggedDays.map(function (dd) {
        var x = padX + ((dd - 1) / denom) * (chartW - padX * 2);
        var y = padY + (1 - (state.weights[dd] - minV) / range) * (chartH - padY * 2);
        return { x: x.toFixed(1), y: y.toFixed(1) };
      });
      var pathD = points.map(function (p, i) { return (i === 0 ? "M" : "L") + p.x + "," + p.y; }).join(" ");
      var circles = points.map(function (p) { return '<circle cx="' + p.x + '" cy="' + p.y + '" r="3.5" fill="var(--accent)" />'; }).join("");
      chartSvg = '<svg viewBox="0 0 350 120" width="100%" height="120" style="display:block;">' +
        '<path d="' + pathD + '" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />' +
        circles + '</svg>';
    } else {
      chartSvg = '<div class="chart-empty">Log your weight on a few days to see your trend here.</div>';
    }

    var cells = "";
    for (var d5 = 1; d5 <= TOTAL_DAYS; d5++) {
      var isDone = !!state.completed[d5];
      var isCur = d5 === vm.currentDay;
      cells += '<button class="day-cell' + (isDone ? " done" : "") + (isCur ? " current" : "") + '" data-action="jump-day" data-day="' + d5 + '">' + d5 + '</button>';
    }

    return (
      '<div class="progress-header">' +
        '<button class="icon-btn" data-action="back-to-day" aria-label="Back">' + ICON.chevronLeft + '</button>' +
        '<div class="progress-title display">YOUR PROGRESS</div>' +
      '</div>' +
      '<div class="body-scroll">' +
        '<div class="stat-grid">' +
          '<div class="stat-tile"><div class="stat-label">START</div><div class="stat-value">' + (vm.startWeightVal !== null ? vm.startWeightVal.toFixed(1) + " kg" : "—") + '</div></div>' +
          '<div class="stat-tile"><div class="stat-label">LATEST</div><div class="stat-value">' + (vm.latestWeight !== null ? vm.latestWeight.toFixed(1) + " kg" : "—") + '</div></div>' +
          '<div class="stat-tile"><div class="stat-label">TOTAL CHANGE</div><div class="stat-value" style="color:var(--' + (vm.totalChange !== null ? (vm.totalChange < 0 ? "good" : (vm.totalChange > 0 ? "bad" : "text")) : "text") + ')">' + (vm.totalChange !== null ? ((vm.totalChange > 0 ? "+" : "") + vm.totalChange.toFixed(1) + " kg") : "—") + '</div></div>' +
          '<div class="stat-tile"><div class="stat-label">DAYS DONE</div><div class="stat-value">' + vm.daysCompletedCount + " / " + TOTAL_DAYS + '</div></div>' +
        '</div>' +
        '<div class="chart-card">' +
          '<div class="chart-title">WEIGHT TREND</div>' + chartSvg +
        '</div>' +
        '<div>' +
          '<div class="day-grid-title">ALL ' + TOTAL_DAYS + ' DAYS — TAP TO JUMP</div>' +
          '<div class="day-grid">' + cells + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  var root = document.getElementById("app");

  function render() {
    var vm = computeVM();
    root.innerHTML = state.screen === "progress" ? renderProgressScreen(vm) : renderDayScreen(vm);
    document.documentElement.setAttribute("data-theme", state.theme);
    var meta = document.getElementById("themeColorMeta");
    if (meta) meta.setAttribute("content", state.theme === "dark" ? "#0b0a08" : "#faf6ef");
  }

  // ---------------------------------------------------------------------
  // Actions
  // ---------------------------------------------------------------------
  function goToDay(day) {
    var clamped = clamp(day, 1, TOTAL_DAYS);
    state.currentDay = clamped;
    state.inputDraft = state.weights[clamped] !== undefined ? String(state.weights[clamped]) : "";
    state.screen = "day";
    persist();
    render();
  }

  var actions = {
    prev: function () { goToDay(state.currentDay - 1); },
    next: function () { goToDay(state.currentDay + 1); },
    "toggle-theme": function () { state.theme = state.theme === "dark" ? "light" : "dark"; persist(); render(); },
    "toggle-complete": function () {
      state.completed[state.currentDay] = !state.completed[state.currentDay];
      persist(); render();
    },
    "save-weight": function () {
      var val = parseFloat(state.inputDraft);
      if (!isNaN(val) && val > 0) {
        state.weights[state.currentDay] = val;
        persist(); render();
      }
    },
    "go-progress": function () { state.screen = "progress"; render(); },
    "back-to-day": function () { state.screen = "day"; render(); },
    "jump-day": function (el) { goToDay(parseInt(el.getAttribute("data-day"), 10)); }
  };

  root.addEventListener("click", function (e) {
    var el = e.target.closest("[data-action]");
    if (!el) return;
    var fn = actions[el.getAttribute("data-action")];
    if (fn) fn(el);
  });

  root.addEventListener("input", function (e) {
    if (e.target.getAttribute("data-role") === "weight-input") {
      state.inputDraft = e.target.value;
    }
  });

  render();

  // ---------------------------------------------------------------------
  // Install tip (iOS Safari, not yet installed)
  // ---------------------------------------------------------------------
  (function installTip() {
    try {
      var isStandalone = window.navigator.standalone === true ||
        window.matchMedia("(display-mode: standalone)").matches;
      var isIOS = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
      var dismissed = localStorage.getItem("40dc-install-tip-dismissed") === "1";
      if (!isStandalone && isIOS && !dismissed) {
        var tip = document.createElement("div");
        tip.className = "install-tip";
        tip.innerHTML = '<p>Install this as an app: tap <strong>Share</strong> in Safari, then <strong>Add to Home Screen</strong>.</p><button aria-label="Dismiss">×</button>';
        tip.querySelector("button").addEventListener("click", function () {
          tip.remove();
          try { localStorage.setItem("40dc-install-tip-dismissed", "1"); } catch (e) {}
        });
        document.body.appendChild(tip);
      }
    } catch (e) { /* ignore */ }
  })();

  // ---------------------------------------------------------------------
  // Service worker (offline shell)
  // ---------------------------------------------------------------------
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
})();
