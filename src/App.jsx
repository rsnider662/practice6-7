import { useState } from 'react';
import ParkingSim from './ParkingSim';
import Analysis from './Analysis';
import Settings from './Settings';
import { loadSettings, saveSettings } from './Simulation';

export default function App() {
  const [settings, setSettings] = useState(loadSettings);
  const [runId, setRunId] = useState(0);

  function handleSaveSettings(newSettings) {
    saveSettings(newSettings);
    setSettings(newSettings);
    setRunId((value) => value + 1);
  }

  function handleRestart() {
    setRunId((value) => value + 1);
  }

  return (
    <div>
      <h1>Парковочный сервис</h1>

      <ParkingSim
        key={'sim' + runId}
        settings={settings}
        onRestart={handleRestart}
      />

      <hr />

      <Analysis key={'ana' + runId} settings={settings} />

      <hr />

      <Settings settings={settings} onSave={handleSaveSettings} />
    </div>
  );
}