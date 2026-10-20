// ChartRenderer.tsx
import { useContext, useEffect, useRef, useState } from 'react';
import { chartOptionsFactory } from '../../chart/chartOptionsFactory';
import ReactECharts from 'echarts-for-react';
import darkTheme from '../../styles/darkTheme';
import * as echarts from 'echarts';
import { ThemeContext } from '../ThemeProvider';
import { Empty, Typography } from 'antd';
import { Chart } from '../../types/visualize';
import crudService from '../../api/crud';
import React from 'react';


interface ChartRendererProps {
  id: number;  // Changed to id
}

const DashboardChartRenderer: React.FC<ChartRendererProps> = ({  id }) => {
  // const [data, setData] = useState<EChartData>();
  const [chart, setChart] = useState<Chart | null>(null);
  const internalRef = useRef<ReactECharts>(null);

  const chartService = React.useMemo(
    () => crudService<Chart>(`/api/v1/charts`),
    []
  );

  useEffect(() => {
    // Use the passed chartRef or internalRef
    const ref = internalRef;
    if (ref && ref.current && chart) {
      // Replace all options when data changes
      ref.current.getEchartsInstance().setOption(chartOptionsFactory(chart.data), true);
    }
  }, [internalRef, chart]);

  useEffect(() => {
    chartService
      .getById(id)
      .then((response) => {
        setChart(response);
      })
      .catch((error) => {
        console.error("Error fetching chart:", error);
      });
  }, [chartService, id]);

  const { theme } = useContext(ThemeContext);
  

  const renderEmptyChart = () => {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100%" }}>
        <Empty
          image="/img/empty_chart.png"
          //styles={{ image: { height: 60 } }}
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

  if (!chart?.data || !chart.data.series || chart.data.series.length === 0) {
    // return <div>No chart data available</div>;
    return renderEmptyChart();
  }

  let options;
  try {
    options = chartOptionsFactory(chart.data);
  } catch (error: any) {
    return renderEmptyChart();
  }

  return (

      <ReactECharts
        option={options}
        ref={internalRef}
        theme={theme === "dark" ? 'my_custom_dark_theme' : theme}
        //style={style}
        style={{ height: "100%", width: "100%" }}
        notMerge={false}
        lazyUpdate={true}
        opts={{
            // renderer: 'svg', // Use canvas renderer for better performance
          }}
      />

  );
};

export default DashboardChartRenderer;