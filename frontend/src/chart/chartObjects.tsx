import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {  ChartTypeObject } from "./chartConfig";
import { boxplotChartSettings, defaultChartSettings, heatmapChartSettings, pieChartSettings, singleCategoryChartSettings, tableChartSettings } from './chartSettings';
import { faAreaChart, faChartColumn, faDashboard, faFilter, faLineChart, faPieChart, faTable } from "@fortawesome/free-solid-svg-icons";
import { BoxPlotOutlined, DotChartOutlined, FieldBinaryOutlined, HeatMapOutlined } from '@ant-design/icons';

export const chartTypeObjects: ChartTypeObject[] = [
  {
    type: 'bar',
    enabled: true,
    icon: <FontAwesomeIcon icon={faChartColumn} />,
    chartSettings: defaultChartSettings,
    name: 'Bar',
  },
  {
    type: 'line',
    enabled: true,
    icon: <FontAwesomeIcon icon={faLineChart} />,
    chartSettings: defaultChartSettings,
    name: 'Line',
  },
  {
    type: 'area',
    enabled: true,
    icon: <FontAwesomeIcon icon={faAreaChart} />,
    chartSettings: defaultChartSettings,
    name: 'Area',
  },
  {
    type: 'pie',
    enabled: true,
    icon: <FontAwesomeIcon icon={faPieChart} />,
    chartSettings: pieChartSettings,
    name: 'Pie',
  },
  {
    type: 'scatter',
    enabled: true,
    icon: <DotChartOutlined />, // Placeholder icon
    name: 'Scatter',
    chartSettings: defaultChartSettings,
  },
  {
    type: 'donut',
    enabled: true,
    icon: <FontAwesomeIcon icon={faPieChart} />, // Reusing pie chart icon for donut
    chartSettings: pieChartSettings,
    name: 'Donut',
  },
   {
    type: 'funnel',
    enabled: true,
    icon: <FontAwesomeIcon icon={faFilter} />, // Reusing pie chart icon for funnel
    chartSettings: pieChartSettings,
    name: 'Funnel',
  },
     {
    type: 'heatmap',
    enabled: true,
    icon: <HeatMapOutlined />, // Reusing pie chart icon for funnel
    chartSettings: heatmapChartSettings,
    name: 'Heatmap',
  },
  {
    type: "gauge",
    enabled: true,
    icon: <FontAwesomeIcon icon={faDashboard} />, // Reusing pie chart icon for funnel
    chartSettings: singleCategoryChartSettings,
    name: 'Gauge',
  },
  {
    type: 'big_number',
    enabled: true,
    icon: <FieldBinaryOutlined />, // Reusing pie chart icon for funnel
    chartSettings: singleCategoryChartSettings,
    name: 'Big Number',
  },
  {
    type: 'table',
    enabled: false,
    icon: <FontAwesomeIcon icon={faTable} />, // Reusing pie chart icon for funnel
    chartSettings: tableChartSettings,
    name: 'Table',
  },
  {
    type: 'boxplot',
    enabled: false,
    icon: <BoxPlotOutlined />, // Placeholder icon
    chartSettings: boxplotChartSettings,
    name: 'Boxplot',
  }

];


 export const chartTypeOptions = chartTypeObjects
  .filter((chart) => chart.enabled)
  .map((chart) => ({
    value: chart.type,
    label: (
      <span>
        {chart.icon}
        <span style={{ marginLeft: 8 }}></span>
        {chart.name}
      </span>
    ),
  }));

// // get all the chart types that support multiple series
// export const getMultiSeriesChartTypes = (chartType: string) => {
//   // if chartType is table, return only table
//   if (chartType === 'table') {
//     return chartTypeObjects.filter((chart) => chart.type === 'table');
//   }
//   const multiSeriesChartTypes = chartTypeObjects.filter((chart) => chart.chartSettings?.series === 'multiple');
//   return multiSeriesChartTypes.filter((chart) => chart.enabled)
//   .map((chart) => ({
//     value: chart.type,
//     label: (
//       <span>
//         {chart.icon}
//         <span style={{ marginLeft: 8 }}></span>
//         {chart.name}
//       </span>
//     ),
//   }));
// };

export const getChartTypeIcon = (type: string): React.ReactNode => {
  const chart = chartTypeObjects.find((c) => c.type === type);
  return chart ? chart.icon : null;
}


export const leftPositionTypes = [
    { label: 'Left', value: 'left' },
    { label: 'Right', value: 'right' },
    { label: 'Center', value: 'center' },
];

export const topPositionTypes = [
    { label: 'Top', value: 'top' },
    { label: 'Bottom', value: 'bottom' },
    // { label: 'Middle', value: 'middle' },
];