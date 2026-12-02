import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { GalleryPage } from './gallery/GalleryPage';
import { StationProvider, ViewportShell } from './shell';

function ShellRoute() {
  return (
    <StationProvider>
      <ViewportShell />
    </StationProvider>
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
