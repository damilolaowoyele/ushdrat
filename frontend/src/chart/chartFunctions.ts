import { Chart, ChartMetric } from "../types/visualize";
import { ChartAxisObject, ChartObject, ChartTypeObject, defaultChartFont, EChartType } from "./chartConfig";
import { defaultPalette } from "./chartColors";
import { chartTypeObjects } from "./chartObjects";
import { EChartData } from "./chartOptionsFactory";


// create a list of formatting options
export const formattingOptions = [
  { value: 'auto', label: 'Auto' },
  { value: 'thousands', label: 'Thousands' },
  { value: 'short', label: 'Short' },
  { value: 'percent', label: 'Percentage' },
  { value: 'currency', label: 'Currency' },
  { value: 'fixed', label: 'Fixed' },
  { value: 'scientific', label: 'Scientific' },
  { value: 'bytes', label: 'Bytes' },
  { value: 'time', label: 'Time' },
  { value: 'unit', label: 'Custom Unit' },
];


/**
 * Formats numeric values into various display formats (thousands, currency, bytes, etc.)
 * with customizable options for decimals and symbols.
 *
 * @param value - The numeric value to format
 * @param style - Format style ('auto', 'thousands', 'short', 'percent', 'currency', etc.)
 * @param options - Additional formatting options (decimals, symbol, unit, etc.)
 * @returns Formatted string representation of the number
 *
 * @example
 * ```typescript
 * formatNumber(1234567, 'short');           // "1.2M"
 * formatNumber(0.85, 'percent');            // "85%"
 * formatNumber(1500, 'currency');           // "$1,500"
 * formatNumber(1024, 'bytes');              // "1.0 KB"
 * ```
 */
export function formatNumber(value: any, style = 'auto', options: any = {}) {
  // Ensure value is a valid number
  if (typeof value !== 'number' || isNaN(value)) {
    return  value;
  }

  switch (style) {
    case 'thousands':
      return value.toLocaleString();

    case 'short':
      if (value >= 1e9) return (value / 1e9).toFixed(options.decimals || 1) + 'B';
      if (value >= 1e6) return (value / 1e6).toFixed(options.decimals || 1) + 'M';
      if (value >= 1e3) return (value / 1e3).toFixed(options.decimals || 1) + 'k';
      return value;

    case 'percent':
      return (options.fromDecimal ? value * 100 : value).toFixed(options.decimals || 0) + '%';

    case 'currency':
      return (options.symbol || '$') + value.toLocaleString(undefined, {
        minimumFractionDigits: options.decimals || 0,
        maximumFractionDigits: options.decimals || 0
      });
 

    case 'fixed':
      return value.toFixed(options.decimals || 2);

    case 'scientific':
      return value.toExponential(options.decimals || 2);

    case 'bytes': {
      if (value === 0) return '0 B';
      const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
      const i = Math.floor(Math.log(value) / Math.log(1024));
      return (value / Math.pow(1024, i)).toFixed(options.decimals || 1) + ' ' + units[i];
    }

    case 'time': {
      if (value < 1000) return value + ' ms';
      if (value < 60000) return (value / 1000).toFixed(options.decimals || 1) + ' s';
      if (value < 3600000) return (value / 60000).toFixed(options.decimals || 1) + ' min';
      if (value < 86400000) return (value / 3600000).toFixed(options.decimals || 1) + ' h';
      return (value / 86400000).toFixed(options.decimals || 1) + ' d';
    }

    case 'unit': {
      const unit = options.unit || '';
      const base = options.base || 1;
      return (value / base).toFixed(options.decimals || 2) + ' ' + unit;
    }

    case 'auto':
      if (Math.abs(value) > 0 && Math.abs(value) < 1) {
        return (value * 100).toFixed(options.decimals || 0) + '%';
      }
      if (Math.abs(value) >= 1e9) {
        return (value / 1e9).toFixed(options.decimals || 1) + 'B';
      } else if (Math.abs(value) >= 1e6) {
        return (value / 1e6).toFixed(options.decimals || 1) + 'M';
      } else if (Math.abs(value) >= 1e3) {
        return (value / 1e3).toFixed(options.decimals || 1) + 'k';
      }
      return value.toLocaleString();

    default:
      return value;
  }
}


export function dataURLtoBlob(dataURL: string): Blob {
  // Check if the dataURL is valid
  if (!dataURL || !dataURL.startsWith('data:')) {
    throw new Error('Invalid dataURL');
  }

  const [meta, base64Data] = dataURL.split(',');

  // Decode base64
  const byteString = atob(base64Data);
  const mimeMatch = meta.match(/:(.*?);/);
  const mimeString = mimeMatch ? mimeMatch[1] : 'image/png';

  // Convert to byte array
  const arrayBuffer = new ArrayBuffer(byteString.length);
  const uint8Array = new Uint8Array(arrayBuffer);

  for (let i = 0; i < byteString.length; i++) {
    uint8Array[i] = byteString.charCodeAt(i);
  }

  return new Blob([uint8Array], { type: mimeString });
}

