import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { readProducts, syncProducts } from '../api/productApi';

// Shows a list from the database right away, then updates the database from the API if it is due
export default function useProducts(list) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [failed, setFailed] = useState(false);

  const showSaved = useCallback(async () => {
    try {
      setProducts(await readProducts(list));
    } catch (error) {
      console.log('Products read failed:', error?.message);
    }
  }, [list]);

  const load = useCallback(async (force = false) => {
    setLoading(true);
    await showSaved();
    try {
      if (await syncProducts(list, force)) await showSaved();
      setFailed(false);
    } catch (error) {
      console.log('Products sync failed:', error?.message);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, [list, showSaved]);

  // pull to refresh: ask the API even if the saved data is still fresh
  const reload = useCallback(async () => {
    setRefreshing(true);
    await load(true);
    setRefreshing(false);
  }, [load]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  return { products, loading, refreshing, failed, reload };
}
