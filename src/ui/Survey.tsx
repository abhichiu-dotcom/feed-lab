import { SURVEY as S } from "../survey.ts";

const pct = (a: number, b: number) => `${Math.round((a / b) * 100)}%`;
type Verdict = "Didn't hold up" | "Not clear" | "Held up" | "Leans that way";

export function Survey() {
  return (
    <div className="survey">
      <h1>I asked {S.people} people. Their nights weren't clearly longer.</h1>
      <p className="lead">The whole idea depends on people scrolling longer late at night than during the day. Before looking at any answers, I wrote down what the survey should show if I was right. Here's how each prediction did.</p>

      <Claim title="Late-night sessions are longer" verdict="Didn't hold up" note={`${S.both} people use social media at both times. Almost as many had a shorter session at night as a longer one, and a gap this small could easily be chance.`}>
        <Stack parts={[["Longer at night", S.length.longer, "n"], ["Same", S.length.same, "g"], ["Longer by day", S.length.shorter, "d"]]} />
      </Claim>
      <Claim title="Late nights feel less worth it" verdict="Not clear" note={`Overall the difference could be chance. One part stands out: people who said none of it was worth it went from ${S.worth.noneDay} by day to ${S.worth.noneNight} at night, out of ${S.worth.of}. I only noticed that after seeing the answers, so it needs a new survey to test it.`}>
        <Stack parts={[["Less worth it at night", S.worth.less, "n"], ["Same", S.worth.same, "g"], ["Less worth it by day", S.worth.more, "d"]]} />
      </Claim>
      <Claim title="People are more worn out at night" verdict="Leans that way" note={`This counts anyone who felt tired, stressed, lonely or sad. Tiredness is what changed: ${S.tired.day} people by day and ${S.tired.night} at night. The rest barely moved.`}>
        <Bars rows={[["By day", S.worn.day, S.worn.of, "d"], ["Late at night", S.worn.night, S.worn.of, "n"]]} />
      </Claim>
      <Claim title="Longer nights go with a feed that's less like you" verdict="Leans that way" note="People who said their feed is nothing like, or only a little like, the one they'd pick when rested.">
        <Bars rows={[["Last night session under 30 min", ...S.feed.short, "s"], ["30 min or longer", ...S.feed.long, "n"]]} />
      </Claim>
      <Claim title="Longer nights go with later bedtimes" verdict="Held up" note="People who went to sleep later than they wanted on 3 or more days in the past week because of scrolling. This is the only result strong enough to survive testing seven things at once.">
        <Bars rows={[["Last night session under 30 min", ...S.sleep.short, "s"], ["30 min or longer", ...S.sleep.long, "n"]]} />
      </Claim>
      <Claim title="Longer nights go with putting off schoolwork" verdict="Leans that way" note="People in school who put off schoolwork on at least one day in a normal week.">
        <Bars rows={[["Last night session under 30 min", ...S.school.short, "s"], ["30 min or longer", ...S.school.long, "n"]]} />
      </Claim>
      <Claim title="Feeds are better at keeping you than interesting you" verdict="Not clear" note="More people agreed with the first than the second, but the gap could be chance.">
        <Bars rows={[["My feed knows how to keep me watching", S.agree.keep, S.agree.of, "k"], ["It shows me things I actually care about", S.agree.care, S.agree.of, "k"]]} />
      </Claim>

      <h2>So what does that do to the idea?</h2>
      <p>It shrinks it. The math still works: if one version of you scrolls longer, it gets more votes. But for these people, on average, the 1 a.m. version didn't scroll much longer. With their session lengths, the night would get about {pct(2 * S.nightMinutes, 2 * S.nightMinutes + 8 * S.dayMinutes)} of the votes for 20% of the opens, not the 67% in my example.</p>
      <p>It may matter more for some people than for others. And {pct(...S.over)} said they stayed on longer than they meant to that night, so nights still aren't fully a choice.</p>
      <p><a href="#semester">Try the semester with the survey's numbers</a></p>
      <h2>How much to trust this</h2>
      <ul>
        <li>These are people who got a link and felt like answering, so they don't stand for everyone.</li>
        <li>These answers came in over winter break, from December 26 to 29, when days and nights blur together. During a semester the answer could be different.</li>
        <li>People guessed how long they were on, and picked a range.</li>
        <li>Going together isn't causing. People who sleep badly may also scroll longer.</li>
        <li>"Leans that way" means a result that would look solid alone, but isn't after allowing for all seven I tested.</li>
      </ul>
    </div>
  );
}

function Claim({ title, verdict, note, children }: { title: string; verdict: Verdict; note: string; children: React.ReactNode }) {
  return <section className="claim"><div><h2>{title}</h2><p className="verdict" data-v={verdict}><i aria-hidden />{verdict}</p></div><div>{children}<p className="small">{note}</p></div></section>;
}
function Stack({ parts }: { parts: [string, number, string][] }) {
  return <div className="stack"><div>{parts.map(([n, v, c]) => <i key={n} className={c} style={{ flexGrow: v }}>{v}</i>)}</div><p className="key">{parts.map(([n, v, c]) => <span key={n}><i className={c} />{n}<span className="sr">: {v} people</span></span>)}</p></div>;
}
function Bars({ rows }: { rows: [string, number, number, string][] }) {
  return <dl className="rows">{rows.map(([n, a, b, c]) => <div key={n}><dt>{n}</dt><dd><span><i className={c} style={{ width: `${(a / b) * 100}%` }} /></span><b>{pct(a, b)}</b><small>{a} of {b}</small></dd></div>)}</dl>;
}
