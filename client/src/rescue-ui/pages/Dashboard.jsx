import React, { useCallback, useEffect, useMemo, useState } from 'react';
import SosDetailsPanel from '../components/SosDetailsPanel';
import MissionMetrics from '../components/MissionMetrics';
import LiveResponseMap from '../components/LiveResponseMap';
import AwaitingSOSPanel from '../components/AwaitingSOSPanel';
import ReportObstaclePanel from '../components/ReportObstaclePanel';

import { useAsync } from '../hooks/useAsync';
import { useLiveClock } from '../hooks/useLiveClock';
import { useRoute } from '../hooks/useRoute';

import {
  fetchTeam,
  fetchActiveAssignment,
  fetchActiveSOS,
  fetchSOSDetail,
  assignSOS,
  updateSOSStatus,
  fetchNearbyUnits,
  fetchHospitals,
  fetchShelters,
  fetchObstacles,
} from '../services/dataService';
import { useAuthStore } from '../../store/authStore';

function toAssignment(sos) {
  if (!sos) return null;
  return {
    sosId: sos.id,
    emergencyType: sos.emergencyType || 'Emergency assistance',
    location:
      sos.lat != null && sos.lng != null
        ? {
            address: `${sos.lat.toFixed(4)}, ${sos.lng.toFixed(4)}`,
            lat: sos.lat,
            lng: sos.lng,
          }
        : null,
    severity:
      sos.level === 'LEVEL_4'
        ? 'CRITICAL'
        : sos.level === 'LEVEL_3'
          ? 'HIGH'
          : sos.level === 'LEVEL_2'
            ? 'MODERATE'
            : 'LOW',
    status: sos.status,
    assignedUnit: sos.assignedRescueTeamId || null,
    createdAt: sos.createdAt,
  };
}

