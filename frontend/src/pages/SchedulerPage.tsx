import {
  Button,
  Card,
  Space,
  Typography,
  message,
} from "antd";

import {
  PlusOutlined,
  ReloadOutlined,
} from "@ant-design/icons";

import { useCallback, useEffect, useState } from "react";

import { schedulerApi } from "../api/schedulerApi";

import SchedulerStats from "../components/SchedulerStats";
import ScheduledJobsTable from "../components/ScheduledJobTable";
import ScheduleForm from "../components/ScheduleForm";
import ExecutionHistoryTable from "../components/ExecutionHistoryTable";

import type {
  CreateScheduledJob,
  JobExecution,
  ScheduledJob,
} from "../types/scheduler";

export default function SchedulerPage() {
  const [jobs, setJobs] = useState<ScheduledJob[]>([]);
  const [tasks, setTasks] = useState<string[]>([]);

  const [executions, setExecutions] = useState<
    JobExecution[]
  >([]);

  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] =
    useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [historyOpen, setHistoryOpen] =
    useState(false);

  const [selectedJob, setSelectedJob] =
    useState<ScheduledJob | null>(null);

  const [statsExecutions, setStatsExecutions] =
    useState<JobExecution[]>([]);

  const loadJobs = useCallback(async () => {
    setLoading(true);

    try {
      const result = await schedulerApi.getJobs();
      setJobs(result);
    } catch {
      message.error("Failed to load scheduled jobs");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadTasks = useCallback(async () => {
    try {
      setTasks(await schedulerApi.getTasks());
    } catch {
      message.error("Failed to load available tasks");
    }
  }, []);

  const loadRecentExecutions = useCallback(
    async (currentJobs: ScheduledJob[]) => {
      try {
        const results = await Promise.all(
          currentJobs.map((job) =>
            schedulerApi.getExecutions(job.id)
          )
        );

        const combined = results
          .flat()
          .sort((a, b) => b.id - a.id)
          .slice(0, 100);

        setStatsExecutions(combined);
      } catch {
        message.error(
          "Failed to load execution statistics"
        );
      }
    },
    []
  );

  useEffect(() => {
    void loadTasks();
    void loadJobs();
  }, [loadTasks, loadJobs]);

  useEffect(() => {
    void loadRecentExecutions(jobs);
  }, [jobs, loadRecentExecutions]);

  const handleCreate = async (
    values: CreateScheduledJob
  ) => {
    await schedulerApi.createJob(values);

    message.success("Schedule created successfully");

    setFormOpen(false);

    await loadJobs();
  };

  const handlePause = async (job: ScheduledJob) => {
    try {
      await schedulerApi.pauseJob(job.id);

      message.success("Schedule paused");

      await loadJobs();
    } catch {
      message.error("Failed to pause schedule");
    }
  };

  const handleResume = async (job: ScheduledJob) => {
    try {
      await schedulerApi.resumeJob(job.id);

      message.success("Schedule resumed");

      await loadJobs();
    } catch {
      message.error("Failed to resume schedule");
    }
  };

  const handleDelete = async (job: ScheduledJob) => {
    try {
      await schedulerApi.deleteJob(job.id);

      message.success("Schedule deleted");

      await loadJobs();
    } catch {
      message.error("Failed to delete schedule");
    }
  };

  const handleViewHistory = async (
    job: ScheduledJob
  ) => {
    setSelectedJob(job);
    setHistoryOpen(true);
    setHistoryLoading(true);

    try {
      const result =
        await schedulerApi.getExecutions(job.id);

      setExecutions(result);
    } catch {
      message.error(
        "Failed to load execution history"
      );

      setExecutions([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  const refresh = async () => {
    await loadJobs();
  };

  return (
    <div style={{ padding: 24 }}>
      <Space
        align="center"
        style={{
          width: "100%",
          justifyContent: "space-between",
          marginBottom: 24,
        }}
      >
        <div>
          <Typography.Title level={2}>
            Scheduler Management
          </Typography.Title>

          <Typography.Text type="secondary">
            Manage automated operations and monitor
            their execution history.
          </Typography.Text>
        </div>

        <Space>
          <Button
            icon={<ReloadOutlined />}
            onClick={refresh}
          >
            Refresh
          </Button>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setFormOpen(true)}
          >
            Create Schedule
          </Button>
        </Space>
      </Space>

      <SchedulerStats
        jobs={jobs}
        executions={statsExecutions}
      />

      <Card
        title="Scheduled Operations"
        style={{ marginTop: 24 }}
        styles={{ body: { padding: 0 }}}
      >
        <ScheduledJobsTable
          jobs={jobs}
          loading={loading}
          onPause={handlePause}
          onResume={handleResume}
          onDelete={handleDelete}
          onViewHistory={handleViewHistory}
        />
      </Card>

      <ScheduleForm
        open={formOpen}
        tasks={tasks}
        onCancel={() => setFormOpen(false)}
        onSubmit={handleCreate}
      />

      <ExecutionHistoryTable
        open={historyOpen}
        jobName={selectedJob?.name || ""}
        executions={executions}
        loading={historyLoading}
        onClose={() => {
          setHistoryOpen(false);
          setSelectedJob(null);
        }}
      />
    </div>
  );
}