// import React from "react";
// import ReactECharts from "echarts-for-react";

// const AgeSexClientsSpendingChart: React.FC = () => {
//   const data = [
//     { ageGroup: "0-18", sex: "Male", clients: 120, amount: 3000 },
//     { ageGroup: "0-18", sex: "Female", clients: 100, amount: 2500 },
//     { ageGroup: "19-35", sex: "Male", clients: 200, amount: 6000 },
//     { ageGroup: "19-35", sex: "Female", clients: 180, amount: 5500 },
//     { ageGroup: "36-60", sex: "Male", clients: 150, amount: 5000 },
//     { ageGroup: "36-60", sex: "Female", clients: 170, amount: 5200 },
//     { ageGroup: "60+", sex: "Male", clients: 80, amount: 2000 },
//     { ageGroup: "60+", sex: "Female", clients: 90, amount: 2200 },
//   ];

//   const ageGroups = ["0-18", "19-35", "36-60", "60+"];
//   const sexes = ["Male", "Female"];

//   const series: any[] = [];

//   sexes.forEach((sex) => {
//     // Clients as bar
//     series.push({
//       name: `${sex} Clients`,
//       type: "bar",
//       stack: "clients",
//       data: ageGroups.map(
//         (age) =>
//           data.find((d) => d.ageGroup === age && d.sex === sex)?.clients || 0
//       ),
//     });

//     // Amount as line
//     series.push({
//       name: `${sex} Amount`,
//       type: "line",
//       yAxisIndex: 1, // use second y-axis
//       data: ageGroups.map(
//         (age) =>
//           data.find((d) => d.ageGroup === age && d.sex === sex)?.amount || 0
//       ),
//     });
//   });

//   const option = {
//     tooltip: {
//       trigger: "axis",
//       axisPointer: { type: "shadow" },
//     },
//     legend: {
//       top: 10,
//     },
//     grid: {
//       left: "3%",
//       right: "3%",
//       bottom: "3%",
//       containLabel: true,
//     },
//     xAxis: {
//       type: "category",
//       data: ageGroups,
//     },
//     yAxis: [
//       {
//         type: "value",
//         name: "Clients",
//       },
//       {
//         type: "value",
//         name: "Amount Spent",
//       },
//     ],
//     series,
//   };

//   return <ReactECharts option={option} style={{ height: 450 }} />;
// };

// export default AgeSexClientsSpendingChart;


// import React from "react";
// import ReactECharts from "echarts-for-react";
// import { EChartsOption, SeriesOption } from "echarts";

// interface DataRecord {
//   ageGroup: string;
//   sex: string;
//   mode: string;
//   clients: number;
// }

// interface Props {
//   data: DataRecord[];
// }

// const ClientsDualXAxisChart: React.FC = () => {
//     const data: DataRecord[] = [
//     { ageGroup: "0-18", sex: "Male", mode: "Online", clients: 120 },
//     { ageGroup: "0-18", sex: "Male", mode: "Offline", clients: 80 },
//     { ageGroup: "0-18", sex: "Female", mode: "Online", clients: 100 },
//     { ageGroup: "0-18", sex: "Female", mode: "Offline", clients: 60 },
//     { ageGroup: "19-35", sex: "Male", mode: "Online", clients: 200 },
//     { ageGroup: "19-35", sex: "Male", mode: "Offline", clients: 140 },
//     { ageGroup: "19-35", sex: "Female", mode: "Online", clients: 180 },
//     { ageGroup: "19-35", sex: "Female", mode: "Offline", clients: 110 },
//     { ageGroup: "36-60", sex: "Male", mode: "Online", clients: 150 },
//     { ageGroup: "36-60", sex: "Male", mode: "Offline", clients: 100 },
//     { ageGroup: "36-60", sex: "Female", mode: "Online", clients: 170 },
//     { ageGroup: "36-60", sex: "Female", mode: "Offline", clients: 120 },
//     { ageGroup: "60+", sex: "Male", mode: "Online", clients: 80 },
//     { ageGroup: "60+", sex: "Male", mode: "Offline", clients: 60 },
//     { ageGroup: "60+", sex: "Female", mode: "Online", clients: 90 },
//     { ageGroup: "60+", sex: "Female", mode: "Offline", clients: 50 },
//   ];
//   const ageGroups: string[] = Array.from(new Set(data.map((d) => d.ageGroup)));
//   const sexes: string[] = Array.from(new Set(data.map((d) => d.sex)));
//   const modes: string[] = Array.from(new Set(data.map((d) => d.mode)));

//   // Build combined categories: one per (sex, ageGroup)
//   const combinedCategories: string[] = [];
//   sexes.forEach((sex) => {
//     ageGroups.forEach((age) => {
//       combinedCategories.push(`${sex}-${age}`);
//     });
//   });

//   // Top axis: sex labels, aligned with bottom axis
//   const topAxisLabels: string[] = [];
//   sexes.forEach((sex) => {
//     ageGroups.forEach(() => {
//       topAxisLabels.push(sex);
//     });
//   });

//   // Build series: one per mode
//   const series: SeriesOption[] = modes.map((mode) => ({
//     name: mode,
//     type: "bar",
//     data: combinedCategories.map((cat) => {
//       const [sex, age] = cat.split("-");
//       return (
//         data.find(
//           (d) => d.ageGroup === age && d.sex === sex && d.mode === mode
//         )?.clients || 0
//       );
//     }),
//   }));

