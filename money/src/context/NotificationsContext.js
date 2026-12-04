import React, { createContext, useContext, useState, useCallback } from 'react';
import { getUnreadCount, fetchNotifications } from '../db/notifications';

const NotificationsContext = createContext({ unread: 0, refresh: () => {} });

export const NotificationsProvider = ({ children }) => {
  const [unread, setUnread] = useState(0);

  // { force: true } asks the server now, as when the notification page is opened
  const refresh = useCallback(async (options) => {
    await fetchNotifications(options);
    const count = await getUnreadCount();
    setUnread(count);
  }, []);

  return (
    <NotificationsContext.Provider value={{ unread, refresh }}>
      {children}
    </NotificationsContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationsContext);
