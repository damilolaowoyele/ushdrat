// ChartRenderer.tsx
import { useContext, useEffect, useRef, useState } from 'react';
import { EChartData, chartOptionsFactory, tableOptionFactory } from '../../chart/chartOptionsFactory';
import ReactECharts from 'echarts-for-react';
import darkTheme from '../../styles/darkTheme';
import * as echarts from 'echarts';
import { ThemeContext } from '../ThemeProvider';
import { Empty, Typography } from 'antd';
import TableComponent from '../Table';


interface ChartRendererProps {
  data: EChartData;
  style?: React.CSSProperties;
  chartRef?: React.RefObject<ReactECharts>;
}

const ChartRenderer: React.FC<ChartRendererProps> = ({ data,  style, chartRef }) => {

  const { theme } = useContext(ThemeContext);
  const internalRef = useRef<ReactECharts>(null);
  const [firstChartType, setFirstChartType] = useState<string | null>(null);
  const [tableDataOption, setTableDataOption] = useState<any>(null);

  useEffect(() => {
    // Use the passed chartRef or internalRef
    const ref = chartRef || internalRef;
    if (ref && ref.current && data) {
      // get the chartType
      const chartType = data.series[0]?.type;
      setFirstChartType(chartType ?? null);
      // Replace all options when data changes
      ref.current.getEchartsInstance().setOption(chartOptionsFactory(data), true);
    }
  }, [data, chartRef]);

  useEffect(() => {
  if (firstChartType === 'table' && data) {
    const tableData = tableOptionFactory(data);
    setTableDataOption(tableData);
    console.log(tableData);
  }
}, [firstChartType, data]);

  const renderEmptyChart = () => {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100%" }}>
        <Empty
          image="/img/empty_chart.png"
          // styles={{ image: { height: 300 } }}
          description={
            <Typography.Text>
              No data available for this chart
            </Typography.Text>
          }
        />
      </div>
    );
  }

  useEffect(() => {
    echarts.registerTheme('my_custom_dark_theme', darkTheme);
  }, [theme]);

  if (!data || !data.series || data.series.length === 0) {
    // return <div>No chart data available</div>;
    return renderEmptyChart();
  }

  let options;
  try {
    if (firstChartType !== 'table') {
      options = chartOptionsFactory(data);
    }
  } catch (error: any) {
    return renderEmptyChart();
  }

  return (
<>

    {firstChartType === 'table' ? (tableDataOption && <TableComponent data={tableDataOption.data} pagination={{ pageSize: 10 }} />) : <ReactECharts
       ref={chartRef || internalRef}
        option={options}
        theme={theme === "dark" ? 'my_custom_dark_theme' : theme}
        //style={style}
        notMerge={false}
        lazyUpdate={true}
       style={{ ...style}}
       opts ={{
          // renderer: 'svg', // Use canvas renderer for better performance
        }}
      />}
</>

      

  );
};

export default ChartRenderer;