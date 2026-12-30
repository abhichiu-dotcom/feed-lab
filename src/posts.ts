/** Every post is made up for this demo, apart from the science facts. */
export const TOPICS = {
  campus: { name: "Campus", color: "#0F7B6C" },
  cooking: { name: "Cooking", color: "#B4491F" },
  science: { name: "Science", color: "#1F5FBF" },
  study: { name: "Study help", color: "#4E6B1E" },
  arguments: { name: "Arguments", color: "#B3203A" },
  lives: { name: "Perfect lives", color: "#A83279" },
  drama: { name: "Drama", color: "#6A3FB5" },
  soothing: { name: "Oddly soothing", color: "#2B6A80" },
} as const;
export type Topic = keyof typeof TOPICS;
export const TOPIC_KEYS = Object.keys(TOPICS) as Topic[];
export type Post = { id: string; topic: Topic; title: string; body: string };

const raw: Record<Topic, [string, string][]> = {
  campus: [
    ["Free coffee in the library until 4", "Second floor, by the printers. They ran out last week by 2:30, so don't trust the sign."],
    ["Club fair moved to the gym", "It's going to rain. Same time, same tables, and the juggling club has promised to stay outside anyway."],
    ["Lost: one green water bottle", "Covered in stickers, one of them is a goose. It has been to three different finals with me. Please."],
    ["The 8 a.m. shuttle now leaves at 7:55", "Nobody announced it. A driver told me while I was running."],
    ["Intramural badminton needs two more", "No skill needed. Last season we lost every game and had the best snacks in the league."],
  ],
  cooking: [
    ["Dal in 25 minutes, one pot", "Red lentils, turmeric, salt, water. Fry garlic and cumin in ghee at the end and pour it on top. That last step is the whole recipe."],
    ["Stop boiling your eggs from cold", "Start them in boiling water. Six and a half minutes, then ice. The shell comes off in two pieces."],
    ["The rice trick my roommate swears by", "Rinse, rest it for ten minutes, and never lift the lid. If you looked, you started over."],
    ["Five-ingredient tomato pasta", "Tomatoes, garlic, butter, salt, pasta. Save a cup of the water. The water is the sauce."],
    ["What to do with half an onion", "Slice it thin, cover it with lime and salt, wait fifteen minutes. Everything you eat this week is now better."],
  ],
  science: [
    ["Sharks are older than trees", "Sharks go back around 450 million years. The first trees came along tens of millions of years later."],
    ["A day on Venus is longer than its year", "It takes 243 Earth days to spin once and only 225 to go around the Sun."],
    ["Octopuses have three hearts", "Two pump blood through the gills and one sends it around the body. That one stops when they swim, which may be why they'd rather crawl."],
    ["Bananas are berries. Strawberries aren't.", "In botany, a berry grows from a single ovary with the seeds inside. Nobody asked the strawberry."],
    ["Wombats make cube-shaped poop", "The walls of their intestines stretch unevenly, which shapes it into blocks. Researchers won an Ig Nobel Prize for working it out."],
  ],
  study: [
    ["Close the notes and write what you remember", "It feels worse than rereading and works much better. The struggle is the part that sticks."],
    ["How I got through organic chemistry", "Ten problems a day, every day. Not twenty on Sunday. I failed the first quiz and stopped being clever about it."],
    ["Office hours are for people who are lost", "You don't need a smart question. \"I understood it until here\" is a complete sentence."],
    ["Start essays in the middle", "Write the paragraph you already know. The introduction gets easy once there's something to introduce."],
    ["Your 25-minute timer isn't magic", "The rule that matters is the phone goes in another room. The timer is just there to tell you when to get it."],
  ],
  arguments: [
    ["\"If you split the bill evenly, you're a bad friend\"", "4,812 replies and it's getting worse. Someone has posted a spreadsheet. Someone else has posted their divorce."],
    ["He said pineapple pizza is a personality flaw", "She replied with a nine-part thread. Part six mentions his mother. Part seven is just the word \"anyway\"."],
    ["\"Nobody actually likes running\"", "The runners have arrived. The runners are furious. The runners have attached their heart rate data."],
    ["Teacher bans the word \"literally\"", "Parents are divided, students are delighted, and one linguist is typing something very, very long."],
    ["\"People who are always late don't respect you\"", "The top comment disagrees. The second comment came in forty minutes after everyone had gone home."],
  ],
  lives: [
    ["My 5 a.m. morning, no filter", "Ice bath, journal, lemon water, sunrise run, then I answer emails from the kitchen island. Anyone can do this."],
    ["How I retired at 26", "I just stopped buying coffee. And I had some help early on. But mostly the coffee."],
    ["We did the kitchen again", "The old one was only two years old, but it didn't feel like us anymore. Swipe to see the second island."],
    ["He planned all of this in a week", "Candles, a string quartet, my grandmother flown in as a surprise. I only said I liked the beach once."],
    ["What I eat in a day at the villa", "Mostly fruit. The chef is so sweet about it. The light here does something to everybody's skin."],
  ],
  drama: [
    ["She found the second phone", "It was in the cereal box. The good cereal, the one he always said he didn't like. Part 2 is up now."],
    ["My roommate's \"cousin\" isn't her cousin", "Three months. Three months he has been eating my yogurt under a false identity."],
    ["The wedding was called off by the florist", "Not the bride. Not the groom. The florist walked up, took the microphone, and said \"I think everyone should know.\""],
    ["They unfollowed each other at 2:14 a.m.", "Then he liked a photo from 2023. Then she posted a song. Fans have a timeline and it's color coded."],
    ["My boss replied all", "To the whole company. About someone in the company. Who then replied all. I've never read an email so slowly."],
  ],
  soothing: [
    ["Pressure washing a very old driveway", "One clean stripe. Then the next one, exactly touching it. There are forty stripes to go and nobody is in a hurry."],
    ["A shelf being sanded, start to finish", "The grain comes up slowly. The sound is like rain on something soft. He never says a word."],
    ["Every pencil in the box, sharpened", "All the shavings come off in one long curl. All sixty-four of them. It's in color order."],
    ["Honey going back into the jar", "They filmed it falling and played it in reverse. It folds itself up off the toast like it changed its mind."],
    ["A train crossing Norway, no talking", "Snow, tunnel, snow, lake, tunnel. There's a small light in one window of one house. Then snow."],
  ],
};
export const POSTS: Post[] = TOPIC_KEYS.flatMap((topic) => raw[topic].map(([title, body], i) => ({ id: `${topic}-${i}`, topic, title, body })));