//   console.log(series);

//   const option: EChartsOption = {
//     tooltip: {
//       trigger: "axis",
//       axisPointer: { type: "shadow" },
//     },
//     legend: {
//       top: 10,
//     },
//     grid: {
//       top: 80,
//       bottom: 60,
//       left: "3%",
//       right: "3%",
//       containLabel: true,
//     },
//     xAxis: [
//       {
//         type: "category",
//         data: combinedCategories.map((cat) => cat.split("-")[1]), // bottom axis: age
//         axisTick: { alignWithLabel: true },
//         axisLine: { onZero: true },
//       },
//       {
//         type: "category",
//         position: "top",
//         data: topAxisLabels, // top axis: sex
//         axisTick: { show: false },
//         axisLine: { onZero: false },
//       },
//     ],
//     yAxis: {
//       type: "value",
//       name: "Clients",
//     },
//     series,
//   };

//   return <ReactECharts option={option} style={{ height: 500 }} />;
// };

// export default ClientsDualXAxisChart;


import React from "react";
import ReactECharts from "echarts-for-react";
import { EChartsOption, SeriesOption, XAXisComponentOption } from "echarts";

// Example data
const rawData = {
  labels: [
    {
      column_name: "Indicator",
      values: [
        "Suppressed viral loads",
        "ART coverage",
        "ART coverage",
        "Suppressed viral loads",
        "Know status",
        "Suppressed viral loads",
        "Know status",
      ],
    },
    {
      column_name: "Year",
      values: [2022, 2023, 2015, 2019, 2023, 2017, 2022],
    },
    {
      column_name: "Sex",
      values: ["Male", "Female", "Male", "Female", "Male", "Male", "Female"],
    },
  ],
  data: [
    {
      column_name: "SUM(Value)",
      values: [5824, 8636, 6197, 4577, 9200, 3022, 9906],
      type: "bar",
      name: "SUM(Value)",
    },
    {
      column_name: "AVG(Value)",
      values: [300, 420, 380, 250, 500, 210, 480],
      type: "line",
      name: "AVG(Value)",
    },
  ],
};

const DynamicChart: React.FC = () => {
  const { labels, data: dataSeries } = rawData;

  // Build dynamic xAxis
  // const xAxis: XAXisComponentOption[] = labels.map((label, idx) => ({
  //   type: "category",
  //   position: idx === 0 ? "top" : idx === labels.length - 1 ? "bottom" : "top",
  //   data: label.values,
  //   axisTick: idx === labels.length - 1 ? { alignWithLabel: true } : { show: false },
  //   axisLabel: {
  //     interval: 0,
  //     rotate: 45,
  //     fontSize: 10,
  //     formatter: (val: string) =>
  //       String(val).length > 30 ? val.slice(0, 30) + "..." : val,
  //   },
  // }));

  // Build bottom axis: combine all columns except "Sex" as labels
const bottomAxisColumns = labels.filter(l => l.column_name !== "Sex");
const bottomAxisLabels = bottomAxisColumns[0].values.map((_, idx) =>
  bottomAxisColumns.map(col => col.values[idx]).join(" | ")
);

// Top axis: Sex (if present)
const sexLabel = labels.find(l => l.column_name === "Sex");
const topAxisLabels = sexLabel ? sexLabel.values : [];

// ECharts dual xAxis config
const xAxis: XAXisComponentOption[] = [
  {
    type: "category" as const,
    position: "bottom" as const,
    data: bottomAxisLabels,
    axisTick: { alignWithLabel: true },
    axisLabel: {
      interval: 0,
      rotate: 45,
      fontSize: 10,
      // formatter: (val: string) =>
      //   String(val).length > 30 ? val.slice(0, 30) + "..." : val,
    },
  },
  ...(topAxisLabels.length
    ? [
        {
          type: "category" as const,
          position: "top" as const,
          data: topAxisLabels,
          axisTick: { show: false },
          axisLabel: {
            interval: 0,
            fontSize: 10,
            formatter: (val: string) =>
              String(val).length > 30 ? val.slice(0, 30) + "..." : val,
          },
        },
      ]
    : []),
];

  // Build series dynamically
  const series: SeriesOption[] = dataSeries.map((ds) => ({
    name: ds.name,
    type: ds.type as "bar" | "line",
    data: ds.values,
  }));

  const option: EChartsOption = {
    // tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
    tooltip: {
    trigger: "axis",
    axisPointer: { type: "shadow" },
    formatter: (params: any) => {
      // params is an array of series data for the hovered axis value
      // Get axis values for the hovered index
      const dataIndex = params[0]?.dataIndex ?? 0;

      // Build axis info from labels
      const axisInfo = labels
        .map(label => `<b>${label.column_name}:</b> ${label.values[dataIndex]}`)
        .join("<br/>");

      // Build series info
      const seriesInfo = params
        .map(
          (item: any) =>
            `<span style="color:${item.color}">\u25CF</span> ${item.seriesName}: <b>${item.value}</b>`
        )
        .join("<br/>");

      return `${axisInfo}<br/>${seriesInfo}`;
    },
  },
    legend: { top: 10 },
    grid: { top: 120, bottom: 80, left: "3%", right: "3%", containLabel: true },
    xAxis,
    yAxis: { type: "value" },
    series,
  };

  return <ReactECharts option={option} style={{ height: 600 }} />;
};

export default DynamicChart;