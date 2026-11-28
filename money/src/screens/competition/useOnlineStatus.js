import { useCallback, useEffect, useState } from 'react';

// Google's standard connectivity check: tiny, and not counted against our API's rate limit
const CHECK_URL = 'https://clients3.google.com/generate_204';
const EVERY_MS = 4000;
const TIMEOUT_MS = 5000;

const ping = async () => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${CHECK_URL}?t=${Date.now()}`, { signal: controller.signal });
    return res.status === 204;
  } catch (e) {
    return false;
  } finally {
    clearTimeout(timer);
  }
};

export default function useOnlineStatus(active) {
  const [online, setOnline] = useState(true);

  const check = useCallback(async () => {
    const result = await ping();
    setOnline(result);
    return result;
  }, []);

  useEffect(() => {
    if (!active) return undefined;
    check();
    const interval = setInterval(check, EVERY_MS);
    return () => clearInterval(interval);
  }, [active, check]);

  return { online, check };
}
