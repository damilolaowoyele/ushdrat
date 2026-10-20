import {
  Alert,
  Descriptions,
  Drawer,
  Table,
  Tag,
  Typography,
} from "antd";

import type { ColumnsType } from "antd/es/table";

import dayjs from "dayjs";

import type {
  JobExecution,
  ExecutionStatus,
} from "../types/scheduler";

interface Props {
  open: boolean;
  jobName: string;
  executions: JobExecution[];
  loading: boolean;
  onClose: () => void;
}

const statusColors: Record<
  ExecutionStatus,
  string
> = {
  pending: "default",
  running: "processing",
  success: "success",
  failed: "error",
  skipped: "warning",
};

export default function ExecutionHistoryTable({
  open,
  jobName,
  executions,
  loading,
  onClose,
}: Props) {
  const columns: ColumnsType<JobExecution> = [
    {
      title: "Execution ID",
      dataIndex: "id",
      key: "id",
      width: 110,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: ExecutionStatus) => (
        <Tag color={statusColors[status]}>
          {status.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: "Started",
      dataIndex: "started_at",
      key: "started_at",
      render: (value: string | null) =>
        value
          ? dayjs(value).format("YYYY-MM-DD HH:mm:ss")
          : "—",
    },
    {
      title: "Finished",
      dataIndex: "finished_at",
      key: "finished_at",
      render: (value: string | null) =>
        value
          ? dayjs(value).format("YYYY-MM-DD HH:mm:ss")
          : "—",
    },
    {
      title: "Duration",
      key: "duration",
      render: (_, execution) => {
        if (
          !execution.started_at ||
          !execution.finished_at
        ) {
          return "—";
        }

        const duration = dayjs(
          execution.finished_at
        ).diff(
          dayjs(execution.started_at),
          "second",
          true
        );

        return `${duration.toFixed(2)} sec`;
      },
    },
    {
      title: "Details",
      key: "details",
      render: (_, execution) => {
        if (execution.error_message) {
          return (
            <Alert
              type="error"
              showIcon
              message="Execution failed"
              description={execution.error_message}
            />
          );
        }

        if (execution.result) {
          return (
            <Typography.Paragraph
              style={{ marginBottom: 0 }}
            >
              <pre
                style={{
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                  maxWidth: 300,
                }}
              >
                {JSON.stringify(
                  execution.result,
                  null,
                  2
                )}
              </pre>
            </Typography.Paragraph>
          );
        }

        return "—";
      },
    },
  ];

  return (
    <Drawer
      title={`Execution History — ${jobName}`}
      open={open}
      onClose={onClose}
      width={1000}
    >
      <Descriptions
        column={1}
        style={{ marginBottom: 24 }}
      >
        <Descriptions.Item label="Total Loaded Executions">
          {executions.length}
        </Descriptions.Item>

        <Descriptions.Item label="Successful">
          {
            executions.filter(
              (item) => item.status === "success"
            ).length
          }
        </Descriptions.Item>

        <Descriptions.Item label="Failed">
          {
            executions.filter(
              (item) => item.status === "failed"
            ).length
          }
        </Descriptions.Item>
      </Descriptions>

      <Table<JobExecution>
        rowKey="id"
        columns={columns}
        dataSource={executions}
        loading={loading}
        pagination={{ pageSize: 10 }}
        scroll={{ x: 900 }}
        expandable={{
          expandedRowRender: (record) => (
            <Descriptions bordered column={1}>
              <Descriptions.Item label="Error">
                {record.error_message || "None"}
              </Descriptions.Item>

              <Descriptions.Item label="Result">
                <pre
                  style={{
                    whiteSpace: "pre-wrap",
                    overflowWrap: "anywhere",
                  }}
                >
                  {JSON.stringify(
                    record.result,
                    null,
                    2
                  )}
                </pre>
              </Descriptions.Item>
            </Descriptions>
          ),
        }}
      />
    </Drawer>
  );
}