import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { learn, nextPost, odds, type Mood, type Rule, type View } from "../model/rank.ts";
import { POSTS, TOPICS, TOPIC_KEYS, type Post } from "../posts.ts";

export const RULES: Record<Rule, { name: string; what: string }> = {
  watch: { name: "Watch time", what: "Every second you spend is a vote. Close to how the big apps work." },
  session: { name: "One session, one vote", what: "Each time you open the app counts once, however long you stay." },
  worth: { name: "Was it worth it?", what: "Only your answers on each post count. Time spent is ignored." },
};
const pct = (x: number) => `${Math.round(x * 100)}%`;
const time = (s: number) => (s < 60 ? `${Math.round(s)} s` : `${Math.floor(s / 60)} min ${Math.round(s % 60)} s`);
/** Leaving the tab open isn't watching. */
const LONGEST_LOOK = 60;

/** The student from the paper, squeezed: 8 quick opens by day, 2 long ones at night, a second for every minute. */
function example(): View[] {
  const out: View[] = [], by = (t: string, i: number) => POSTS.filter((p) => p.topic === t)[i % 5]!;
  const day = ["campus", "study", "cooking", "science", "study", "campus", "cooking", "science"], night = ["drama", "arguments", "lives", "soothing", "drama"];
  day.forEach((t, s) => { const p = by(t, s); out.push({ post: p.id, topic: p.topic, session: s, mood: "day", seconds: 5, worth: true }); });
  for (let s = 0; s < 2; s++) night.forEach((t, i) => { const p = by(t, s * 2 + i); out.push({ post: p.id, topic: p.topic, session: 8 + s, mood: "night", seconds: i === 0 ? 12 : 7, worth: false }); });
  return out;
}

