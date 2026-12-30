# Feed Lab

[![Test and deploy](https://github.com/abhichiu-dotcom/feed-lab/actions/workflows/deploy.yml/badge.svg)](https://github.com/abhichiu-dotcom/feed-lab/actions/workflows/deploy.yml)

Which version of you is your feed learning from: the one at 1 p.m., or the one at 1 a.m.?

**[Open the live app](https://abhichiu-dotcom.github.io/feed-lab/)**. It runs in your browser, and nothing you do is sent anywhere.

![The feed after a day session and a night session](docs/feed.png)

## The idea

Apps that learn from watch time treat every second as a vote. If you stay longer when you're tired, your most tired moments cast the most votes. I call this *state bias* in the research paper I'm writing about it.

In the paper's example, a student opens an app 8 times by day for 5 minutes and twice at night for 40. The night is **20% of the opens and 67% of the watch time**.

## What you can do

- **Scroll a small feed** by day and by night, while it shows what it's learning about you.
- **Change what counts as a vote**: watch time, one vote per session, or whether you said a post was worth it. The feed relearns from the same history, so only the rule changes.
- **Run a whole semester** for a made-up student, or with the session lengths from my survey, and compare two feeds side by side.
- **See what 93 people said** when I tested the idea on real habits.

![Fourteen weeks with two different rules](docs/semester.png)

## The survey didn't back up the main claim

State bias needs people to scroll longer late at night. I wrote down my predictions, then asked people about their last daytime session (before 6 p.m.) and their last late-night one (after 11 p.m.).

![What 93 people said, one prediction at a time](docs/survey.png)

| Prediction | What the answers showed | Verdict |
|---|---|---|
| Night sessions are longer | 32 longer, 15 the same, 29 shorter (p = 0.62) | Didn't hold up |
| They feel less worth it | 25 less, 34 the same, 16 more (p = 0.18) | Not clear |
| People are more worn out | 39% by day, 53% at night (p = 0.027) | Leans that way |
| Longer nights, feed less like the one they'd pick | Spearman r = -0.26 (p = 0.019) | Leans that way |
| Longer nights, more late bedtimes | r = 0.34 (p = 0.0022) | Held up |
| Longer nights, more schoolwork put off | r = 0.32 (p = 0.021) | Leans that way |
| Feeds keep people better than they interest them | 74% against 63% (p = 0.11) | Not clear |

"Leans that way" means p is under 0.05 alone, but not after a Holm correction for all seven tests. Day and night were compared within the same person, with Wilcoxon signed-rank tests for length and worth, and exact McNemar tests for feelings and agreement.

With the survey's average session lengths (44 minutes by day, 49 at night), the night gets about 22% of the votes for 20% of the opens. In my made-up example it was 67%.

**Limits.** 93 people who chose to answer a shared link, over winter break (December 26 to 29, 2026), guessing at their own time. Five were 13 to 17 and the rest were adults. Only totals are in this repository, because people agreed to their answers being used in the paper.

## What it doesn't show

This is a demonstration of an idea, not evidence. The student's tastes are assumptions, and as far as I know no study has measured state bias directly. Real recommenders use hundreds of signals, including time of day.

## The whole recommender is one file

[`src/model/rank.ts`](src/model/rank.ts) decides what a view is worth and what comes next. Change `votesFor` and the feed changes with it.

```
src/posts.ts            40 posts on eight topics
src/model/rank.ts       votes, learning, choosing the next post
src/model/semester.ts   the fourteen-week simulation
src/survey.ts           the survey's totals
src/ui/                 the four pages
tests/                  the paper's numbers, checked in code
```

## Run it yourself

You need Node 22.18 or newer.

```bash
npm install
npm run dev
npm test
```

## Related work

Mozilla's [The Algorithm](https://www.mozillafoundation.org/en/blog/the-best-way-to-understand-an-algorithm-build-one) also lets you watch a fictional feed learn about you. Feed Lab asks a narrower question: which of your moods it learns from.

Built with AI assistance.
