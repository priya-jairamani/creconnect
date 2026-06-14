import { createContext, useContext, useReducer, useCallback, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { io } from 'socket.io-client';
import { notificationsApi } from '@/api/notifications.api';
import { useAuthContext } from './AuthContext';

const initialState = {
  notifications: [],
  unreadCount:   0,
  isLoading:     false,
};

const NOTIF_ACTIONS = {
  SET:         'SET',
  SET_UNREAD:  'SET_UNREAD',
  MARK_READ:   'MARK_READ',
  MARK_ALL:    'MARK_ALL',
  ADD:         'ADD',
  SET_LOADING: 'SET_LOADING',
};

function notifReducer(state, { type, payload }) {
  switch (type) {
    case NOTIF_ACTIONS.SET_LOADING:
      return { ...state, isLoading: payload };
    case NOTIF_ACTIONS.SET:
      return { ...state, isLoading: false, notifications: payload, unreadCount: payload.filter((n) => !n.isRead).length };
    case NOTIF_ACTIONS.SET_UNREAD:
      return { ...state, unreadCount: payload };
    case NOTIF_ACTIONS.ADD:
      return { ...state, notifications: [payload, ...state.notifications], unreadCount: state.unreadCount + 1 };
    case NOTIF_ACTIONS.MARK_READ:
      return {
        ...state,
        notifications: state.notifications.map((n) => n.id === payload ? { ...n, isRead: true } : n),
        unreadCount: Math.max(0, state.unreadCount - 1),
      };
    case NOTIF_ACTIONS.MARK_ALL:
      return { ...state, notifications: state.notifications.map((n) => ({ ...n, isRead: true })), unreadCount: 0 };
    default:
      return state;
  }
}

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const [state, dispatch] = useReducer(notifReducer, initialState);
  const { isAuthenticated, accessToken } = useAuthContext();
  const socketRef = useRef(null);

  // ── Fetch notifications from API ───────────────────────────────────
  const fetchNotifications = useCallback(async () => {
    if (!isAuthenticated) return;
    dispatch({ type: NOTIF_ACTIONS.SET_LOADING, payload: true });
    try {
      const { data } = await notificationsApi.getAll();
      dispatch({ type: NOTIF_ACTIONS.SET, payload: data || [] });
    } catch {
      dispatch({ type: NOTIF_ACTIONS.SET_LOADING, payload: false });
    }
  }, [isAuthenticated]);

  // ── Connect WebSocket for real-time pushes ─────────────────────────
  useEffect(() => {
    if (!isAuthenticated || !accessToken) return;

    const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:5000';
    const socket = io(`${WS_URL}/notifications`, {
      auth: { token: accessToken },
      transports: ['websocket'],
    });

    socket.on('notification', (notif) => {
      dispatch({ type: NOTIF_ACTIONS.ADD, payload: notif });
    });

    socket.on('unread-count', ({ count }) => {
      dispatch({ type: NOTIF_ACTIONS.SET_UNREAD, payload: count });
    });

    socketRef.current = socket;
    fetchNotifications();

    return () => { socket.disconnect(); };
  }, [isAuthenticated, accessToken, fetchNotifications]);

  const markRead = useCallback(async (id) => {
    dispatch({ type: NOTIF_ACTIONS.MARK_READ, payload: id });
    await notificationsApi.markRead(id).catch(() => {});
  }, []);

  const markAllRead = useCallback(async () => {
    dispatch({ type: NOTIF_ACTIONS.MARK_ALL });
    await notificationsApi.markAllRead().catch(() => {});
  }, []);

  const push = useCallback((notification) => {
    dispatch({ type: NOTIF_ACTIONS.ADD, payload: { ...notification, id: Date.now().toString(), isRead: false } });
  }, []);

  return (
    <NotificationContext.Provider value={{ ...state, fetchNotifications, markRead, markAllRead, push }}>
      {children}
    </NotificationContext.Provider>
  );
}

NotificationProvider.propTypes = { children: PropTypes.node.isRequired };

export const useNotificationContext = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotificationContext must be inside NotificationProvider');
  return ctx;
};
