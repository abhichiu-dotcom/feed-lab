import { useMemo, useState } from "react";
import { DAY, PAPER, SURVEYED, daytimeShare, semester, type Student, type Week } from "../model/semester.ts";
import { TOPICS, TOPIC_KEYS } from "../posts.ts";

const pct = (x: number) => `${Math.round(x * 100)}%`;
const FIELDS: [keyof Student, string, number, number, number, string][] = [
  ["dayOpens", "Opens during the day", 1, 20, 1, ""], ["dayMinutes", "Minutes each time", 1, 90, 1, " min"],
  ["nightOpens", "Opens late at night", 1, 8, 1, ""], ["nightMinutes", "Minutes each time", 1, 90, 1, " min"],
];
const PULLS: [number, string][] = [[0, "None"], [0.5, "A little"], [1, "Some"], [1.5, "A lot"]];

const same = (a: Student, b: Student) => Object.keys(a).every((k) => a[k as keyof Student] === b[k as keyof Student]);

export function Semester() {
  const [s, setS] = useState<Student>(PAPER);
  const watch = useMemo(() => semester(s, "watch"), [s]), one = useMemo(() => semester(s, "session"), [s]);
  const w = watch.at(-1)!, o = one.at(-1)!;
  const less = Math.round((w.nightMinutes - o.nightMinutes) * s.nightOpens);
  return (
    <div className="semester">
      <h1>Same student, two feeds, fourteen weeks</h1>
      <p className="lead">One feed learns from watch time. The other gives every session one vote. The student is made up, and you can change them.</p>
      <form className="student" onSubmit={(e) => e.preventDefault()}>
        {FIELDS.map(([k, label, min, max, step, unit], i) => (
          <label key={k} className={i < 2 ? "is-day" : "is-night"}><span>{label}</span><b>{s[k]}{unit}</b><input type="range" min={min} max={max} step={step} value={s[k]} onChange={(e) => setS({ ...s, [k]: Number(e.target.value) })} /></label>
        ))}
        <fieldset><legend>How much a well-matched feed keeps them there</legend>{PULLS.map(([v, name]) => <label key={v}><input type="radio" name="pull" checked={s.pull === v} onChange={() => setS({ ...s, pull: v })} /><span>{name}</span></label>)}</fieldset>
        <div className="presets"><button type="button" className="quiet" aria-pressed={same(s, PAPER)} onClick={() => setS(PAPER)}>My example student</button><button type="button" className="quiet" aria-pressed={same(s, SURVEYED)} onClick={() => setS(SURVEYED)}>Session lengths from my survey</button></div>
      </form>
      <p className="finding">{less > 0
        ? <>By week 14, watch time keeps this student up <b>{less} minutes longer</b> a night than one session, one vote.</>
        : less < 0 ? <>By week 14, watch time keeps this student up <b>{-less} minutes less</b> a night. Most of their watch time is during the day, so that's who the feed learned from.</>
        : <>By week 14, both feeds keep this student up for the same time.</>}</p>
      <div className="charts">
        <Lines title="Night's share of the votes" a={watch} b={one} get={(x) => x.nightVotes} max={1} format={pct} />
        <Lines title="Minutes per late-night session" a={watch} b={one} get={(x) => x.nightMinutes} max={Math.max(20, ...watch.map((x) => x.nightMinutes), ...one.map((x) => x.nightMinutes)) * 1.15} format={(x) => `${Math.round(x)} min`} />
      </div>
      <h2>What ends up in the feed</h2>
      <Feed name="Watch time" week={w} /><Feed name="One session, one vote" week={o} />
      <p className="key"><i className="d" />what they'd stop for in the afternoon <i className="n" />what they'd stop for at night</p>
      <p className="note">This shows what follows <em>if</em> the idea is right. The student's tastes and habits are assumptions, so it isn't evidence that real feeds behave this way. When I <a href="#survey">surveyed 93 people</a>, their nights weren't clearly longer than their days, which makes the effect much smaller. <a href="#about">How the numbers work</a></p>
    </div>
  );
}

function Lines({ title, a, b, get, max, format }: { title: string; a: Week[]; b: Week[]; get: (w: Week) => number; max: number; format: (x: number) => string }) {
  const [hover, setHover] = useState<number>();
  const W = 460, H = 230, L = 8, R = 118, T = 16, B = 30, x = (i: number) => L + (i / 14) * (W - L - R), y = (v: number) => T + (1 - v / max) * (H - T - B);
  const path = (d: Week[]) => d.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(get(p)).toFixed(1)}`).join("");
  const at = hover ?? 14, va = get(a[at]!), vb = get(b[at]!);
  // Keep the two end labels from sitting on top of each other.
  let ya = y(get(a[14]!)), yb = y(get(b[14]!)); if (Math.abs(ya - yb) < 34) { const mid = (ya + yb) / 2, up = ya <= yb ? -17 : 17; ya = mid + up; yb = mid - up; }
  return (
    <figure>
      <figcaption>{title}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}. Watch time goes from ${format(get(a[0]!))} to ${format(get(a[14]!))}. One session, one vote goes from ${format(get(b[0]!))} to ${format(get(b[14]!))}.`}
        onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setHover(Math.max(0, Math.min(14, Math.round((((e.clientX - r.left) / r.width) * W - L) / ((W - L - R) / 14))))); }} onPointerLeave={() => setHover(undefined)}>
        <line x1={L} x2={W - R} y1={y(0)} y2={y(0)} className="axis" />
        {[0, 7, 14].map((i) => <text key={i} x={x(i)} y={H - 8} textAnchor={i === 0 ? "start" : i === 14 ? "end" : "middle"} className="tick">{i === 0 ? "Start" : `Week ${i}`}</text>)}
        {hover !== undefined && <line x1={x(hover)} x2={x(hover)} y1={T} y2={y(0)} className="axis" />}
        <path d={path(b)} className="line b" /><path d={path(a)} className="line a" />
        <circle cx={x(at)} cy={y(va)} r="5" className="dot a" /><circle cx={x(at)} cy={y(vb)} r="5" className="dot b" />
        <text x={x(14) + 12} y={ya - 1} className="end">{format(va)}</text><text x={x(14) + 12} y={ya + 13} className="tick">Watch time</text>
        <text x={x(14) + 12} y={yb - 1} className="end">{format(vb)}</text><text x={x(14) + 12} y={yb + 13} className="tick">One vote each</text>
        {hover !== undefined && <text x={x(hover)} y={11} textAnchor="middle" className="tick">{hover === 0 ? "Start" : `Week ${hover}`}</text>}
      </svg>
    </figure>
  );
}
function Feed({ name, week }: { name: string; week: Week }) {
  const order = [...TOPIC_KEYS].sort((p, q) => DAY[q] - DAY[p] || week.feed[q] - week.feed[p]);
  return (
    <div className="mix"><span><b>{name}</b> {pct(daytimeShare(week.feed))} afternoon posts</span>
      <div>{order.map((t) => <i key={t} className={DAY[t] > 1 ? "d" : "n"} style={{ flexGrow: week.feed[t] }} title={`${TOPICS[t].name}: ${pct(week.feed[t])}`}>{week.feed[t] > 0.09 && TOPICS[t].name}</i>)}</div>
    </div>
  );
}
