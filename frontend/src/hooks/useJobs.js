import { useEffect } from "react";
import { useJobStore } from "../store";

export function useJobs() {
  const { jobs, loading, fetchJobs, applyToJob, customiseResume } = useJobStore();

  useEffect(() => {
    if (jobs.length === 0) fetchJobs();
  }, []);

  const topMatches  = jobs.filter((j) => j.matchScore >= 85);
  const newJobs     = jobs.filter((j) => j.status === "new");
  const appliedJobs = jobs.filter((j) => j.status === "applied");

  return { jobs, loading, topMatches, newJobs, appliedJobs, applyToJob, customiseResume };
}