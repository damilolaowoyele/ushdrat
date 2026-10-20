import React, { useState, useRef } from "react";
import ReactECharts from "echarts-for-react";
import {
  Input,
  Button,
  Select,
  Row,
  Col,
  Divider,
  Switch,
  Card,
  message,
} from "antd";

const { Option } = Select;

const chartTypes = ["Bar", "Line", "Pie"] as const;
type ChartType = typeof chartTypes[number];

const defaultLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const colorOptions = [
  { label: "Blue", value: "#5470C6" },
  { label: "Orange", value: "#FE5D26" },
  { label: "Green", value: "#91CC75" },
  { label: "Red", value: "#EE6666" },
];

const generateRandomData = (length = 7): number[] =>
  Array.from({ length }, () => Math.floor(Math.random() * 200));

interface ChartControlProps {
  type: ChartType;
  visible: boolean;
  onToggle: () => void;
}

const ChartControl: React.FC<ChartControlProps> = ({ type, visible, onToggle }) => {
  const [title, setTitle] = useState(`${type} Chart`);
  const [color, setColor] = useState("#5470C6");
  const [data, setData] = useState<number[]>(generateRandomData());
  const [inputValues, setInputValues] = useState(data.join(","));
  const chartRef = useRef<ReactECharts>(null);

  const updateData = () => {
    const parsed = inputValues
      .split(",")
      .map((v) => parseFloat(v.trim()))
      .filter((v) => !isNaN(v));
    if (parsed.length > 0) setData(parsed);
    else message.error("Invalid data input.");
  };

  const fetchRealTimeData = () => {
    const newData = generateRandomData(data.length);
    setData(newData);
    setInputValues(newData.join(","));
    message.success("Real-time data updated");
  };

  const exportChart = () => {
    const base64 = chartRef.current?.getEchartsInstance().getDataURL({ type: "png" });
    if (base64) {
      const link = document.createElement("a");
      link.download = `${type}_chart.png`;
      link.href = base64;
      link.click();
    }
  };

  if (!visible) return null;

  const categories = defaultLabels.slice(0, data.length);

  let option: any;

  switch (type) {
    case "Pie":
      option = {
        title: { text: title, left: "center" },
        tooltip: { trigger: "item" },
        series: [
          {
            name: title,
            type: "pie",
            radius: "50%",
            data: data.map((value, i) => ({
              value,
              name: categories[i] || `Label ${i + 1}`,
            })),
            itemStyle: { color },
          },
        ],
      };
      break;
    case "Line":
      option = {
        title: { text: title },
        tooltip: { trigger: "axis" },
        xAxis: { type: "category", data: categories },
        yAxis: { type: "value" },
        series: [
          {
            data,
            type: "line",
            smooth: true,
            itemStyle: { color },
          },
        ],
      };
      break;
    case "Bar":
    default:
      option = {
        title: { text: title },
        tooltip: {},
        xAxis: { data: categories },
        yAxis: {},
        series: [
          {
            name: "Value",
            type: "bar",
            data,
            itemStyle: { color },
          },
        ],
      };
  }

  return (
    <Card title={`${type} Chart`} style={{ marginBottom: 40 }} bordered>
      <Row gutter={16} style={{ marginBottom: 12 }}>
        <Col span={6}>
          <Input
            placeholder="Chart Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </Col>
        <Col span={5}>
          <Select value={color} onChange={setColor} style={{ width: "100%" }}>
            {colorOptions.map((opt) => (
              <Option key={opt.value} value={opt.value}>
                {opt.label}
              </Option>
            ))}
          </Select>
        </Col>
        <Col span={8}>
          <Input
            placeholder="Comma-separated values"
            value={inputValues}
            onChange={(e) => setInputValues(e.target.value)}
          />
        </Col>
        <Col span={5}>
          <Button type="primary" onClick={updateData} style={{ marginRight: 8 }}>
            Update Data
          </Button>
          <Button onClick={fetchRealTimeData} style={{ marginRight: 8 }}>
            Real-time
          </Button>
          <Button onClick={exportChart}>Export PNG</Button>
        </Col>
      </Row>
      <ReactECharts ref={chartRef} option={option} style={{ height: 400 }} />
      <Row justify="end" style={{ marginTop: 16 }}>
        <Switch checked={visible} onChange={onToggle} /> Show {type} Chart
      </Row>
    </Card>
  );
};

const MultiChartDashboard: React.FC = () => {
  const [visibleCharts, setVisibleCharts] = useState<Record<ChartType, boolean>>({
    Bar: true,
    Line: true,
    Pie: true,
  });

  const toggleChart = (type: ChartType) => {
    setVisibleCharts((prev) => ({ ...prev, [type]: !prev[type] }));
  };

  return (
    <div style={{ padding: 20 }}>
      <h2 style={{ textAlign: "center", marginBottom: 30 }}>
        Interactive Multi-Chart Dashboard
      </h2>
      {chartTypes.map((type) => (
        <ChartControl
          key={type}
          type={type}
          visible={visibleCharts[type]}
          onToggle={() => toggleChart(type)}
        />
      ))}
    </div>
  );
};

export default MultiChartDashboard;
