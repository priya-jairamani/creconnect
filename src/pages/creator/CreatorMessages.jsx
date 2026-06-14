import { useState, useEffect, useRef, useCallback } from 'react';
import Avatar from '@/components/common/Avatar';
import Skeleton from '@/components/common/Skeleton';
import { clsx } from 'clsx';
import { messagesApi } from '@/api/messages.api';
import { useAuthContext } from '@/context/AuthContext';
import { useSocket } from '@/hooks/useSocket';

function getInitials(name = '') {
  return name.split(' ').map((p) => p[0]).join('').toUpperCase().slice(0, 2);
}

export default function CreatorMessages() {
  const { user, accessToken } = useAuthContext();
  const [conversations, setConversations] = useState([]);
  const [activeId,      setActiveId]      = useState(null);
  const [messages,      setMessages]      = useState([]);
  const [message,       setMessage]       = useState('');
  const [isLoading,     setIsLoading]     = useState(true);
  const [isSending,     setIsSending]     = useState(false);
  const [typing,        setTyping]        = useState(false);
  const bottomRef  = useRef(null);
  const typingTimer = useRef(null);

  const { emit } = useSocket('/chat', {
    token: accessToken,
    events: {
      'receive-message': (msg) => {
        if (msg.conversationId === activeId) {
          setMessages((prev) => [...prev, msg]);
        }
        setConversations((prev) =>
          prev.map((c) => c.id === msg.conversationId ? { ...c, lastMessage: msg.body, updatedAt: msg.createdAt } : c)
        );
      },
      'typing':      ({ conversationId, userId }) => {
        if (conversationId === activeId && userId !== user?.id) setTyping(true);
      },
      'stop-typing': ({ conversationId, userId }) => {
        if (conversationId === activeId && userId !== user?.id) setTyping(false);
      },
    },
  });

  useEffect(() => {
    messagesApi.getConversations().then(({ data }) => {
      const list = Array.isArray(data) ? data : (data?.data ?? []);
      setConversations(list);
      if (list.length) setActiveId(list[0].id);
      setIsLoading(false);
    }).catch(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    if (!activeId) return;
    emit('join-conversation', activeId);
    messagesApi.getMessages(activeId).then(({ data }) => {
      const list = Array.isArray(data) ? data : (data?.data ?? []);
      setMessages(list);
    }).catch(() => setMessages([]));
  }, [activeId, emit]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = useCallback(async () => {
    if (!message.trim() || !activeId || isSending) return;
    const body = message.trim();
    setMessage('');
    setIsSending(true);
    emit('stop-typing', { conversationId: activeId });
    try {
      const { data } = await messagesApi.sendMessage(activeId, { body });
      setMessages((prev) => [...prev, data]);
    } catch {}
    setIsSending(false);
  }, [message, activeId, isSending, emit]);

  const handleTyping = (e) => {
    setMessage(e.target.value);
    emit('typing', { conversationId: activeId });
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      emit('stop-typing', { conversationId: activeId });
    }, 1500);
  };

  const active = conversations.find((c) => c.id === activeId);
  const otherMember = active?.members?.find((m) => m.userId !== user?.id);
  const otherName = otherMember?.user?.brandProfile?.companyName
    || otherMember?.user?.creatorProfile?.displayName
    || otherMember?.user?.email
    || 'Unknown';

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg)' }}>
      {/* Sidebar */}
      <aside
        className="w-72 flex-shrink-0 flex flex-col border-r"
        style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <h2 className="font-semibold text-fg text-sm" style={{ fontFamily: 'Sora, sans-serif' }}>
            Messages
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto">
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 m-2 rounded-xl" />)
            : conversations.length === 0
              ? <p className="text-fg-muted text-sm p-4 text-center">No conversations yet</p>
              : conversations.map((conv) => {
                  const other = conv.members?.find((m) => m.userId !== user?.id);
                  const name = other?.user?.brandProfile?.companyName
                    || other?.user?.creatorProfile?.displayName
                    || other?.user?.email
                    || 'Unknown';
                  return (
                    <button
                      key={conv.id}
                      onClick={() => setActiveId(conv.id)}
                      className={clsx(
                        'w-full flex items-center gap-3 px-4 py-3 text-left transition-colors border-b',
                        conv.id === activeId ? 'bg-brand-500/10' : 'hover:bg-white/[0.03]'
                      )}
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <Avatar initials={getInitials(name)} size="sm" />
                      <div className="flex-1 min-w-0">
                        <h3
                          className="text-sm font-medium truncate"
                          style={{ color: conv.id === activeId ? 'var(--brand-400)' : 'var(--fg)' }}
                        >
                          {name}
                        </h3>
                        <p className="text-xs text-fg-muted truncate">{conv.lastMessage || 'No messages yet'}</p>
                      </div>
                    </button>
                  );
                })
          }
        </div>
      </aside>

      {/* Chat area */}
      <div className="flex-1 flex flex-col min-w-0">
        <div
          className="flex items-center justify-between px-6 py-4 border-b flex-shrink-0"
          style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <div className="flex items-center gap-3">
            <Avatar initials={getInitials(otherName)} size="md" />
            <div>
              <h2 className="font-semibold text-fg text-sm">{otherName}</h2>
              {typing
                ? <p className="text-xs text-brand-400">typing…</p>
                : <p className="text-xs text-success">Active now</p>
              }
            </div>
          </div>
          <div className="flex gap-2">
            {['📞', 'ℹ️'].map(icon => (
              <button
                key={icon}
                className="w-9 h-9 rounded-xl flex items-center justify-center text-base transition-colors hover:bg-white/5"
                style={{ border: '1px solid var(--border)' }}
              >
                {icon}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {!activeId ? (
            <div className="flex items-center justify-center h-full text-center text-fg-muted">
              <p className="text-sm">Select a conversation</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-center">
              <div>
                <p className="text-3xl mb-3">💬</p>
                <p className="text-fg text-sm font-medium">Start your conversation</p>
                <p className="text-fg-muted text-xs mt-1">Say hello to {otherName}</p>
              </div>
            </div>
          ) : (
            messages.map((m) => {
              const isMe = m.senderId === user?.id;
              return (
                <div key={m.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className="max-w-xs px-4 py-2.5 rounded-2xl text-sm"
                    style={
                      isMe
                        ? { background: 'linear-gradient(135deg, #6d5cff, #4c2dd1)', color: '#fff' }
                        : { background: 'var(--surface-2)', color: 'var(--fg)' }
                    }
                  >
                    {m.body}
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        <div
          className="flex items-center gap-3 px-6 py-4 border-t flex-shrink-0"
          style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <input
            type="text"
            value={message}
            onChange={handleTyping}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type your message…"
            className="flex-1 text-sm outline-none"
            style={{ background: 'transparent', color: 'var(--fg)' }}
            disabled={!activeId}
          />
          <button
            onClick={handleSend}
            disabled={!message.trim() || isSending || !activeId}
            className="px-4 py-2 text-white text-sm font-semibold rounded-xl transition-all disabled:opacity-50"
            style={{ background: 'linear-gradient(135deg, #6d5cff, #4c2dd1)' }}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