export function Scroll({ mood, setMood, active }: { mood: Mood; setMood: (m: Mood) => void; active: boolean }) {
  const [views, setViews] = useState<View[]>([]);
  const [session, setSession] = useState(0);
  const [rule, setRule] = useState<Rule>("watch");
  const [post, setPost] = useState<Post>(() => POSTS[Math.floor(Math.random() * POSTS.length)]!);
  const [worth, setWorth] = useState<boolean>();
  const [now, setNow] = useState(0);
  const looked = useRef(0), last = useRef(performance.now()), lock = useRef(0), touch = useRef<number>(undefined), phone = useRef<HTMLDivElement>(null), wheeled = useRef(0);

  // Count only the time this post is really on screen.
  useEffect(() => {
    last.current = performance.now();
    if (!active) return;
    const tick = () => { const t = performance.now(); if (!document.hidden) looked.current = Math.min(LONGEST_LOOK, looked.current + (t - last.current) / 1000); last.current = t; setNow(looked.current); };
    const id = setInterval(tick, 200); document.addEventListener("visibilitychange", tick);
    return () => { tick(); clearInterval(id); document.removeEventListener("visibilitychange", tick); };
  }, [active, post]);

  const settle = useCallback((): View[] => {
    looked.current = Math.min(LONGEST_LOOK, looked.current + (performance.now() - last.current) / 1000);
    return [...views, { post: post.id, topic: post.topic, session, mood, seconds: looked.current, worth }];
  }, [views, post, session, mood, worth]);
  const show = useCallback((all: View[], r: Rule) => { looked.current = 0; last.current = performance.now(); setNow(0); setWorth(undefined); setPost(nextPost(learn(all, r).share, [...all.map((v) => v.post), post.id], Math.random)); }, [post]);

  const next = useCallback(() => { const t = performance.now(); if (t - lock.current < 450) return; lock.current = t; const all = settle(); setViews(all); show(all, rule); }, [settle, show, rule]);
  const change = (m: Mood) => { if (m === mood) return; const all = settle(); setViews(all); setSession(session + 1); setMood(m); show(all, rule); };
  const pickRule = (r: Rule) => { setRule(r); };
  const load = () => { const all = example(); setViews(all); setSession(10); setMood("day"); show(all, rule); };
  const reset = () => { setViews([]); setSession(0); setMood("day"); show([], rule); };

  // One flick of a trackpad sends dozens of events, so a new post needs a pause first.
  useEffect(() => {
    const el = phone.current; if (!el) return;
    const wheel = (e: WheelEvent) => { e.preventDefault(); const t = performance.now(), fresh = t - wheeled.current > 140; wheeled.current = t; if (fresh && e.deltaY > 0) next(); };
    el.addEventListener("wheel", wheel, { passive: false }); return () => el.removeEventListener("wheel", wheel);
  }, [next]);
  useEffect(() => {
    if (!active) return;
    const key = (e: KeyboardEvent) => { if (e.target instanceof HTMLElement && e.target.closest("input,button,a,select")) return; if (e.key === "ArrowDown" || e.key === " ") { e.preventDefault(); next(); } };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key);
  }, [next, active]);

  const live = useMemo<View[]>(() => [...views, { post: post.id, topic: post.topic, session, mood, seconds: now, worth }], [views, post, session, mood, now, worth]);
  const l = useMemo(() => learn(live, rule), [live, rule]);
  const o = odds(l.share), order = [...TOPIC_KEYS].sort((a, b) => o[b] - o[a]);
  const top = o[order[0]!];
  const both = live.some((v) => v.mood === "night" && v.seconds > 1) && live.some((v) => v.mood === "day" && v.seconds > 1);
  const maxVotes = Math.max(0.001, ...TOPIC_KEYS.map((t) => Math.max(0, l.day[t]) + Math.max(0, l.night[t])));
  const seen = views.length;

  return (
    <div className="lab">
      <section className="stage" aria-label="The feed">
        <h1>Which version of you is your feed learning from?</h1>
        <div className="moods" role="group" aria-label="What time is it?">
          <button aria-pressed={mood === "day"} onClick={() => change("day")}>It's 1 p.m.</button>
          <button aria-pressed={mood === "night"} onClick={() => change("night")}>It's 1 a.m.</button>
        </div>
        <div className="phone" ref={phone} onTouchStart={(e) => { touch.current = e.touches[0]!.clientY; }} onTouchEnd={(e) => { if (touch.current !== undefined && touch.current - e.changedTouches[0]!.clientY > 40) next(); touch.current = undefined; }}>
          <article key={`${post.id}-${seen}`} className="post" style={{ background: TOPICS[post.topic].color }}>
            <h2>{post.title}</h2>
            <p>{post.body}</p>
            <footer>
              <span>{TOPICS[post.topic].name}</span>
              <span className="judge">
                <button aria-pressed={worth === true} onClick={() => setWorth(worth === true ? undefined : true)}>Worth it</button>
                <button aria-pressed={worth === false} onClick={() => setWorth(worth === false ? undefined : false)}>Not worth it</button>
              </span>
            </footer>
          </article>
        </div>
        <button className="next" onClick={next}>Next post</button>
        <p className="hint">Scroll, swipe or press the down arrow. The feed notices how long you stop.</p>
      </section>

      <section className="panel" aria-label="What the feed has learned">
        {seen < 3 ? (
          <div className="start">
            <h2>Try this</h2>
            <ol><li>At 1 p.m., flick through a few posts the way you would between classes.</li><li>Switch to 1 a.m. and stop on whatever you'd really stop on.</li><li>Then change what the feed counts as a vote, and see who it thinks you are.</li></ol>
            <button className="quiet" onClick={load}>Skip ahead with an example student</button>
          </div>
        ) : (
          <div className="who">
            <h2>{!both ? (mood === "day" ? "Now try it at 1 a.m." : "Now try it at 1 p.m.") : rule === "worth" && l.votes === 0 ? "Tell it which posts were worth it" : l.nightVotes > l.nightOpens + 0.1 ? "The 1 a.m. you has the louder voice" : l.nightVotes < l.nightOpens - 0.1 ? "The 1 p.m. you has the louder voice" : "Both versions of you get a fair say"}</h2>
            <Split label="Times you opened it" night={l.nightOpens} />
            <Split label="Say in your next feed" night={l.nightVotes} empty={l.votes === 0} />
          </div>
        )}

        <fieldset className="rules">
          <legend>What counts as a vote?</legend>
          {(Object.keys(RULES) as Rule[]).map((r) => (
            <label key={r} data-on={r === rule}><input type="radio" name="rule" checked={r === rule} onChange={() => pickRule(r)} /><b>{RULES[r].name}</b><span>{RULES[r].what}</span></label>
          ))}
        </fieldset>

        <div className="learned">
          <h2>What your next post is likely to be</h2>
          <ul>{order.map((t) => (
            <li key={t} data-now={t === post.topic}>
              <span>{TOPICS[t].name}</span>
              <span className="bar" title={`${TOPICS[t].name}: ${pct(o[t])}`}>
                <i className="base" style={{ width: `${(o[t] / top) * 100}%` }}>
                  <Mix day={Math.max(0, l.day[t])} night={Math.max(0, l.night[t])} show={maxVotes > 0.01} />
                </i>
              </span>
              <b>{pct(o[t])}</b>
            </li>))}
          </ul>
          <p className="key"><i className="d" />learned at 1 p.m. <i className="n" />learned at 1 a.m. <i className="g" />a guess</p>
        </div>
        <p className="status">You've stopped on this post for <b>{time(now)}</b>. {seen > 0 && <>The feed has {seen} {seen === 1 ? "post" : "posts"} of evidence about you. <button className="link" onClick={reset}>Start over</button></>}</p>
      </section>
    </div>
  );
}

function Split({ label, night, empty }: { label: string; night: number; empty?: boolean }) {
  return (
    <div className="split">
      <span>{label}</span>
      {empty ? <div className="track none" /> : <div className="track" role="img" aria-label={`${pct(1 - night)} from 1 p.m., ${pct(night)} from 1 a.m.`}><i className="d" style={{ flexGrow: 1 - night }}>{night < 0.86 && pct(1 - night)}</i><i className="n" style={{ flexGrow: night }}>{night > 0.14 && pct(night)}</i></div>}
    </div>
  );
}
function Mix({ day, night, show }: { day: number; night: number; show: boolean }) {
  if (!show) return null;
  const guess = 0.5, all = day + night + guess;
  return <><i className="d" style={{ width: `${(day / all) * 100}%` }} /><i className="n" style={{ width: `${(night / all) * 100}%` }} /></>;
}
