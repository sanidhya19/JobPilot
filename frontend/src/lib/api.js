const BASE = "";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  if (!res.ok) throw new Error(`API error ${res.status}: ${path}`);
  return res.json();
}

const get  = (path)       => request(path);
const post = (path, body) => request(path, { method: "POST",   body: JSON.stringify(body) });
const put  = (path, body) => request(path, { method: "PUT",    body: JSON.stringify(body) });
const del  = (path)       => request(path, { method: "DELETE" });

// Dashboard
export const getDashboard = () => get("/api/dashboard");

// Jobs
export const getJobs         = ()       => get("/api/jobs");
export const applyToJob      = (jobId)  => post(`/api/jobs/${jobId}/apply`);
export const customiseResume = (jobId)  => post(`/api/jobs/${jobId}/customise`);

// Resume
export const getResume        = ()          => get("/api/resume");
export const saveResume       = (source)    => put("/api/resume", { source });
export const compileResume    = (source)    => post("/api/resume/compile", { source });
export const getResumeVersion = (versionId) => get(`/api/resume/versions/${versionId}`);

// Outreach
export const getOutreachDrafts     = ()         => get("/api/outreach");
export const approveOutreachDraft  = (id)       => post(`/api/outreach/${id}/approve`);
export const editOutreachDraft     = (id, body) => put(`/api/outreach/${id}`, { body });
export const discardOutreachDraft  = (id)       => del(`/api/outreach/${id}`);
export const generateOutreachDraft = (params)   => post("/api/outreach/generate", params);

// Tracker
export const getApplications         = ()             => get("/api/tracker");
export const updateApplicationStatus = (id, status)   => put(`/api/tracker/${id}`, { status });

// Schedule
export const getScheduleConfig  = ()       => get("/api/schedule");
export const saveScheduleConfig = (config) => put("/api/schedule", config);
export const getNextRuns        = ()       => get("/api/schedule/next-runs");

// Logs
export const getLogs = () => get("/api/logs");

// Preferences
export const getPreferences  = ()       => get("/api/preferences");
export const savePreferences = (prefs)  => put("/api/preferences", prefs);