import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

interface StationPlaceholderProps {
  station: string;
  title: string;
}

function StationPlaceholder({ station, title }: StationPlaceholderProps) {
  return (
    <main className="r1-shell" data-testid={`route-${station}`}>
      <h1 className="r1-title">{title}</h1>
      <p className="r1-meta">VetaOS R1 Scaffold · {station}</p>
    </main>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/life" replace />} />
      <Route path="/life" element={<StationPlaceholder station="life" title="Life" />} />
      <Route path="/school" element={<StationPlaceholder station="school" title="School" />} />
      <Route path="/fitness" element={<StationPlaceholder station="fitness" title="Fitness" />} />
      <Route path="/money" element={<StationPlaceholder station="money" title="Money" />} />
      <Route
        path="/knowledge"
        element={<StationPlaceholder station="knowledge" title="Knowledge" />}
      />
      <Route path="/settings" element={<StationPlaceholder station="settings" title="Settings" />} />
      <Route path="/engine" element={<Navigate to="/engine/map" replace />} />
      <Route
        path="/engine/map"
        element={<StationPlaceholder station="engine-map" title="Engine — Map" />}
      />
      <Route
        path="/engine/pipelines"
        element={<StationPlaceholder station="engine-pipelines" title="Engine — Pipelines" />}
      />
      <Route
        path="/engine/fleet"
        element={<StationPlaceholder station="engine-fleet" title="Engine — Fleet" />}
      />
      <Route
        path="/engine/overview"
        element={<StationPlaceholder station="engine-overview" title="Engine — Overview" />}
      />
      <Route
        path="/engine/system"
        element={<StationPlaceholder station="engine-system" title="Engine — System" />}
      />
      <Route
        path="/engine/workspaces"
        element={<StationPlaceholder station="engine-workspaces" title="Engine — Workspaces" />}
      />
      <Route
        path="/gallery"
        element={<StationPlaceholder station="gallery" title="Design Gallery" />}
      />
      <Route path="*" element={<Navigate to="/life" replace />} />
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
