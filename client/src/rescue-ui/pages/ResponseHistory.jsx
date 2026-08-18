import React, { useMemo, useState } from 'react';
import ResponseOverviewPanel from '../components/ResponseOverviewPanel';
import MissionHistoryTable from '../components/MissionHistoryTable';
import MissionDetailModal from '../components/MissionDetailModal';
import ResponsePerformancePanel from '../components/ResponsePerformancePanel';
import MissionOutcomesPanel from '../components/MissionOutcomesPanel';
import RecentActivityPanel from '../components/RecentActivityPanel';

import { useAsync } from '../hooks/useAsync';
import { useLiveClock } from '../hooks/useLiveClock';
import { fetchMissionHistory } from '../services/responseHistoryService';
import {
  computeOverview,
  computePerformance,
  computeOutcomeBreakdown,
} from '../services/missionStatsService';

export default function ResponseHistory() {
  const now = useLiveClock(60000);
  const { data: missions, loading, error } = useAsync(fetchMissionHistory, []);
  const [selectedMission, setSelectedMission] = useState(null);

  const overview = useMemo(() => (missions ? computeOverview(missions) : null), [missions]);
  const performance = useMemo(() => (missions ? computePerformance(missions) : null), [missions]);
  const outcomes = useMemo(() => (missions ? computeOutcomeBreakdown(missions) : null), [missions]);

  return (
    <>
      <h1 className="page-title">Response History</h1>
      <p className="page-sub">Operations you've handled, how they went, and your response performance.</p>

      <div style={{ marginBottom: 20 }}>
        <ResponseOverviewPanel overview={overview} loading={loading} />
      </div>

      <div className="dashboard-grid">
        <div className="stack">
          <MissionHistoryTable
            missions={missions}
            loading={loading}
            error={error}
            onSelectMission={setSelectedMission}
          />
        </div>

        <div className="stack">
          <ResponsePerformancePanel performance={performance} loading={loading} />
          <MissionOutcomesPanel outcomes={outcomes} loading={loading} />
          <RecentActivityPanel
            missions={missions}
            loading={loading}
            now={now}
            onSelectMission={setSelectedMission}
          />
        </div>
      </div>

      {selectedMission && (
        <MissionDetailModal mission={selectedMission} onClose={() => setSelectedMission(null)} />
      )}
    </>
  );
}
