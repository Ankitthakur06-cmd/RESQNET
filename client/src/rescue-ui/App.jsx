import React, { useState } from 'react';
import Sidebar from './layout/Sidebar';
import Topbar from './layout/Topbar';
import Dashboard from './pages/Dashboard';
import CommandCenterUpdate from './pages/CommandCenterUpdate';
import ResponseHistory from './pages/ResponseHistory';
import Settings from './pages/Settings';
import Placeholder from './pages/Placeholder';
import { useAsync } from './hooks/useAsync';
import { useLiveClock } from './hooks/useLiveClock';
import { fetchPendingSOS, fetchTeam } from './services/dataService';
import { fetchProfile } from './services/settingsService';

const PAGE_TITLES = {
  settings: 'Settings',
};

const KNOWN_PAGES = ['dashboard', 'command-center', 'response-history', 'settings'];

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [selectedSOSId, setSelectedSOSId] = useState(null);
  const now = useLiveClock(1000);
  const { data: pendingSOS, loading: sosLoading, error: sosError, reload: reloadPendingSOS } = useAsync(fetchPendingSOS, []);
  const { data: team } = useAsync(fetchTeam, []);
  const { data: profile } = useAsync(fetchProfile, []);

  React.useEffect(() => {
    const timer = window.setInterval(() => {
      void reloadPendingSOS();
    }, 5000);
    return () => window.clearInterval(timer);
  }, [reloadPendingSOS]);

  const handleNavigate = (nextPage) => {
    setPage(nextPage);
    setMobileNavOpen(false);
  };

  return (
    <div className="app-shell">
      <Sidebar
        activePage={page}
        onNavigate={handleNavigate}
        responderName={profile?.name}
        responderId={profile?.responderId}
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
      />
      {mobileNavOpen && (
        <div className="mobile-nav-backdrop" onClick={() => setMobileNavOpen(false)} />
      )}
      <div className="main-col">
        <Topbar
          pendingSOS={pendingSOS || []}
          sosLoading={sosLoading}
          sosError={sosError}
          team={team}
          now={now}
          onMenuClick={() => setMobileNavOpen(true)}
          onSelectSOS={(id) => {
            setSelectedSOSId(id);
            setPage('dashboard');
          }}
        />
        <div className="content">
          {page === 'dashboard' && (
            <Dashboard
              selectedSOSId={selectedSOSId}
              onSOSSelectionHandled={() => setSelectedSOSId(null)}
            />
          )}
          {page === 'command-center' && <CommandCenterUpdate />}
          {page === 'response-history' && <ResponseHistory />}
          {page === 'settings' && <Settings />}
          {!KNOWN_PAGES.includes(page) && <Placeholder title={PAGE_TITLES[page]} />}
        </div>
      </div>
    </div>
  );
}