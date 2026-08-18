import React, { useEffect, useRef, useState } from 'react';
import { MessageSquare, Send, Loader2 } from 'lucide-react';
import { formatClockTime } from '../services/timeService';
import { sendMessage } from '../services/commandCenterService';

const CommandCenterMessages = React.forwardRef(function CommandCenterMessages(
  { messages, loading, error, onMessageSent },
  composerRef
) {
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const listEndRef = useRef(null);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ block: 'nearest' });
  }, [messages?.length]);

  async function handleSend(e) {
    e?.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || sending) return;
    setSending(true);
    try {
      const record = await sendMessage(trimmed);
      onMessageSent?.(record);
      setDraft('');
    } finally {
      setSending(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      handleSend(e);
    }
  }

  return (
    <div className="card card-pad">
      <div className="card-header">
        <div className="card-title">
          <MessageSquare size={15} />
          Command Center Messages
        </div>
      </div>

      <div className="cc-messages-list">
        {loading && (
          <div className="empty-state" style={{ padding: '18px 8px' }}>
            <Loader2 size={18} className="spin" />
            <span>Loading messages…</span>
          </div>
        )}

        {!loading && error && (
          <div className="empty-state" style={{ padding: '18px 8px' }}>
            <span>Unable to load messages.</span>
          </div>
        )}

        {!loading && !error && (!messages || messages.length === 0) && (
          <div className="empty-state" style={{ padding: '18px 8px' }}>
            <span>No messages yet.</span>
          </div>
        )}

        {!loading && !error && messages && messages.map((m) => {
          const isUser = m.senderType === 'USER';
          return (
            <div key={m.id} className={`cc-message ${isUser ? 'cc-message-user' : 'cc-message-cc'}`}>
              <div className="cc-message-meta">
                <span className="cc-message-sender">{m.sender}</span>
                <span className="cc-message-time">{formatClockTime(m.timestamp)}</span>
              </div>
              <div className="cc-message-bubble">{m.message}</div>
            </div>
          );
        })}
        <div ref={listEndRef} />
      </div>

      <form className="cc-composer" onSubmit={handleSend}>
        <input
          ref={composerRef}
          className="form-input"
          type="text"
          placeholder="Type a message…"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button type="submit" className="btn btn-primary" disabled={!draft.trim() || sending}>
          <Send size={14} />
          Send
        </button>
      </form>
    </div>
  );
});

export default CommandCenterMessages;
