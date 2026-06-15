import { useEffect } from "react";

export function useAutoRefresh(fn, intervalMs = 30000) {
  useEffect(() => {
    fn();
    const id = setInterval(fn, intervalMs);
    return () => clearInterval(id);
  }, []);
}