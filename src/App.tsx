import { useEffect, useState } from "react";
import { About } from "./ui/About.tsx";
import { Scroll } from "./ui/Scroll.tsx";
import { Semester } from "./ui/Semester.tsx";
import { Survey } from "./ui/Survey.tsx";
import type { Mood } from "./model/rank.ts";

type Tab = "scroll" | "semester" | "survey" | "about";
const TABS: [Tab, string][] = [["scroll", "Your feed"], ["semester", "A whole semester"], ["survey", "What people said"], ["about", "How it works"]];
const fromHash = (): Tab => TABS.find(([k]) => `#${k}` === location.hash)?.[0] ?? "scroll";

export function App() {
  const [tab, setTab] = useState<Tab>(fromHash);
  const [mood, setMood] = useState<Mood>("day");
  useEffect(() => { const f = () => setTab(fromHash()); addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  useEffect(() => { scrollTo(0, 0); }, [tab]);
  useEffect(() => { document.documentElement.dataset.mood = tab === "scroll" ? mood : "day"; }, [mood, tab]);
  return (
    <>
      <header className="top">
        <a className="brand" href="#scroll"><i aria-hidden />Feed Lab</a>
        <nav>{TABS.map(([k, label]) => <a key={k} href={`#${k}`} aria-current={tab === k ? "page" : undefined}>{label}</a>)}</nav>
      </header>
      <main>
        <div hidden={tab !== "scroll"}><Scroll mood={mood} setMood={setMood} active={tab === "scroll"} /></div>
        {tab === "semester" && <Semester />}
        {tab === "survey" && <Survey />}
        {tab === "about" && <About />}
      </main>
    </>
  );
}