/**
 * Calculates the optimal name gap for a chart axis to prevent overlap between axis labels and axis names.
 * This function considers label length, font sizes, rotation angles, and axis orientation to determine
 * the appropriate spacing.
 *
 * @param chartAxisObject - Configuration object for the chart axis containing styling and label settings
 * @param data - Array of numeric data values used for y-axis label calculation (defaults to empty array)
 *              Values are automatically rounded up to nearest integers for consistent spacing
 *
 * @returns The calculated name gap in pixels as a number
 */
export function calculateOptimalNameGap(chartAxisObject: ChartAxisObject, data: number[] = []): number {
    // round up all the number data to nearest integer 
    data = data.map((d) => Math.ceil(d));

    const formatStyle = chartAxisObject.axisLabel?.formatStyle || 'auto';
    const formatOptions = chartAxisObject.axisLabel?.formatOptions || {};

    data = data.map((d) => formatNumber(d, formatStyle, formatOptions));

    const labelData = chartAxisObject.axisType === 'xAxis' ? chartAxisObject.data || [] : data || [];

    const fontSize = chartAxisObject.nameTextStyle?.fontSize || 12;
    const labelRotate = chartAxisObject.axisLabel?.rotate || 0;
    const labelFontSize = chartAxisObject.axisLabel?.fontSize || fontSize;

    // Rough estimate: label length * fontSize * scaling factor
    const longestLabel = labelData.reduce((a, b) => (a.length > b.length ? a : b), '');
    // const estimatedLabelWidth = longestLabel.length * fontSize * 0.6;

    // format the longest label if yAxis
    

    const charWidth = labelFontSize * 0.6; // rough average width per character
    const textWidth = longestLabel.toString().length * charWidth;
    const textHeight = labelFontSize;

      // Rotation adjustment
    // When labels are rotated, the bounding box becomes larger
    // We use simple trigonometry to estimate effective size
    const rad = (labelRotate * Math.PI) / 180;
    const rotatedWidth = Math.abs(textWidth * Math.cos(rad)) + Math.abs(textHeight * Math.sin(rad));
    const rotatedHeight = Math.abs(textWidth * Math.sin(rad)) + Math.abs(textHeight * Math.cos(rad));

    // For x-axis, use vertical height; for y-axis, use horizontal width
    const labelSpace = chartAxisObject.axisType === 'xAxis' ? rotatedHeight : rotatedWidth;

    // Add padding for ticks and spacing
    // const tickLength = chartAxisObject.axisTick?.length || 5;
    const extraPadding = fontSize * 1.5;
    const nameGap = labelSpace + extraPadding ;

    // Return enough space for labels + ticks + margin
    return nameGap;

}

/**
 * Automatically calculates grid padding for ECharts to prevent overlap between 
 * chart elements (axes, legends, titles) and the chart area.
 *
 * @param chartObject - Chart configuration containing axes, legend, and title settings
 * @returns Grid layout object with calculated padding values (top, right, bottom, left)
 *
 * @example
 * ```typescript
 * const chartConfig = {
 *   title: { text: 'Sales Chart' },
 *   legend: { top: 'top' },
 *   xAxis: [{ nameGap: 40 }],
 *   yAxis: [{ nameGap: 60 }]
 * };
 * 
 * const grid = autoAdjustGrid(chartConfig);
 * // Returns: { top: 60, right: 20, bottom: 60, left: 90 }
 * ```
 *
 * @remarks
 * Calculates padding based on:
 * - Axis nameGap values for proper label spacing
 * - Legend position (top/bottom adds 20px)
 * - Title presence (adds 20px to top)
 * - Base padding: top(20px), right(20px), bottom(20px), left(30px)
 */
