import { POSTS, TOPIC_KEYS, type Post, type Topic } from "../posts.ts";

/**
 * This file is the whole recommender. Change a line here and the feed changes.
 * Real ones are huge neural networks, but the question is the same: what counts as a vote?
 */
export type Mood = "day" | "night";
export type View = { post: string; topic: Topic; session: number; mood: Mood; seconds: number; worth?: boolean };
export type Rule = "watch" | "session" | "worth";
export type Learned = { share: Record<Topic, number>; day: Record<Topic, number>; night: Record<Topic, number>; nightVotes: number; nightOpens: number; votes: number };

/** How much of the feed ignores what it learned, to find out what else you'd watch. */
export const EXPLORE = 0.15;
/** Before it knows you, every topic starts with half a post's worth of votes. */
const HEAD_START = 0.5;

const zero = () => Object.fromEntries(TOPIC_KEYS.map((t) => [t, 0])) as Record<Topic, number>;

/** How many votes one view gets. This is the line your feed's personality comes from. */
export function votesFor(view: View, sessionSeconds: number, rule: Rule): number {
  if (rule === "watch") return view.seconds;
  if (rule === "session") return sessionSeconds > 0 ? view.seconds / sessionSeconds : 0;
  return view.worth === undefined ? 0 : view.worth ? 1 : -1;
}

export function learn(views: View[], rule: Rule): Learned {
  const length = new Map<number, number>();
  const moods = new Map<number, Mood>();
  for (const v of views) { length.set(v.session, (length.get(v.session) ?? 0) + v.seconds); moods.set(v.session, v.mood); }
  const day = zero(), night = zero();
  for (const v of views) (v.mood === "day" ? day : night)[v.topic] += votesFor(v, length.get(v.session)!, rule);
  const size = (r: Record<Topic, number>) => TOPIC_KEYS.reduce((s, t) => s + Math.abs(r[t]), 0);
  const dayTotal = size(day), nightTotal = size(night), total = dayTotal + nightTotal;
  // Seconds and single votes are on different scales, so measure both in "posts' worth of votes".
  const scale = total === 0 ? 0 : rule === "worth" ? 1 : views.length / total;
  const share = zero();
  let sum = 0;
  for (const t of TOPIC_KEYS) { day[t] *= scale; night[t] *= scale; share[t] = Math.max(0, day[t] + night[t]) + HEAD_START; sum += share[t]; }
  for (const t of TOPIC_KEYS) share[t] /= sum;
  const opens = [...moods.values()];
  return { share, day, night, votes: total, nightVotes: total ? nightTotal / total : 0, nightOpens: opens.length ? opens.filter((m) => m === "night").length / opens.length : 0 };
}

/** The chance that the next post is about each topic. */
export function odds(share: Record<Topic, number>): Record<Topic, number> {
  return Object.fromEntries(TOPIC_KEYS.map((t) => [t, (1 - EXPLORE) * share[t] + EXPLORE / TOPIC_KEYS.length])) as Record<Topic, number>;
}

/** Pick a topic by those odds, then the post from it that was seen longest ago. */
export function nextPost(share: Record<Topic, number>, history: string[], random: () => number): Post {
  const o = odds(share);
  let r = random(), topic: Topic = TOPIC_KEYS[TOPIC_KEYS.length - 1]!;
  for (const t of TOPIC_KEYS) { r -= o[t]; if (r <= 0) { topic = t; break; } }
  const options = POSTS.filter((p) => p.topic === topic);
  return options.reduce((best, p) => (history.lastIndexOf(p.id) < history.lastIndexOf(best.id) ? p : best));
}