export default function Dashboard({ selectedSOSId: externalSelectedSOSId = null, onSOSSelectionHandled }) {
  const now = useLiveClock(1000);
  const currentUser = useAuthStore((state) => state.user);
  const rescueTeamId = currentUser?.id || null;

  const { data: team, loading: teamLoading } = useAsync(fetchTeam, []);
  const { data: nearbyUnits } = useAsync(fetchNearbyUnits, []);
  const { data: hospitals } = useAsync(fetchHospitals, []);
  const { data: shelters } = useAsync(fetchShelters, []);
  const { data: obstaclesData, reload: reloadObstacles } = useAsync(fetchObstacles, []);
  const [obstacles, setObstacles] = useState(null);

  const [pendingSOS, setPendingSOS] = useState([]);
  const [sosLoading, setSosLoading] = useState(true);
  const [sosError, setSosError] = useState(null);

  const [selectedSOS, setSelectedSOS] = useState(null);
  const [selectedLoading, setSelectedLoading] = useState(false);
  const [selectedError, setSelectedError] = useState(null);

  const [activeAssignment, setActiveAssignment] = useState(null);
  const [assignmentLoading, setAssignmentLoading] = useState(true);
  const [assignmentError, setAssignmentError] = useState(null);

  const [assigning, setAssigning] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [actionError, setActionError] = useState(null);

  const refreshSOS = useCallback(async () => {
    try {
      const [queue, assignment] = await Promise.all([
        fetchActiveSOS(),
        rescueTeamId ? fetchActiveAssignment(rescueTeamId) : Promise.resolve(null),
      ]);

      setPendingSOS(queue.filter((s) => s.status === 'PENDING'));
      setSosError(null);
      setActiveAssignment(assignment);
      setAssignmentError(null);
      setSosLoading(false);
      setAssignmentLoading(false);

      // Keep the selected incident current while it is open.
      if (selectedSOS?.id) {
        const fresh = queue.find((s) => s.id === selectedSOS.id);
        if (fresh) {
          const detail = await fetchSOSDetail(fresh.id);
          setSelectedSOS(detail);
        } else if (selectedSOS.status !== 'RESOLVED') {
          setSelectedSOS(null);
        }
      }
    } catch (error) {
      setSosLoading(false);
      setAssignmentLoading(false);
      setSosError(error?.message || 'Unable to load live SOS alerts.');
      setAssignmentError(error?.message || 'Unable to load active assignment.');
    }
  }, [rescueTeamId, selectedSOS?.id, selectedSOS?.status]);

  useEffect(() => {
    let cancelled = false;

    const initial = async () => {
      if (cancelled) return;
      await refreshSOS();
    };

    void initial();
    const timer = window.setInterval(() => {
      if (!cancelled) void refreshSOS();
    }, 5000);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [refreshSOS]);

  useEffect(() => {
    if (obstaclesData) setObstacles(obstaclesData);
  }, [obstaclesData]);

  const selectSOS = useCallback(async (id) => {
    setSelectedLoading(true);
    setSelectedError(null);
    setActionError(null);
    try {
      const detail = await fetchSOSDetail(id);
      setSelectedSOS(detail);
    } catch (error) {
      setSelectedError(error?.message || 'Unable to load SOS details.');
    } finally {
      setSelectedLoading(false);
      onSOSSelectionHandled?.();
    }
  }, [onSOSSelectionHandled]);

  useEffect(() => {
    if (externalSelectedSOSId) {
      void selectSOS(externalSelectedSOSId);
    }
  }, [externalSelectedSOSId, selectSOS]);

  const handleAssign = useCallback(async () => {
    if (!selectedSOS) return;
    setAssigning(true);
    setActionError(null);
    try {
      const updated = await assignSOS(selectedSOS.id);
      setSelectedSOS(updated);
      setActiveAssignment(updated);
      await refreshSOS();
    } catch (error) {
      setActionError(error?.message || 'Unable to respond to this SOS.');
    } finally {
      setAssigning(false);
    }
  }, [selectedSOS, refreshSOS]);

  const handleAdvanceStatus = useCallback(async (status) => {
    if (!selectedSOS) return;
    setUpdatingStatus(true);
    setActionError(null);
    try {
      const updated = await updateSOSStatus(selectedSOS.id, status);
      setSelectedSOS(updated);

      if (status === 'RESOLVED') {
        setActiveAssignment(null);
      } else {
        setActiveAssignment(updated);
      }

      await refreshSOS();
    } catch (error) {
      setActionError(error?.message || 'Unable to update SOS status.');
    } finally {
      setUpdatingStatus(false);
    }
  }, [selectedSOS, refreshSOS]);

  const assignment = activeAssignment;
  const assignmentForMap = useMemo(() => toAssignment(assignment), [assignment]);

  const { route, loading: routeLoading } = useRoute(
    team,
    assignmentForMap?.location
      ? { lat: assignmentForMap.location.lat, lng: assignmentForMap.location.lng }
      : null
  );

  const [pickingLocation, setPickingLocation] = useState(false);
  const [pickedLocation, setPickedLocation] = useState(null);

  const handleSelectOnMap = useCallback(() => setPickingLocation(true), []);
  const handlePickLocation = useCallback((loc) => {
    setPickedLocation(loc);
    setPickingLocation(false);
  }, []);
  const handleObstacleSubmitted = useCallback((record) => {
    setObstacles((prev) => [record, ...(prev || [])]);
    setPickedLocation(null);
    reloadObstacles();
  }, [reloadObstacles]);

  return (
    <>
      <h1 className="page-title">Operational Dashboard</h1>
      <p className="page-sub">
        Live SOS queue, active response, and operational map. Alerts refresh automatically.
      </p>

      <div className="dashboard-grid">
        <div className="stack">
          <MissionMetrics
            route={route}
            routeLoading={routeLoading}
            sosCreatedAt={assignment?.createdAt}
            now={now}
            hasAssignment={!!assignment}
          />
          <LiveResponseMap
            team={team}
            assignment={assignmentForMap}
            nearbyUnits={nearbyUnits || []}
            hospitals={hospitals || []}
            shelters={shelters || []}
            obstacles={obstacles || []}
            route={route}
            loading={teamLoading || assignmentLoading}
            pickingLocation={pickingLocation}
            onPickLocation={handlePickLocation}
            pickedLocation={pickedLocation}
          />
        </div>

        <div className="stack">
          <SosDetailsPanel
            assignment={assignment}
            loading={assignmentLoading}
            error={assignmentError}
            selected={selectedSOS}
            selectedLoading={selectedLoading}
            selectedError={selectedError}
            currentUserId={rescueTeamId}
            assigning={assigning}
            updatingStatus={updatingStatus}
            actionError={actionError}
            onAssign={handleAssign}
            onAdvanceStatus={handleAdvanceStatus}
          />
          <AwaitingSOSPanel
            team={team}
            sosList={pendingSOS}
            loading={sosLoading}
            error={sosError}
            now={now}
            onSelectSOS={selectSOS}
            selectedSOSId={selectedSOS?.id}
          />
          <ReportObstaclePanel
            onSubmitted={handleObstacleSubmitted}
            onSelectOnMap={handleSelectOnMap}
            selectedLocation={pickedLocation}
          />
        </div>
      </div>
    </>
  );
}
