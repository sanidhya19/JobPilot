import { useState } from "react";

export function useRunNow() {
  const [running, setRunning] = useState(false);
  const [lastRan, setLastRan] = useState(null);

  const runNow = async () => {
    setRunning(true);
    try {
      await fetch("/api/run", { method: "POST" });
      setLastRan(new Date().toLocaleTimeString());
    } finally {
      setRunning(false);
    }
  };

  return { running, lastRan, runNow };
}