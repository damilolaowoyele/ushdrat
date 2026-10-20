// ChartRenderer.tsx
import { useContext, useEffect } from 'react';
import { EChartData, chartOptionsFactory } from '../../chart/chartOptionsFactory';
import ReactECharts from 'echarts-for-react';
import darkTheme from '../../styles/darkTheme';
import * as echarts from 'echarts';
import { ThemeContext } from '../ThemeProvider';
import { Empty, Typography } from 'antd';


interface ChartThumbnailRendererProps {
  data: EChartData;
  style?: React.CSSProperties;
  chartRef?: React.RefObject<ReactECharts>;
}

const ChartThumbnailRenderer: React.FC<ChartThumbnailRendererProps> = ({ data,  style, chartRef }) => {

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

  if (!data || !data.series || data.series.length === 0) {
    // return <div>No chart data available</div>;
    return renderEmptyChart();
  }

  let options;
  try {
    // reduce category and data in series to only 5 values
    // change the fontsize of the title to 12
    const titleFontSize = 12;
    const reducedData = {
      ...data,
      chartObject: {
        ...data.chartObject,
        title: {
          ...data.chartObject?.title,
          show: data.chartObject?.title?.show ?? true,
          position: 'center',
          textStyle: {
            fontSize: titleFontSize,
          },
        },
        yAxis: data.chartObject?.yAxis ?? [],
        xAxis: data.chartObject?.xAxis ?? [],
      },
      categories: data.categories.slice(0, 5),
      series: data.series.map((serie) => ({
        ...serie,
        data: serie.data.slice(0, 5),
      })),
    };
    options = chartOptionsFactory(reducedData);
  } catch (error: any) {
    return renderEmptyChart();
  }

  return (

      <ReactECharts
       ref={chartRef}
        option={options}
        theme={theme === "dark" ? 'my_custom_dark_theme' : theme}
        //style={style}
        notMerge={false}
        lazyUpdate={true}
       style={{ ...style}}
       opts ={{
          // renderer: 'svg', // Use canvas renderer for better performance
        }}
      />

  );
};

export default ChartThumbnailRenderer;