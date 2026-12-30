/** Totals from the survey in the paper: 26 to 29 December 2026, all 93 people who had answered by then (5 of them were 13 to 17).
 *  Only totals are kept here. People agreed to their answers being used in the paper, so no one's own answers are in this project. */
export const SURVEY = {
  people: 93, both: 76,
  length: { longer: 32, same: 15, shorter: 29, p: 0.62 },
  worth: { of: 75, less: 25, same: 34, more: 16, p: 0.18, noneDay: 8, noneNight: 22 },
  worn: { of: 75, day: 29, night: 40, p: 0.027 }, tired: { day: 15, night: 29 },
  feed: { long: [19, 38], short: [12, 41], r: -0.26, p: 0.019 },
  sleep: { long: [23, 38], short: [11, 42], r: 0.34, p: 0.0022 },
  school: { long: [24, 31], short: [9, 21], r: 0.32, p: 0.021 },
  agree: { of: 93, keep: 69, care: 59, p: 0.11 },
  over: [48, 80],
  /** Average session, taking the middle of each time range people picked, and 150 minutes for "more than 2 hours". */
  dayMinutes: 44, nightMinutes: 49,
} as const;
