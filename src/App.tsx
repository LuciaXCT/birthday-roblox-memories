import React, { useState } from "react";
import { LuxuryDoor } from "./components/LuxuryDoor";
import { BirdGreeting } from "./components/BirdGreeting";
import { RobloxMemoryWorld } from "./components/RobloxMemoryWorld";

// brokie was here >:3 | @quieterdown! | 6767 gng
type Stage = "door" | "greeting" | "world";

export function App() {
  const [stage, setStage] = useState<Stage>("door");

  return (
    <main className="app-shell">
      {stage === "door" && <LuxuryDoor onOpened={() => setStage("greeting")} />}
      {stage === "greeting" && <BirdGreeting onContinue={() => setStage("world")} />}
      {stage === "world" && <RobloxMemoryWorld />}
    </main>
  );
}

export default App;
