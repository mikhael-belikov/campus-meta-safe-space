import { CampusScene } from './scene/CampusScene';
import { SculptToolbar } from './avatar/SculptToolbar';
import { HudOverlay } from './components/hud/HudOverlay';

function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      <CampusScene />
      <SculptToolbar />
      <HudOverlay />
    </div>
  );
}

export default App;
