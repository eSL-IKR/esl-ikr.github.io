import PortalIKR from './PortalIKR'; // Pastikan path ini betul mengikut folder bro
import AdminController from './mastery/AdminController';
import PwaController from './pwa/PwaController';

function App() {
  return (
    <>
      <PortalIKR />
      <AdminController />
      <PwaController />
    </>
  );
}

export default App;