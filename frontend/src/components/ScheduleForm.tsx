import {
  Form,
  Input,
  Select,
  InputNumber,
  Modal,
  Button,
  Space,
  Alert,
  message,
} from "antd";

import { useEffect, useState } from "react";

import type {
  CreateScheduledJob,
  TriggerType,
} from "../types/scheduler";

interface Props {
  open: boolean;
  tasks: string[];
  onCancel: () => void;
  onSubmit: (
    values: CreateScheduledJob
  ) => Promise<void>;
}

export default function ScheduleForm({
  open,
  tasks,
  onCancel,
  onSubmit,
}: Props) {
  const [form] = Form.useForm();

  const [triggerType, setTriggerType] =
    useState<TriggerType>("interval");

  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      form.resetFields();
      setTriggerType("interval");
    }
  }, [open, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      let scheduleConfig: Record<string, unknown>;

      if (triggerType === "interval") {
        scheduleConfig = {
          [values.interval_unit]: values.interval_value,
        };
      } else if (triggerType === "cron") {
        scheduleConfig = {
          day_of_week: values.day_of_week,
          hour: values.hour,
          minute: values.minute,
        };
      } else {
        scheduleConfig = {
          run_date: values.run_date,
        };
      }

      let argumentsValue: Record<string, unknown>;

      try {
        argumentsValue = JSON.parse(
          values.arguments_json || "{}"
        );

        if (
          !argumentsValue ||
          Array.isArray(argumentsValue) ||
          typeof argumentsValue !== "object"
        ) {
          throw new Error(
            "Arguments must be a JSON object"
          );
        }
      } catch {
        message.error(
          "Arguments must contain valid JSON representing an object."
        );
        return;
      }

      const payload: CreateScheduledJob = {
        name: values.name,
        task_name: values.task_name,
        trigger_type: triggerType,
        schedule_config: scheduleConfig,
        arguments: argumentsValue,
        timezone: values.timezone,
      };

      setSubmitting(true);

      await onSubmit(payload);

      form.resetFields();
    } catch {
      // Ant Design displays field-validation errors.
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title="Create Scheduled Operation"
      open={open}
      onCancel={onCancel}
      footer={[
        <Button key="cancel" onClick={onCancel}>
          Cancel
        </Button>,
        <Button
          key="submit"
          type="primary"
          loading={submitting}
          onClick={handleSubmit}
        >
          Create Schedule
        </Button>,
      ]}
      width={650}
      destroyOnHidden
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          timezone: "Africa/Lagos",
          interval_unit: "minutes",
          interval_value: 30,
          day_of_week: "mon-fri",
          hour: 8,
          minute: 30,
          arguments_json: "{}",
        }}
      >
        <Form.Item
          label="Operation Name"
          name="name"
          rules={[
            {
              required: true,
              message: "Enter an operation name",
            },
          ]}
        >
          <Input placeholder="e.g. Daily Sales Report" />
        </Form.Item>

        <Form.Item
          label="Operation"
          name="task_name"
          rules={[
            {
              required: true,
              message: "Select an operation",
            },
          ]}
        >
          <Select
            placeholder="Select a registered task"
            options={tasks.map((task) => ({
              label: task,
              value: task,
            }))}
          />
        </Form.Item>

        <Form.Item
          label="Trigger Type"
          required
        >
          <Select
            value={triggerType}
            onChange={(value: TriggerType) => {
              setTriggerType(value);
            }}
            options={[
              {
                label: "Run once",
                value: "date",
              },
              {
                label: "Repeat at an interval",
                value: "interval",
              },
              {
                label: "Cron schedule",
                value: "cron",
              },
            ]}
          />
        </Form.Item>

        {triggerType === "interval" && (
          <Space.Compact block>
            <Form.Item
              name="interval_value"
              label="Repeat Every"
              rules={[{ required: true }]}
              style={{ width: "50%" }}
            >
              <InputNumber
                min={1}
                style={{ width: "100%" }}
              />
            </Form.Item>

            <Form.Item
              name="interval_unit"
              label="Unit"
              rules={[{ required: true }]}
              style={{ width: "50%" }}
            >
              <Select
                options={[
                  { label: "Seconds", value: "seconds" },
                  { label: "Minutes", value: "minutes" },
                  { label: "Hours", value: "hours" },
                  { label: "Days", value: "days" },
                  { label: "Weeks", value: "weeks" },
                ]}
              />
            </Form.Item>
          </Space.Compact>
        )}

        {triggerType === "cron" && (
          <Space.Compact block>
            <Form.Item
              name="day_of_week"
              label="Days"
              style={{ width: "50%" }}
              rules={[{ required: true }]}
            >
              <Select
                options={[
                  {
                    label: "Every day",
                    value: "*",
                  },
                  {
                    label: "Weekdays",
                    value: "mon-fri",
                  },
                  {
                    label: "Weekends",
                    value: "sat-sun",
                  },
                  {
                    label: "Monday",
                    value: "mon",
                  },
                ]}
              />
            </Form.Item>

            <Form.Item
              name="hour"
              label="Hour (0–23)"
              style={{ width: "25%" }}
              rules={[{ required: true }]}
            >
              <InputNumber
                min={0}
                max={23}
                style={{ width: "100%" }}
              />
            </Form.Item>

            <Form.Item
              name="minute"
              label="Minute (0–59)"
              style={{ width: "25%" }}
              rules={[{ required: true }]}
            >
              <InputNumber
                min={0}
                max={59}
                style={{ width: "100%" }}
              />
            </Form.Item>
          </Space.Compact>
        )}

        {triggerType === "date" && (
          <Form.Item
            name="run_date"
            label="Execution Date"
            rules={[{ required: true }]}
          >
            <Input
              placeholder="2026-10-20T09:00:00+01:00"
            />
          </Form.Item>
        )}

        <Form.Item
          name="timezone"
          label="Timezone"
          rules={[{ required: true }]}
        >
          <Select
            showSearch
            options={[
              {
                label: "Africa/Lagos",
                value: "Africa/Lagos",
              },
              {
                label: "UTC",
                value: "UTC",
              },
              {
                label: "America/New_York",
                value: "America/New_York",
              },
              {
                label: "Europe/London",
                value: "Europe/London",
              },
            ]}
          />
        </Form.Item>

        <Form.Item
          label="Operation Arguments (JSON)"
          name="arguments_json"
          rules={[
            {
              required: true,
              message: "Provide a JSON object",
            },
          ]}
        >
          <Input.TextArea
            rows={5}
            placeholder={'{\n  "report_id": 123\n}'}
          />
        </Form.Item>

        <Alert
          type="info"
          showIcon
          message="Operation arguments"
          description="Arguments are passed as keyword arguments to the registered Python function. Only provide parameters supported by the selected operation."
        />
      </Form>
    </Modal>
  );
}