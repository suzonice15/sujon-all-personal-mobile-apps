import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { applyServerOrders, readOpenInvoices, readOrders } from '../db/orders';
import { fetchOrderStatuses } from '../api/orderApi';
import { getDeviceId } from '../db/earnings';

// opening a page again within this time does not ask the server again; pulling down always does
const FRESH_MS = 30 * 1000;
let syncedAt = 0;
let syncedKey = '';
let running = null;

const syncOrders = (force) => {
  if (!running) {
    running = (async () => {
      const invoices = await readOpenInvoices();
      // a new order is asked about at once
      const key = invoices.join(',');
      if (!invoices.length || (!force && key === syncedKey && Date.now() - syncedAt < FRESH_MS)) return;
      const deviceId = await getDeviceId();
      // the server takes 100 at a time
      for (let i = 0; i < invoices.length; i += 100) {
        await applyServerOrders(await fetchOrderStatuses(deviceId, invoices.slice(i, i + 100)));
      }
      syncedAt = Date.now();
      syncedKey = key;
    })().finally(() => { running = null; });
  }
  return running;
};

/**
 * The customer's orders from the phone, shown at once. The server is then asked what changed, and the phone's
 * copy is updated. `stale` means that asking failed, so what is shown may be old.
 */
export default function useMyOrders() {
  const [orders, setOrders] = useState(null);
  const [stale, setStale] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const focused = useRef(false);

  const load = useCallback(async (force) => {
    const show = async () => {
      const list = await readOrders();
      if (focused.current) setOrders(list);
    };
    try {
      await show();
    } catch (error) {
      console.log('Order history read failed:', error?.message);
      setOrders((list) => list || []);
      return;
    }
    try {
      await syncOrders(force);
      if (focused.current) setStale(false);
    } catch (error) {
      console.log('Order status check failed:', error?.message);
      if (focused.current) setStale(true);
    }
    // read again even after a failure: part of the orders may have been updated
    await show().catch(() => {});
  }, []);

  useFocusEffect(useCallback(() => {
    focused.current = true;
    load(false);
    return () => { focused.current = false; };
  }, [load]));

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await load(true);
    setRefreshing(false);
  }, [load]);

  return { orders, stale, refreshing, refresh };
}
