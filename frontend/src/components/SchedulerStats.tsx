import { Card, Col, Row, Statistic } from "antd";
import {
  ClockCircleOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  ScheduleOutlined,
} from "@ant-design/icons";

import type { ScheduledJob, JobExecution } from "../types/scheduler";

interface Props {
  jobs: ScheduledJob[];
  executions: JobExecution[];
}

export default function SchedulerStats({
  jobs,
  executions,
}: Props) {
  const activeJobs = jobs.filter(
    (job) => job.enabled
  ).length;

  const failedExecutions = executions.filter(
    (execution) => execution.status === "failed"
  ).length;

  const successfulExecutions = executions.filter(
    (execution) => execution.status === "success"
  ).length;

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} sm={12} lg={6}>
        <Card>
          <Statistic
            title="Total Operations"
            value={jobs.length}
            prefix={<ScheduleOutlined />}
          />
        </Card>
      </Col>

      <Col xs={24} sm={12} lg={6}>
        <Card>
          <Statistic
            title="Enabled Schedules"
            value={activeJobs}
            prefix={<ClockCircleOutlined />}
          />
        </Card>
      </Col>

      <Col xs={24} sm={12} lg={6}>
        <Card>
          <Statistic
            title="Successful Executions"
            value={successfulExecutions}
            prefix={<CheckCircleOutlined />}
          />
        </Card>
      </Col>

      <Col xs={24} sm={12} lg={6}>
        <Card>
          <Statistic
            title="Failed Executions"
            value={failedExecutions}
            prefix={<ExclamationCircleOutlined />}
          />
        </Card>
      </Col>
    </Row>
  );
}