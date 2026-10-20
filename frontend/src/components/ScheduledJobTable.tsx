import {
  Button,
  Popconfirm,
  Space,
  Table,
  Tag,
  Tooltip,
  message,
} from "antd";

import {
  PauseCircleOutlined,
  PlayCircleOutlined,
  HistoryOutlined,
  DeleteOutlined,
} from "@ant-design/icons";

import type { ColumnsType } from "antd/es/table";

import dayjs from "dayjs";

import type { ScheduledJob } from "../types/scheduler";

interface Props {
  jobs: ScheduledJob[];
  loading: boolean;
  onPause: (job: ScheduledJob) => void;
  onResume: (job: ScheduledJob) => void;
  onDelete: (job: ScheduledJob) => void;
  onViewHistory: (job: ScheduledJob) => void;
}

export default function ScheduledJobsTable({
  jobs,
  loading,
  onPause,
  onResume,
  onDelete,
  onViewHistory,
}: Props) {
  const columns: ColumnsType<ScheduledJob> = [
    {
      title: "Operation",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Task",
      dataIndex: "task_name",
      key: "task_name",
    },
    {
      title: "Schedule",
      key: "schedule",
      render: (_, job) => {
        if (job.trigger_type === "interval") {
          return (
            <Tag color="blue">
              Every{" "}
              {JSON.stringify(job.schedule_config)}
            </Tag>
          );
        }

        if (job.trigger_type === "cron") {
          return (
            <Tag color="purple">
              Cron: {JSON.stringify(job.schedule_config)}
            </Tag>
          );
        }

        return <Tag>One-time</Tag>;
      },
    },
    {
      title: "Timezone",
      dataIndex: "timezone",
      key: "timezone",
    },
    {
      title: "Next Execution",
      dataIndex: "next_run_time",
      key: "next_run_time",
      render: (value: string | null) =>
        value
          ? dayjs(value).format("YYYY-MM-DD HH:mm:ss")
          : "Not scheduled",
    },
    {
      title: "Status",
      dataIndex: "enabled",
      key: "enabled",
      render: (enabled: boolean) =>
        enabled ? (
          <Tag color="success">Enabled</Tag>
        ) : (
          <Tag color="default">Disabled</Tag>
        ),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, job) => (
        <Space>
          <Tooltip title="Execution history">
            <Button
              icon={<HistoryOutlined />}
              onClick={() => onViewHistory(job)}
            />
          </Tooltip>

          {job.enabled ? (
            <Tooltip title="Pause">
              <Button
                icon={<PauseCircleOutlined />}
                onClick={() => onPause(job)}
              />
            </Tooltip>
          ) : (
            <Tooltip title="Resume">
              <Button
                icon={<PlayCircleOutlined />}
                onClick={() => onResume(job)}
              />
            </Tooltip>
          )}

          <Popconfirm
            title="Delete this scheduled operation?"
            description="This action cannot be undone."
            onConfirm={() => onDelete(job)}
            okText="Delete"
            cancelText="Cancel"
          >
            <Button
              danger
              icon={<DeleteOutlined />}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Table<ScheduledJob>
      rowKey="id"
      columns={columns}
      dataSource={jobs}
      loading={loading}
      pagination={{
        pageSize: 10,
        showSizeChanger: true,
      }}
      scroll={{ x: 1100 }}
    />
  );
}