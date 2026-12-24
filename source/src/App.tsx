import { useState } from "react";
import { PHONE } from "./data/story";
import { Menu } from "./parts/Menu";
import { Rehearsal } from "./parts/Rehearsal";
import { Agent } from "./sections/Agent";
import { Control } from "./sections/Control";
import { Hero } from "./sections/Hero";
import { KeepGoing } from "./sections/KeepGoing";
import { Models } from "./sections/Models";
import { Summit } from "./sections/Summit";
import { Team } from "./sections/Team";

export default function App() {
  /* the cairns built on the first screen still stand on the summit */
  const [built, setBuilt] = useState(0);
  return (
    <>
      <a className="skip" href="#agent">Skip to the content</a>
      <Menu />
      <main style={{ "--phone": PHONE } as React.CSSProperties}><Hero onBuilt={setBuilt} /><Agent /><Control /><KeepGoing /><Models /><Team /><Summit built={built} /></main>
      <Rehearsal />
    </>
  );
}
