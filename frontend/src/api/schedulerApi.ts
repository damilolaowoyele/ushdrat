
import { httpApi as api } from './http.api';
import type {
  CreateScheduledJob,
  JobExecution,
  ScheduledJob,
} from "../types/scheduler";

// const api = axios.create({
//   baseURL: "/api/v1/scheduler",
//   headers: {
//     "Content-Type": "application/json",
//   },
// });



export const schedulerApi = {
  async getTasks(): Promise<string[]> {
    const response = await api.get("/api/v1/scheduler/tasks");
    return response.data.tasks;
  },

  async getJobs(): Promise<ScheduledJob[]> {
    const response = await api.get("/api/v1/scheduler/jobs");
    return response.data.jobs;
  },

  async createJob(
    payload: CreateScheduledJob
  ): Promise<ScheduledJob> {
    const response = await api.post("/api/v1/scheduler/jobs", payload);
    return response.data.job;
  },

  async getExecutions(
    jobId: number
  ): Promise<JobExecution[]> {
    const response = await api.get(
      `/api/v1/scheduler/jobs/${jobId}/executions`
    );

    return response.data.executions;
  },

  async pauseJob(jobId: number): Promise<void> {
    await api.post(`/api/v1/scheduler/jobs/${jobId}/pause`);
  },

  async resumeJob(jobId: number): Promise<void> {
    await api.post(`/api/v1/scheduler/jobs/${jobId}/resume`);
  },

  async deleteJob(jobId: number): Promise<void> {
    await api.delete(`/api/v1/scheduler/jobs/${jobId}`);
  },
};