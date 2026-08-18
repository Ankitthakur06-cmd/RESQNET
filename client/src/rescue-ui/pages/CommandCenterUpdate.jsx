import React, { useCallback, useRef, useState } from 'react';
import AssignedTeamPanel from '../components/AssignedTeamPanel';
import CommandCenterContactPanel from '../components/CommandCenterContactPanel';
import RequestAssistancePanel from '../components/RequestAssistancePanel';
import AssistanceRequestModal from '../components/AssistanceRequestModal';
import CommandCenterMessages from '../components/CommandCenterMessages';
import ActiveRequestsPanel from '../components/ActiveRequestsPanel';

import { useAsync } from '../hooks/useAsync';
import {
  fetchAssignedTeam,
  fetchCommandCenterStatus,
  fetchMessages,
  fetchActiveRequests,
} from '../services/commandCenterService';

export default function CommandCenterUpdate() {
  const { data: team, loading: teamLoading, error: teamError } = useAsync(fetchAssignedTeam, []);
  const { data: status, loading: statusLoading, error: statusError } = useAsync(fetchCommandCenterStatus, []);
  const { data: messagesData, loading: messagesLoading, error: messagesError } = useAsync(fetchMessages, []);
  const { data: requestsData, loading: requestsLoading, error: requestsError, reload: reloadRequests } =
    useAsync(fetchActiveRequests, []);

  const [messages, setMessages] = useState(null);
  React.useEffect(() => {
    if (messagesData) setMessages(messagesData);
  }, [messagesData]);

  const [openRequestType, setOpenRequestType] = useState(null); // 'UNITS' | 'RESOURCES' | 'OTHER' | null
  const composerRef = useRef(null);

  const handleMessageSent = useCallback((record) => {
    setMessages((prev) => [...(prev || []), record]);
  }, []);

  const handleFocusComposer = useCallback(() => {
    composerRef.current?.focus();
    composerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, []);

  const handleRequestSubmitted = useCallback(() => {
    reloadRequests();
  }, [reloadRequests]);

  return (
    <>
      <div className="cc-page-header">
        <div>
          <h1 className="page-title">Command Center Update</h1>
          <p className="page-sub">Direct communication and operational support from the Command Center.</p>
        </div>
        {!statusLoading && !statusError && status && (
          <div className={`connection-pill ${status.connected ? 'connected' : 'disconnected'}`}>
            <span className="connection-dot" />
            {status.connected ? 'Command Center Connected' : 'Command Center Disconnected'}
          </div>
        )}
      </div>

      <div className="dashboard-grid">
        <div className="stack">
          <AssignedTeamPanel team={team} loading={teamLoading} error={teamError} />
          <CommandCenterContactPanel
            status={status}
            loading={statusLoading}
            error={statusError}
            onFocusComposer={handleFocusComposer}
          />
          <RequestAssistancePanel onOpenRequest={setOpenRequestType} />
          <ActiveRequestsPanel requests={requestsData} loading={requestsLoading} error={requestsError} />
        </div>

        <div className="stack">
          <CommandCenterMessages
            ref={composerRef}
            messages={messages}
            loading={messagesLoading}
            error={messagesError}
            onMessageSent={handleMessageSent}
          />
        </div>
      </div>

      {openRequestType && (
        <AssistanceRequestModal
          requestType={openRequestType}
          onClose={() => setOpenRequestType(null)}
          onSubmitted={handleRequestSubmitted}
        />
      )}
    </>
  );
}
