import { create } from "zustand";
import * as api from "../lib/api";

// --- Dashboard ---
export const useDashboardStore = create((set) => ({
  stats:    {},
  matches:  [],
  outreach: [],
  activity: [],
  fetchDashboard: async () => {
    const data = await api.getDashboard();
    set({ stats: data.stats, matches: data.matches, outreach: data.outreach, activity: data.activity });
  },
}));

// --- Jobs ---
export const useJobStore = create((set) => ({
  jobs:    [],
  loading: false,
  fetchJobs: async () => {
    set({ loading: true });
    const jobs = await api.getJobs();
    set({ jobs, loading: false });
  },
  applyToJob: async (jobId) => {
    await api.applyToJob(jobId);
    set((s) => ({ jobs: s.jobs.map((j) => j.id === jobId ? { ...j, status: "applied" } : j) }));
  },
  customiseResume: async (jobId) => {
    await api.customiseResume(jobId);
  },
}));

// --- Resume ---
export const useResumeStore = create((set) => ({
  source:    "",
  pdfUrl:    null,
  versions:  [],
  compiling: false,
  fetchResume: async () => {
    const data = await api.getResume();
    set({ source: data.source, versions: data.versions });
  },
  saveResume: async (source) => {
    await api.saveResume(source);
    set({ source });
  },
  compileResume: async (source) => {
    set({ compiling: true, pdfUrl: null });
    const { pdfUrl } = await api.compileResume(source);
    set({ compiling: false, pdfUrl });
  },
  loadVersion: async (versionId) => {
    const data = await api.getResumeVersion(versionId);
    set({ source: data.source });
  },
}));

// --- Outreach ---
export const useOutreachStore = create((set) => ({
  drafts:  [],
  loading: false,
  fetchDrafts: async () => {
    set({ loading: true });
    const drafts = await api.getOutreachDrafts();
    set({ drafts, loading: false });
  },
  approveDraft: async (id) => {
    await api.approveOutreachDraft(id);
    set((s) => ({ drafts: s.drafts.map((d) => d.id === id ? { ...d, status: "sent" } : d) }));
  },
  editDraft: async (id, body) => {
    await api.editOutreachDraft(id, body);
    set((s) => ({ drafts: s.drafts.map((d) => d.id === id ? { ...d, body } : d) }));
  },
  discardDraft: async (id) => {
    await api.discardOutreachDraft(id);
    set((s) => ({ drafts: s.drafts.filter((d) => d.id !== id) }));
  },
  generateDraft: async (params) => {
    set({ loading: true });
    const draft = await api.generateOutreachDraft(params);
    set((s) => ({ drafts: [draft, ...s.drafts], loading: false }));
  },
}));

// --- Tracker ---
export const useTrackerStore = create((set) => ({
  applications: [],
  loading:      false,
  fetchApplications: async () => {
    set({ loading: true });
    const applications = await api.getApplications();
    set({ applications, loading: false });
  },
  updateStatus: async (id, status) => {
    await api.updateApplicationStatus(id, status);
    set((s) => ({ applications: s.applications.map((a) => a.id === id ? { ...a, status } : a) }));
  },
}));

// --- Schedule ---
export const useScheduleStore = create((set) => ({
  config:   null,
  nextRuns: [],
  loading:  false,
  fetchConfig: async () => {
    set({ loading: true });
    const config = await api.getScheduleConfig();
    set({ config, loading: false });
  },
  toggleAutomation: async (key) => {
    set((s) => {
      const updated = { ...s.config, [key]: { ...s.config[key], enabled: !s.config?.[key]?.enabled } };
      api.saveScheduleConfig(updated);
      return { config: updated };
    });
  },
  saveConfig: async (updates) => {
    const config = await api.saveScheduleConfig(updates);
    set({ config });
  },
  fetchNextRuns: async () => {
    const nextRuns = await api.getNextRuns();
    set({ nextRuns });
  },
}));

// --- Logs ---
export const useLogsStore = create((set) => ({
  logs:    [],
  loading: false,
  fetchLogs: async () => {
    set({ loading: true });
    const logs = await api.getLogs();
    set({ logs, loading: false });
  },
}));