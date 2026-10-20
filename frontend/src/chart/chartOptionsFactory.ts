import { buildAxisConfig, buildFormatter, ChartObject, defaultChartFont, EChartType, enabledChartTypes } from './chartConfig';
import { autoAdjustGrid, calculateOptimalNameGap, formatNumber } from './chartFunctions';
import { colorPalettes, defaultPalette } from './chartColors';


export interface SeriesItem {
  name: string;
  data: number[];
  type?: EChartType;
  // color: string;
  itemStyle?: {
    color?: string;
    borderColor?: string;
    borderWidth?: number;
  };
  lineStyle?: {
    color?: string;
    width?: number;
    type?: 'solid' | 'dashed' | 'dotted';
  };
}

export interface EChartData {
  categories: string[];
  series: SeriesItem[];
  font?: string;
  toolboxEnabled?: boolean;
  formatYAxis?: boolean;
  chartObject?: ChartObject;
}


export const chartOptionsFactory = (
  data: EChartData,
 
) => {
  // const baseTextColor = isDark ? '#fff' : '#000';
  const {
    categories,
    series,
    font = defaultChartFont,
    chartObject
  } = data;

  const firstType = series[0]?.type;

  // check if the first series type is 

  if (!firstType || !enabledChartTypes[firstType]) {
    throw new Error(`Chart type "${firstType}" is missing or disabled`);
  }

  // get the index of the defaultPalette
  const paletteName = chartObject?.color || defaultPalette;
  const colors =
    colorPalettes.find(palette => palette.name === paletteName)?.colors || [];

  
  // Shared style elements
  const chartTitle = chartObject?.title 
    ? {
        text: chartObject.title.text,
        left: chartObject.title.left,
        show: chartObject.title.show,
        top: '6%',
        textStyle: {
          fontFamily: chartObject.title.textStyle?.fontFamily || font,
          fontSize: chartObject.title.textStyle?.fontSize || 18,
          fontWeight: chartObject.title.textStyle?.fontWeight || 'bold',
          color: chartObject.title.textStyle?.color || '#000',
          fontStyle: chartObject.title.textStyle?.fontStyle || 'normal'
        }
      }
    : undefined;

  const legend = chartObject?.legend 
    ? {
        // data: series.map((s) => s.name),
        orient: chartObject.legend.orient || 'horizontal',
        top: chartObject.legend.top || 'top',
        left: chartObject.legend.left || 'left',
        show: chartObject.legend.show || false,
        textStyle: {
          fontFamily: chartObject.legend.itemStyle.fontFamily || font,
          fontSize: chartObject.legend.itemStyle.fontSize || 12,
          fontWeight: chartObject.legend.itemStyle.fontWeight || 'normal',
          fontStyle: chartObject.legend.itemStyle.fontStyle || 'normal',
        }
      }
    : undefined;

  const toolbox = undefined;




  // update chartAxisNameGap based on presence of title and axes
  if (chartObject?.xAxis) {

    chartObject.xAxis = chartObject.xAxis.map((ax) => {
      const nameGap = calculateOptimalNameGap(ax);
      return { ...ax, nameGap };
    });

  }

  if (chartObject?.yAxis) {
    chartObject.yAxis = chartObject.yAxis.map((ax) => {
      // get series data for this yAxis if available
      const seriesData = series.find((s) => s.name === ax.id)?.data || [];
      const nameGap = calculateOptimalNameGap(ax, seriesData);
      return { ...ax, nameGap };
    });
  }

  let grid_value =   { top: 10, bottom: 20 };

  if (chartObject) {
   grid_value = autoAdjustGrid(chartObject);
   console.log("Adjusted grid:", grid_value);
  }

  // PIE CHART
  if (firstType === 'pie' || firstType === 'donut') {
    const pieRadius = firstType === 'donut' ? ['40%', '70%'] : '60%';
    return {
      title: chartTitle,
      legend,
      color: colors,
      tooltip: { trigger: 'item' },
      toolbox: toolbox,
      series: series.map((s) => ({
        name: s.name,
        type: 'pie',
        radius: pieRadius,
        data: categories.map((label, idx) => ({
          name: label,
          value: s.data[idx] ?? 0
        })),
        label: { fontFamily: font },
        itemStyle: s.itemStyle || {}
      }))
    };
  }
  

  if (firstType === 'funnel') {
    return {
      title: chartTitle,
      legend,
      color: colors,
      tooltip: { trigger: 'item' },
      series: series.map((s) => ({
        name: s.name,
        type: 'funnel',
        data: categories.map((label, idx) => ({
          name: label,
          value: s.data[idx] ?? 0
        })),
        label: { fontFamily: font },
        itemStyle: s.itemStyle || {}
      }))
    };
  }

  if (firstType === 'big_number') {
    const formatter = buildFormatter(chartObject?.bigNumber?.formatStyle || 'auto', chartObject?.bigNumber?.formatOptions);
    return {
      graphic: [
        {
          type: 'text',
          left: 'center',
          top: 'middle',
          style: {
            text: formatter(series[0]?.data[0]) || '0',
            fontSize: chartObject?.bigNumber?.itemStyle?.fontSize || 48,
            fontWeight: chartObject?.bigNumber?.itemStyle?.fontWeight || 'bold',
            fill: chartObject?.bigNumber?.itemStyle?.color || '#333',
            fontFamily: chartObject?.bigNumber?.itemStyle?.fontFamily || defaultChartFont,
            fontStyle: chartObject?.bigNumber?.itemStyle?.fontStyle || 'normal',
          }
        },
        {
          type: 'text',
          left: 'center',
          top: '65%',
          style: {
            text: chartObject?.bigNumber?.subTitle || '',
            fontSize: chartObject?.bigNumber?.subItemStyle?.fontSize || 16,
            fill: chartObject?.bigNumber?.subItemStyle?.color || '#888',
            fontFamily: chartObject?.bigNumber?.subItemStyle?.fontFamily || defaultChartFont,
            fontStyle: chartObject?.bigNumber?.subItemStyle?.fontStyle || 'normal',
            fontWeight: chartObject?.bigNumber?.subItemStyle?.fontWeight || 'normal',
          }
        }
      ]
    };
  }

  if (firstType === 'gauge') {
    // Calculate the true max value from all series data
    const allValues = series.flatMap(s => s.data);
    const maxValue = allValues.length > 0 ? Math.max(...allValues) : 100;

    return {
      title: chartTitle,
      legend,
      color: colors,
      tooltip: { trigger: 'item' },
      series: series.map((s) => ({
        name: s.name,
        type: 'gauge',
        min: 0,
        max: maxValue,
        // data: s.data,
        data: s.data.map(value => ({
          name: s.name,
          value: value
        })),
        label: { fontFamily: font },
        itemStyle: s.itemStyle || { width: 30, color:colors[0] || '#000' },
        pointer: {
          show: false,
        }
      }))
    };
  }

if (firstType === 'heatmap') {
  // Use categories for xAxis and yAxis
  const xAxisData = categories;
  // If you have a second category axis, use it here; otherwise, use series names as yAxis categories
  const yAxisData = series.map(s => s.name);

  // Flatten data for heatmap: [x, y, value]
  const heatmapData: [number, number, number][] = [];
  for (let i = 0; i < xAxisData.length; i++) {
    for (let j = 0; j < yAxisData.length; j++) {
      heatmapData.push([i, j, series[j].data[i] ?? 0]);
    }
  }

  const allValues = heatmapData.map(item => item[2]);
  const maxValue = allValues.length > 0 ? Math.max(...allValues) : 100;

  return {
    title: chartTitle,
    legend,
    color: colors,
    tooltip: { trigger: 'item' },
    xAxis: [{
      type: 'category',
      data: xAxisData,
      axisLabel: { fontFamily: font },
          splitArea: {
      show: true
    }
    }],
    yAxis: [{
      type: 'category',
      data: yAxisData,
      axisLabel: { fontFamily: font },
          splitArea: {
      show: true
    }
    }],
    visualMap: {
      min: 0,
      max: maxValue,
      text: ["High", "Low"],
      realtime: true,
      right: 'right',
      bottom: '0%',
      inRange: {
        color: colors.length >= 2 ? [colors[0], colors[colors.length - 1]] : ['#e0f3f3', '#086868']
      }
    },
    series: [{
      name: 'Heatmap',
      type: 'heatmap',
      data: heatmapData,
      label: { fontFamily: font },
      itemStyle: series[0]?.itemStyle || {},
      emphasis: {
        itemStyle: {
          borderColor: '#fff',
          borderWidth: 1
        }
      }
    }]
  };
}

if (firstType === 'boxplot') {
  // Create datasets from each seriesItem
  const datasets = series.map((s) => ({
    id: s.name,
    source: [s.data], // echarts boxplot expects array of arrays
  }));

  // get the data from each of the series
  const allData = series.map(s => s.data);
  console.log("allData", allData);

  // Add transforms for each series
  const transforms = series.map((s, i) => ({
    transform: {
      type: "boxplot",
      config: { itemNameFormatter: () => s.name },
    },
    fromDatasetId: s.name,
  }));


  return {
    title: {
      text: "Distribution of SUM(Year) across Countries",
      left: "center",
    },
    tooltip: {
      trigger: "item",
      formatter: (param: any) => {
        if (param.data && Array.isArray(param.data)) {
          return `
            Min: ${param.data[0]}<br/>
            Q1: ${param.data[1]}<br/>
            Median: ${param.data[2]}<br/>
            Q3: ${param.data[3]}<br/>
            Max: ${param.data[4]}
          `;
        }
        return "";
      },
    },
     dataset: [...datasets, ...transforms],
    // dataset: [
    //   { source }, // raw values
    //   { transform: { type: "boxplot",  config: { itemNameFormatter: 'expr {value}' } } }, // one transform
    // ],
    xAxis: {
      type: "category",
      boundaryGap: true,
      nameGap: 30,
      splitArea: { show: true },
      splitLine: { show: false },
      data: series.map((s) => s.name),
    },
    yAxis: {
      type: "value",
      splitArea: { show: true },
    },
    series: series.map((s, i) => ({
        name: s.name,
        type: "boxplot",
        // datasetIndex: datasets.length + i, // index of transform
        datasetIndex: 1, // use transformed dataset
      })),
    };

}

  // AREA CHART uses 'line' with areaStyle
  return {
    title: chartTitle,
    grid:grid_value,
    color: colors,
    legend,
    tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: any) => {
          // params is an array of series data for the hovered axis value
          const dataIndex = params[0]?.dataIndex ?? 0;

          // Get axis information from chartObject.xAxis if available, else use categories
          let axisInfo = '';
          if (chartObject?.xAxis && chartObject.xAxis.length > 0) {
            axisInfo = chartObject.xAxis
              .map(axis => `<b>${axis.name}:</b> <span style="font-family:${font}">${axis.data?.[dataIndex] ?? ''}</span>`)
              .join('<br/>');
          } else {
            axisInfo = `<b>Category:</b> <span style="font-family:${font}">${categories[dataIndex]}</span>`;
          }

          // Build series info
          const seriesInfo = params
            .map(
              (item: any) =>
                `<span style="color:${item.color}">\u25CF</span> <span style="font-family:${font}">${item.seriesName}</span>: <b>${item.value}</b>`
            )
            .join('<br/>');

          return `${axisInfo}<br/>${seriesInfo}`;
        },
      },
    xAxis: chartObject?.xAxis && chartObject.xAxis.length > 0 ? chartObject.xAxis : [{
      type: 'category',
      data: categories,
      axisLabel: { fontFamily: font }
    }],
    toolbox: toolbox,
    yAxis: chartObject?.yAxis && chartObject.yAxis.length > 0 ?  buildAxisConfig(chartObject.yAxis) : [{
      type: 'value',
      axisLabel: {
        fontFamily: font,
         formatter: (val: any) => formatNumber(val, 'auto')
        // ...(formatYAxis && {
        //   formatter: (value: number) => formatNumberShort(value)
        // })
      }
    }],
    series: series.map((s) => {
      const resolvedType = s.type === 'area' ? 'line' : s.type;
      return {
        name: s.name,
        type: resolvedType,
        data: s.data,
        itemStyle: s.itemStyle || {},
        lineStyle:
          resolvedType === 'line'
            ? s.lineStyle || { color: '#000', width: 1, type: 'solid' }
            : undefined,
        ...(s.type === 'area' ? { areaStyle: {} } : {})
      };
    })
  };
};


