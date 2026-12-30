import { TOPIC_KEYS, type Topic } from "../posts.ts";
import { SURVEY } from "../survey.ts";
import { EXPLORE, type Rule } from "./rank.ts";

/** One made-up student, two states. What they'd stop for in each, where 1 is average. */
export const DAY: Record<Topic, number> = { campus: 1.6, cooking: 1.5, science: 1.4, study: 1.5, arguments: 0.5, lives: 0.5, drama: 0.5, soothing: 0.5 };
export const NIGHT: Record<Topic, number> = { campus: 0.4, cooking: 0.5, science: 0.6, study: 0.3, arguments: 1.5, lives: 1.4, drama: 1.7, soothing: 1.6 };

export type Student = { dayOpens: number; dayMinutes: number; nightOpens: number; nightMinutes: number; pull: number };
/** The student in the paper: 8 short opens by day, 2 long ones at night. */
export const PAPER: Student = { dayOpens: 8, dayMinutes: 5, nightOpens: 2, nightMinutes: 40, pull: 1 };
/** The average session lengths people reported. The survey didn't ask how often they open an app, so that stays the same. */
export const SURVEYED: Student = { ...PAPER, dayMinutes: SURVEY.dayMinutes, nightMinutes: SURVEY.nightMinutes };
export type Week = { week: number; nightVotes: number; nightMinutes: number; dayMinutes: number; feed: Record<Topic, number> };

/** The night's share of the votes. With watch time this is the formula from the paper. */
export function nightShare(nOpens: number, nMinutes: number, dOpens: number, dMinutes: number, rule: Rule): number {
  const n = rule === "watch" ? nOpens * nMinutes : nOpens, d = rule === "watch" ? dOpens * dMinutes : dOpens;
  return n + d === 0 ? 0 : n / (n + d);
}

/** Nobody can scroll all night. */
export const LONGEST = 180;
const MEMORY = 0.6;

export function semester(s: Student, rule: Rule, weeks = 14): Week[] {
  const T = TOPIC_KEYS.length;
  let feed = Object.fromEntries(TOPIC_KEYS.map((t) => [t, 1 / T])) as Record<Topic, number>;
  let night = s.nightMinutes, day = s.dayMinutes;
  let votes = nightShare(s.nightOpens, night, s.dayOpens, day, rule);
  const out: Week[] = [{ week: 0, nightVotes: votes, nightMinutes: night, dayMinutes: day, feed }];
  for (let week = 1; week <= weeks; week++) {
    // The feed shows more of what held the average person it was trained on: part day you, part night you.
    const want = TOPIC_KEYS.map((t) => ((1 - votes) * DAY[t] + votes * NIGHT[t]) ** 2);
    const sum = want.reduce((a, b) => a + b, 0);
    feed = Object.fromEntries(TOPIC_KEYS.map((t, i) => [t, (1 - EXPLORE) * (want[i]! / sum) + EXPLORE / T])) as Record<Topic, number>;
    // A feed that fits the state you're in keeps you longer.
    const fit = (a: Record<Topic, number>) => TOPIC_KEYS.reduce((x, t) => x + feed[t] * a[t], 0);
    night = Math.min(LONGEST, s.nightMinutes * fit(NIGHT) ** s.pull);
    day = Math.min(LONGEST, s.dayMinutes * fit(DAY) ** s.pull);
    votes = MEMORY * votes + (1 - MEMORY) * nightShare(s.nightOpens, night, s.dayOpens, day, rule);
    out.push({ week, nightVotes: votes, nightMinutes: night, dayMinutes: day, feed });
  }
  return out;
}

const DAY_TOPICS = TOPIC_KEYS.filter((t) => DAY[t] > 1);
/** How much of the feed is what the student would stop for on a normal afternoon. */
export const daytimeShare = (feed: Record<Topic, number>) => DAY_TOPICS.reduce((s, t) => s + feed[t], 0);
