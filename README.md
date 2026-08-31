# 40 Day Challenge

A day-by-day tracker for a 40-day gym + meal challenge: toggle through each
day to see that day's 4 meals (breakfast/lunch/snack/dinner — with
ingredients, calories, protein, carbs and fat), the workout plan (sets ×
reps, rest between sets), cardio, and the step target. Log your weight each
day and compare progress across the full 40 days.

Installs as an iPhone app via Safari → Share → **Add to Home Screen**
(works offline after the first load — everything is stored locally on
your device via `localStorage`, nothing is sent to a server).

## Plan data

The full 40-day plan is imported from the trainer's spreadsheet into
[`plan-data.js`](plan-data.js) — `mealBank`, `workoutBank`, and the day-by-day
`daily` schedule, exactly as the sheet has it (Cut days 1-21 & 29-40, Deload
week 22-28, weekly weigh-in checkpoints, deload food add-ons, everything).

To update the plan from a new version of the sheet, re-run the import and
replace `plan-data.js` — `app.js` doesn't need to change.

Built with plain HTML/CSS/JS, no build step, no dependencies.