export const tableOptionFactory = (data: EChartData) => {
 
  const {
    categories,
    series,
    font = defaultChartFont,
    toolboxEnabled = true,
    formatYAxis = true,
    chartObject
  } = data;


    // convert the data from series and categories to table format
    // columns are the xaxis name and the series names
    // let columns =  []

    // if (chartObject?.xAxis) {
    //   for (let i = 0; i < chartObject.xAxis.length; i++) {
    //     columns.push(chartObject.xAxis[i].name);
    //   }
    // }
    // for (let i = 0; i < series.length; i++) {
    //   const seriesName = series[i].name;
    //   columns.push(seriesName);
    // }

    // // add rows for each category
    // const rows = [];
    // for (let i = 0; i < categories.length; i++) {
    //   const row = [categories[i]];
    //   for (let j = 0; j < series.length; j++) {
    //     row.push(series[j].data[i].toString());
    //   }
    //   rows.push(row);
    // }

    // const tableData = {
    //   columns,
    //   rows
    // };

    let jsonData: any[] = [];

if (chartObject?.xAxis) {
  // collect column names
  const columns: string[] = [];

  for (let i = 0; i < chartObject.xAxis.length; i++) {
    columns.push(chartObject.xAxis[i].name);
  }

  for (let i = 0; i < series.length; i++) {
    columns.push(series[i].name);
  }

  // build rows as JSON objects
  for (let i = 0; i < categories.length; i++) {
    const rowObj: Record<string, any> = {};
    rowObj[columns[0]] = categories[i]; // first column = category

    for (let j = 0; j < series.length; j++) {
      const colName = series[j].name;
      rowObj[colName] = series[j].data[i];
    }

    jsonData.push(rowObj);
  }
}

  const option = {
    tooltip: {},
    data: jsonData
  };

  return option;

  

};