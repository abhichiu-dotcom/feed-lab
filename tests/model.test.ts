import { describe, expect, it } from "vitest";
import { learn, nextPost, odds, type View } from "../src/model/rank.ts";
import { PAPER, SURVEYED, daytimeShare, nightShare, semester } from "../src/model/semester.ts";
import { SURVEY } from "../src/survey.ts";
import { POSTS, TOPIC_KEYS } from "../src/posts.ts";

const student: View[] = [
  ...Array.from({ length: 8 }, (_, s) => ({ post: "study-0", topic: "study" as const, session: s, mood: "day" as const, seconds: 5 })),
  ...Array.from({ length: 2 }, (_, s) => ({ post: "drama-0", topic: "drama" as const, session: 8 + s, mood: "night" as const, seconds: 40 })),
];
describe("the numbers in the paper", () => {
  it("gives the night 20% of opens and 67% of watch time", () => { const l = learn(student, "watch"); expect(l.nightOpens).toBeCloseTo(0.2); expect(l.nightVotes).toBeCloseTo(2 / 3); });
  it("one session, one vote brings it back to 20%", () => expect(learn(student, "session").nightVotes).toBeCloseTo(0.2));
  it("reaches about 80% after 14 weeks of 5% longer nights", () => expect(nightShare(2, 40 * 1.05 ** 14, 8, 5, "watch")).toBeCloseTo(0.8, 2));
  it("over-counts whichever state has longer sessions, whatever the numbers", () => {
    for (const n of [1, 3, 9]) for (const d of [1, 4, 12]) for (const r of [1.1, 2, 8]) expect(nightShare(n, 5 * r, d, 5, "watch")).toBeGreaterThan(n / (n + d));
  });
});
describe("the feed", () => {
  it("starts even and always adds up to 1", () => {
    for (const v of [[], student]) for (const rule of ["watch", "session", "worth"] as const) expect(TOPIC_KEYS.reduce((s, t) => s + odds(learn(v, rule).share)[t], 0)).toBeCloseTo(1);
    expect(learn([], "watch").share.drama).toBeCloseTo(1 / 8);
  });
  it("chases watch time but listens to what was worth it", () => {
    const judged = student.map((v) => ({ ...v, worth: v.mood === "day" }));
    expect(learn(judged, "watch").share.drama).toBeGreaterThan(learn(judged, "watch").share.study);
    expect(learn(judged, "worth").share.study).toBeGreaterThan(learn(judged, "worth").share.drama);
  });
  it("doesn't repeat a post until the topic runs out", () => {
    const share = Object.fromEntries(TOPIC_KEYS.map((t) => [t, t === "drama" ? 1 : 0])) as never, seen: string[] = [];
    for (let i = 0; i < 5; i++) seen.push(nextPost(share, seen, () => 0.84 * 0.9).id);
    expect(new Set(seen).size).toBe(5);
  });
  it("has the same number of posts on every topic", () => { for (const t of TOPIC_KEYS) expect(POSTS.filter((p) => p.topic === t)).toHaveLength(5); });
});
describe("the semester", () => {
  it("lets the night take over with watch time, and not with one vote each", () => {
    const w = semester(PAPER, "watch").at(-1)!, o = semester(PAPER, "session").at(-1)!;
    expect(w.nightVotes).toBeGreaterThan(2 / 3); expect(o.nightVotes).toBeCloseTo(0.2);
    expect(w.nightMinutes).toBeGreaterThan(o.nightMinutes); expect(daytimeShare(o.feed)).toBeGreaterThan(daytimeShare(w.feed));
  });
  it("shows no difference when day and night sessions are equally long and nothing pulls", () => {
    const s = { ...PAPER, dayMinutes: 20, nightMinutes: 20, pull: 0 };
    expect(semester(s, "watch").at(-1)!.nightVotes).toBeCloseTo(semester(s, "session").at(-1)!.nightVotes);
  });
});
describe("the survey", () => {
  it("has totals that add up", () => {
    const { length: l, worth: w } = SURVEY; expect(l.longer + l.same + l.shorter).toBe(SURVEY.both); expect(w.less + w.same + w.more).toBe(w.of);
    // Everyone in the last two comparisons belongs to one group or the other.
    expect(SURVEY.sleep.long[1] + SURVEY.sleep.short[1]).toBe(80); expect(SURVEY.over[1]).toBe(80);
  });
  it("makes the effect much smaller than in the example", () => { const t = (s: typeof PAPER) => nightShare(s.nightOpens, s.nightMinutes, s.dayOpens, s.dayMinutes, "watch"); expect(t(SURVEYED)).toBeCloseTo(0.218, 2); expect(t(SURVEYED) - 0.2).toBeLessThan((t(PAPER) - 0.2) / 10); });
});