export function autoAdjustGrid(chartObject: ChartObject) {
   const xAxes = Array.isArray(chartObject.xAxis) ? chartObject.xAxis : [];
   const yAxes = Array.isArray(chartObject.yAxis) ? chartObject.yAxis : [];

  // Adjust grid layout based on axis label lengths
  const leftLabelGap = Math.max(...yAxes.map((ax) => ax.nameGap || 0));
  const bottomLabelGap = xAxes.length > 0 ? Math.max(...xAxes.map((ax) => ax.nameGap || 0)) : 0;


  // check if there is a right yAxis
  let rightLabelGap = 0;
  const rightYAxis = yAxes.find((ax) => ax.position === 'right');
  if (rightYAxis) {
    rightLabelGap = rightYAxis.nameGap || 0;
  }

  // check if the legend is shown on the top or bottom and adjust the grid accordingly
  let topOffset = 0;
  let bottomOffset = 0;

  if (chartObject.legend && chartObject.legend.show !== false) {
    const legendPosition = chartObject.legend.top

    if (!legendPosition || legendPosition === 'top') {
      topOffset = 10;
    } else if (legendPosition === 'bottom') {
      bottomOffset = 20;
    }
  }

  if (chartObject.title && chartObject.title.show !== false) {
    topOffset += 30; // add extra space for title
  }

  // Update chartObject with new grid settings
  return  {
    top: 30 + topOffset,
    right: 20 + rightLabelGap,
    bottom: 20 + bottomLabelGap + bottomOffset,
    left: 30 + leftLabelGap,
  };
}


export function initChartData(metric: ChartMetric, setChartTypeObject: React.Dispatch<React.SetStateAction<ChartTypeObject | null>>) {
      const chartTitle = {
            text: 'Untitled Chart',
            left: 'center',
            top: 10,
            show: true,
            textStyle: {
                fontSize: 18,
                fontWeight: 'bold' as 'bold', // Explicitly type as the literal
                fontFamily: defaultChartFont,
            },
        };

        // get chartTypeObject
        const chartTypeObject = chartTypeObjects.find((c) => c.type === metric.chart_type);
        setChartTypeObject(chartTypeObject ?? null);

        let bigNumber = { };
        if (metric.chart_type === 'big_number') {
           bigNumber = {
            itemStyle: {
                color: '#000',
                fontFamily: defaultChartFont,
                fontSize: 48,
                fontWeight: 'bold',
                fontStyle: 'normal',
            },
            formatStyle: 'auto',
            formatOptions: { decimals: 2 },
            subTitle: '',
            subItemStyle: {
                color: '#888',
                fontFamily: defaultChartFont,
                fontSize: 16,
                fontWeight: 'normal',
                fontStyle: 'normal',
            },
        };

        }

        let yAxis = []
        if (chartTypeObject?.chartSettings?.yAxis) {
            yAxis.push({
                id: metric.name,
                type: 'value',
                nameLocation: 'middle',
                axisType: 'yAxis',
                nameGap: 40,
                nameRotate: 90,
                nameTextStyle: {
                    fontFamily: defaultChartFont,
                    fontWeight: 'normal',
                },
                name: metric.name,
                axisLabel: {
                    formatStyle: 'auto',
                    formatOptions: {'decimal': '2'},
                    fontFamily: defaultChartFont,
                }
            });
        }

      // create a new instance of ChartObject
      const chartObject = {
          title: chartTitle,
          color: defaultPalette,
          bigNumber: bigNumber,
          tooltip: {
              trigger: 'axis',
          },
          legend: {
                show: false,
                top: 'bottom',
                left: 'center',
                itemStyle: {
                  fontFamily: defaultChartFont,
                  fontSize: 12,
                  fontWeight: 'normal',
                },
              },
          yAxis,
      };

 

    return chartObject;
}


export const updateSeriesType = (index: number, type: EChartType, eChartData: EChartData | null, updateChartData: (path: string[], value: any) => void, updateChart: (path: string[], value: any) => void, chart: Chart) => {

      if (!eChartData) return;
      const updatedSeries = eChartData.series.map((s, i) => {
        if (i === index) {
          return { ...s, type: type };
        }
        return s;
      });
      updateChartData(['series'], updatedSeries);

      updateChart(['metrics'], [
        ...((chart.metrics ?? []).map((m, i) =>
          i === index ? { ...m, chart_type: type } : m
        ))
      ]);

      // get the metric
      const m = chart.metrics ? chart.metrics[index] : null;
      if (!m) return;

      const yAxisExists = eChartData.chartObject?.yAxis?.some((y) => y.id === m.name);
      if (!yAxisExists) {

        const yaxis = {
                id: m.name,
                type: 'value',
                nameLocation: 'middle',
                nameGap: 40,
                nameRotate: 90,
                nameTextStyle: {
                    fontFamily: defaultChartFont,
                    fontWeight: 'normal',
                },
                name: m.name,
                axisLabel: {
                    formatStyle: 'auto',
                    formatOptions: {'decimal': '2'},
                    fontFamily: defaultChartFont,
                }
            }

            // add the new yAxis to the chartObject
          updateChartData(['chartObject', 'yAxis'], [
              ...(eChartData.chartObject?.yAxis ?? []),
              yaxis
          ]);

      }


   
    };