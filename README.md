# 40 Day Challenge

A day-by-day tracker for a 40-day gym + meal challenge: toggle through each
day to see that day's 4 meals (breakfast/lunch/snacks/dinner, with weight,
calories and protein), the workout plan (sets × reps), and the step goal.
Log your weight each day and compare progress across the full 40 days.

Installs as an iPhone app via Safari → Share → **Add to Home Screen**
(works offline after the first load — everything is stored locally on
your device via `localStorage`, nothing is sent to a server).

Meals/workouts are currently placeholder sample data — swap `DAYS` data
in [`app.js`](app.js) for the real 40-day plan once it's available.

Built with plain HTML/CSS/JS, no build step, no dependencies.
