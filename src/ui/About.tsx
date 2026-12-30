export function About() {
  return (
    <div className="about">
      <h1>How it works</h1>
      <p>Apps that learn from watch time treat every second you spend as a vote for what you see next. When you're rested, you open the app and leave. When you're tired or upset, you stay. If so, your worst moments cast the most votes. The research paper behind this project calls that <b>state bias</b>.</p>
      <h2>The feed you scroll</h2>
      <p>There are 40 posts on eight topics. The feed times how long each one is on your screen and turns that into votes, using whichever rule you pick. The next post is drawn by those votes, except that 15% of the time it picks at random, to find out what else you'd stop for.</p>
      <p>Nothing you do here leaves your browser, and it's forgotten when you close the page.</p>
      <h2>The semester</h2>
      <p>The student stops for different things by day and by night. Each week, the feed learns from a mix of the two, weighted by votes. A feed that fits the mood they're in keeps them longer, which changes the votes for the next week.</p>
      <p>With the starting numbers, the night is 20% of the times they open the app and 67% of the watch time. That comes from the paper's own example: 8 opens of 5 minutes and 2 of 40. You can switch to the average session lengths from my survey, 44 minutes by day and 49 at night, and most of the effect goes away.</p>
      <h2>What to be careful about</h2>
      <ul>
        <li>This is a demonstration of an idea. It isn't proof that real feeds work this way, and as far as I know no study has measured state bias directly.</li>
        <li>My own <a href="#survey">survey of 93 people</a> didn't find clearly longer sessions late at night, which is what the idea depends on.</li>
        <li>Real recommenders use hundreds of signals, including time of day. This one uses only time, or your own answers.</li>
        <li>A long session isn't always a bad one. Sometimes you stay because you're enjoying it.</li>
        <li>Longer posts take longer to read, so they collect more seconds here too. Real apps correct for that.</li>
      </ul>
      <h2>Where the idea comes from</h2>
      <ul>
        <li><a href="https://doi.org/10.1145/2959100.2959190">Covington, Adams and Sargin (2016)</a>, on YouTube ranking videos by expected watch time.</li>
        <li><a href="https://doi.org/10.1287/mnsc.2022.03683">Kleinberg, Mullainathan and Raghavan (2023)</a>, on why behavior alone can't show what people really want.</li>
        <li><a href="https://doi.org/10.1257/aer.20210867">Allcott, Gentzkow and Song (2022)</a>, who estimate that 31% of social media use comes from self-control problems.</li>
        <li><a href="https://doi.org/10.1145/3534678.3539092">Zhan and others (2022)</a>, on correcting watch time for video length.</li>
      </ul>
      <p>Mozilla's <a href="https://www.mozillafoundation.org/en/blog/the-best-way-to-understand-an-algorithm-build-one">The Algorithm</a> is another good way to see a feed learn about you.</p>
      <p><a href="https://github.com/abhichiu-dotcom/feed-lab">Source code on GitHub</a></p>
    </div>
  );
}
