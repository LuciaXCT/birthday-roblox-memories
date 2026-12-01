import React, { useState } from "react";
import { LuxuryDoor } from "./components/LuxuryDoor";
import { BirdGreeting } from "./components/BirdGreeting";
import { GardenRoadTrip } from "./components/GardenRoadTrip";
import { loadSavedData, type DriveMode, type VehicleType } from "./data/memories";

// brokie was here >:3 | @quieterdown! | 6767 gng
type Stage = "door" | "greeting" | "roadtrip";

export function App() {
  const [stage, setStage] = useState<Stage>("door");
  const [vehicle, setVehicle] = useState<VehicleType>("coupe");
  const [driveMode, setDriveMode] = useState<DriveMode>("auto");

  const initial = loadSavedData();
  const [config, setConfig] = useState(initial.config);
  const [memories, setMemories] = useState(initial.memories);

  return (
    <main className="app-shell">
      {stage === "door" && <LuxuryDoor onOpened={() => setStage("greeting")} />}

      {stage === "greeting" && (
        <BirdGreeting
          config={config}
          vehicle={vehicle}
          driveMode={driveMode}
          onSelectVehicle={setVehicle}
          onSelectDriveMode={setDriveMode}
          onStartJourney={() => setStage("roadtrip")}
        />
      )}

      {stage === "roadtrip" && (
        <GardenRoadTrip
          config={config}
          memories={memories}
          vehicle={vehicle}
          driveMode={driveMode}
          onChangeVehicle={setVehicle}
          onChangeDriveMode={setDriveMode}
          onUpdateData={(nextCfg, nextMem) => {
            setConfig(nextCfg);
            setMemories(nextMem);
          }}
        />
      )}
    </main>
  );
}

export default App;
