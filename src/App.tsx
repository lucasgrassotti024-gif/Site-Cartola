import { SceneCanvas } from './core/engine/SceneCanvas';
import { PlayerControls } from './core/controls/PlayerControls';
import { MangueiraEntrance } from './environments/mangueira/MangueiraEntrance';
import { BiographyHall } from './environments/biography/BiographyHall';
import { SongsUniverse } from './environments/songs/SongsUniverse';
import { DiscographyRoom } from './environments/discography/DiscographyRoom';
import { LegacyHall } from './environments/legacy/LegacyHall';
import { MuseumHUD } from './components/ui/MuseumHUD';
import { useMuseumStore } from './core/store';

export function App() {
  const currentEnvironment = useMuseumStore((s) => s.currentEnvironment);

  return (
    <main style={{ width: '100vw', height: '100vh', position: 'relative' }}>
      <SceneCanvas>
        <PlayerControls />
        {currentEnvironment === 'mangueira' && <MangueiraEntrance />}
        {currentEnvironment === 'biography' && <BiographyHall />}
        {currentEnvironment === 'songs' && <SongsUniverse />}
        {currentEnvironment === 'discography' && <DiscographyRoom />}
        {currentEnvironment === 'legacy' && <LegacyHall />}
      </SceneCanvas>
      <MuseumHUD />
    </main>
  );
}

export default App;
