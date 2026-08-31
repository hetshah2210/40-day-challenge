(function () {
  "use strict";

  var STORAGE_KEY = "40dc-state-v1";
  var TOTAL_DAYS = 40;

  // ---------------------------------------------------------------------
  // Sample plan data (placeholder until the real trainer sheet is loaded)
  // ---------------------------------------------------------------------
  var BREAKFAST = [
    { name: "Oats, Whey & Banana", weight: 250, cal: 320, protein: 28 },
    { name: "4 Egg Whites, 2 Whole Eggs & Toast", weight: 220, cal: 290, protein: 26 },
    { name: "Greek Yogurt, Berries & Almonds", weight: 200, cal: 270, protein: 18 },
    { name: "Paneer Bhurji & Multigrain Toast", weight: 230, cal: 310, protein: 22 },
    { name: "Protein Smoothie & Peanut Butter", weight: 300, cal: 340, protein: 30 }
  ];
  var LUNCH = [
    { name: "Grilled Chicken, Brown Rice & Salad", weight: 350, cal: 520, protein: 42 },
    { name: "Dal, Roti, Sabzi & Curd", weight: 400, cal: 480, protein: 24 },
    { name: "Fish Curry, Quinoa & Veggies", weight: 360, cal: 500, protein: 38 },
    { name: "Rajma, Rice & Salad", weight: 380, cal: 470, protein: 20 },
    { name: "Turkey Wrap & Sweet Potato", weight: 320, cal: 460, protein: 34 }
  ];
  var SNACKS = [
    { name: "Roasted Chana & Green Tea", weight: 100, cal: 160, protein: 9 },
    { name: "Protein Shake & Almonds", weight: 180, cal: 220, protein: 24 },
    { name: "Fruit Bowl & Peanut Butter", weight: 200, cal: 210, protein: 6 },
    { name: "Sprouts Salad", weight: 150, cal: 140, protein: 10 },
    { name: "Cottage Cheese & Cucumber", weight: 160, cal: 150, protein: 16 }
  ];
  var DINNER = [
    { name: "Grilled Fish & Steamed Veggies", weight: 300, cal: 380, protein: 36 },
    { name: "Chicken Soup & Salad", weight: 320, cal: 340, protein: 32 },
    { name: "Paneer Tikka & Sauteed Veggies", weight: 280, cal: 360, protein: 24 },
    { name: "Egg Curry & 1 Roti", weight: 260, cal: 330, protein: 22 },
    { name: "Soya Chunks Stir Fry", weight: 270, cal: 310, protein: 26 }
  ];
  var WORKOUTS = [
    { split: "Push Day", exercises: [
      { name: "Bench Press", sets: 4, reps: "10" },
      { name: "Overhead Press", sets: 3, reps: "12" },
      { name: "Incline Dumbbell Press", sets: 3, reps: "12" },
      { name: "Triceps Pushdown", sets: 3, reps: "15" },
      { name: "Lateral Raises", sets: 3, reps: "15" }
    ]},
    { split: "Pull Day", exercises: [
      { name: "Deadlift", sets: 4, reps: "8" },
      { name: "Lat Pulldown", sets: 4, reps: "10" },
      { name: "Barbell Row", sets: 3, reps: "12" },
      { name: "Face Pulls", sets: 3, reps: "15" },
      { name: "Bicep Curls", sets: 3, reps: "12" }
    ]},
    { split: "Leg Day", exercises: [
      { name: "Back Squat", sets: 4, reps: "10" },
      { name: "Romanian Deadlift", sets: 3, reps: "12" },
      { name: "Walking Lunges", sets: 3, reps: "12/side" },
      { name: "Leg Press", sets: 3, reps: "15" },
      { name: "Calf Raises", sets: 4, reps: "20" }
    ]},
    { split: "Core + HIIT", exercises: [
      { name: "Plank", sets: 3, reps: "60 sec" },
      { name: "Hanging Leg Raise", sets: 3, reps: "15" },
      { name: "Mountain Climbers", sets: 3, reps: "30" },
      { name: "Burpees", sets: 4, reps: "15" },
      { name: "Russian Twists", sets: 3, reps: "20" }
    ]},
    { split: "Cardio + Abs", exercises: [
      { name: "Treadmill Intervals", sets: 6, reps: "1 min on / 1 off" },
      { name: "Cable Crunch", sets: 3, reps: "15" },
      { name: "Bicycle Crunch", sets: 3, reps: "20" },
      { name: "Jump Rope", sets: 5, reps: "2 min" }
    ]}
  ];
  var TAGLINES = [
    "NO EXCUSES", "OWN THE GRIND", "PAIN IS TEMPORARY", "ONE DAY CLOSER",
    "BEAST MODE", "DISCIPLINE OVER MOTIVATION", "SHOW UP ANYWAY", "EARN IT TODAY",
    "OUTWORK YESTERDAY", "NO ZERO DAYS"
  ];

  function generateDays(totalDays) {
    var days = [];
    for (var d = 1; d <= totalDays; d++) {
      var isRest = d % 7 === 0;
      var workout;
      if (isRest) {
        workout = { split: "Rest / Active Recovery", isRest: true, exercises: [
          { name: "Light Walk", sets: 1, reps: "30 min" },
          { name: "Full Body Stretch", sets: 1, reps: "15 min" },
          { name: "Foam Rolling", sets: 1, reps: "10 min" }
        ]};
      } else {
        var wIdx = (d - 1) % WORKOUTS.length;
        workout = { split: WORKOUTS[wIdx].split, isRest: false, exercises: WORKOUTS[wIdx].exercises };
      }
      var steps = Math.min(12000, 8000 + Math.floor((d - 1) / 5) * 500);
      days.push({
        day: d,
        tagline: TAGLINES[(d - 1) % TAGLINES.length],
        isMilestone: d % 10 === 0,
        steps: steps,
        workout: workout,
        meals: {
          breakfast: BREAKFAST[(d - 1) % BREAKFAST.length],
          lunch: LUNCH[(d - 1) % LUNCH.length],
          snacks: SNACKS[(d - 1) % SNACKS.length],
          dinner: DINNER[(d - 1) % DINNER.length]
        }
      });
    }
    return days;
  }

  var DAYS = generateDays(TOTAL_DAYS);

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
    steps: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="14" width="4" height="7"/><rect x="10" y="9" width="4" height="12"/><rect x="17" y="4" width="4" height="17"/></svg>',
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

    var badges = "";
    if (vm.streak > 0) {
      badges += '<div class="badge">' + ICON.flame + '<span>' + vm.streak + " DAY STREAK</span></div>";
    }
    if (d.isMilestone) {
      badges += '<div class="badge milestone">MILESTONE DAY</div>';
    }

    var meals = [
      { type: "BREAKFAST", m: d.meals.breakfast },
      { type: "LUNCH", m: d.meals.lunch },
      { type: "SNACKS", m: d.meals.snacks },
      { type: "DINNER", m: d.meals.dinner }
    ];
    var mealsHtml = meals.map(function (item) {
      return '<div class="card">' +
        '<div class="meal-type">' + item.type + '</div>' +
        '<div class="meal-name">' + esc(item.m.name) + '</div>' +
        '<div class="tag-row">' +
          '<span class="tag">' + item.m.weight + 'g</span>' +
          '<span class="tag">' + item.m.cal + ' kcal</span>' +
          '<span class="tag">' + item.m.protein + 'g protein</span>' +
        '</div>' +
      '</div>';
    }).join("");

    var exercisesHtml = d.workout.exercises.map(function (ex) {
      return '<div class="exercise-row">' +
        '<div class="exercise-name">' + esc(ex.name) + '</div>' +
        '<div class="exercise-reps">' + ex.sets + ' × ' + esc(ex.reps) + '</div>' +
      '</div>';
    }).join("");

    var deltaHtml = vm.hasDelta
      ? '<div class="delta" style="color:var(--' + vm.deltaClass + ')">' + esc(vm.deltaText) + '</div>'
      : "";

    var progressPct = Math.round((vm.currentDay / TOTAL_DAYS) * 100) + "%";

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
        '<div class="tagline display">' + esc(d.tagline) + '</div>' +
      '</div>' +

      '<div class="body-scroll">' +
        '<div>' +
          '<div class="section-head">' + ICON.bowl + '<div class="section-title display">TODAY\'S FUEL</div></div>' +
          '<div class="meal-grid">' + mealsHtml + '</div>' +
        '</div>' +

        '<div>' +
          '<div class="section-head">' + ICON.barbell + '<div class="section-title display">' + esc(d.workout.split.toUpperCase()) + '</div></div>' +
          '<div class="exercise-list">' + exercisesHtml + '</div>' +
        '</div>' +

        '<div class="steps-card">' +
          '<div><div class="steps-label">STEP CHALLENGE</div><div class="steps-value display">' + d.steps.toLocaleString() + ' STEPS</div></div>' +
          ICON.steps +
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
