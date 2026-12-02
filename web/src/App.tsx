import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { DomainsProvider } from './data/domainsStore';
import { GalleryPage } from './gallery/GalleryPage';
import { StationProvider, ViewportShell } from './shell';

function ShellRoute() {
  return (
    <DomainsProvider>
      <StationProvider>
        <ViewportShell />
      </StationProvider>
    </DomainsProvider>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/gallery" element={<GalleryPage />} />
      <Route path="*" element={<ShellRoute />} />
    </Routes>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
