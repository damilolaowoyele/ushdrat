import React from 'react';
import { Input, Select, Space } from 'antd';
import CustomDataSelect from '../../common/DimensionSelect';
import { chartTypeObjects, chartTypeOptions } from '../../chart/chartObjects';
import { ChartTypeObject, defaultChartFont, EChartType } from '../../chart/chartConfig';
import { EChartData, SeriesItem } from '../../chart/chartOptionsFactory';

const { Option } = Select;


interface SeriesObjectProps {
  index: number;
  series: SeriesItem;
  dimensions: any[];
  metrics: any[];
  // setMetrics: React.Dispatch<React.SetStateAction<any[]>>;
  changeSeriesType: (index: number, type: EChartType) => void;
  renderColorPicker: (color: string, onChange: (c: string) => void) => React.ReactNode;
  changeSeriesColor: (index: number, color: string) => void;
  setEChartData: React.Dispatch<React.SetStateAction<EChartData>>;
  setServerUpdate: React.Dispatch<React.SetStateAction<boolean>>;
  setChartTypeObject: React.Dispatch<React.SetStateAction<ChartTypeObject | null>>;
  updateChart: (path: (string | number)[], value: any) => void;
  updateEChartData: (path: (string | number)[], value: any) => void;
  echartData: EChartData;
}

const ChartSeriesObject: React.FC<SeriesObjectProps> = ({
  index,
  series,
  dimensions,
  metrics,
  // setMetrics,
  changeSeriesType,
  renderColorPicker,
  changeSeriesColor,
  setEChartData,
  setServerUpdate,
  setChartTypeObject,
  updateChart,
  updateEChartData,
  echartData,
}) => {

  const initBigNumber = (cType: string) => {
    if (cType !== 'big_number') return;
    const bigNumber = {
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

    // update the chartObject with bigNumber with is in chartObject of echartData
    if (echartData?.chartObject?.bigNumber === undefined || Object.keys(echartData.chartObject?.bigNumber || {}).length === 0) {
      updateEChartData(['chartObject', 'bigNumber'], bigNumber);
    }
  };

  return (
//   <div style={{ padding: 8, border: '1px dashed #ccc', marginBottom: 10, borderRadius: 6, }}>
<div>
    <Space direction='vertical' style={{ width: '100%' }}>
         
        <div style={{ display: 'flex', gap: 8, width: '100%' }}>
            <Select value={series.type} options={chartTypeOptions} 
            onChange={(cType) => {
              initBigNumber(cType);
              changeSeriesType(index, cType);
              const chartTypeObject = chartTypeObjects.find((c) => c.type === cType);
              setChartTypeObject(chartTypeObject || null);
            }}  style={{ flex: 1, minWidth: 0 }}>
            </Select>

             <div style={{ marginLeft: 'auto' }}>
                {renderColorPicker(series.itemStyle?.color ?? '', (newColor) => {
                 
                    changeSeriesColor(index, newColor);
                  
                })}
            </div>
            </div>
      <CustomDataSelect
        options={dimensions}
        selecteOptions={[metrics[index]]}
        placeholder="Select Metrics"
        title='Metric'
        popoverType='metric'
        onChange={(option: any) => {
          if (metrics.some((item) => item.value === option.value && item.optional === option.optional)) {
            return;
          }
          // setMetrics((prev) => [...(prev || []), option]);
          updateChart(['metrics'], [...(metrics || []), option]);
          setServerUpdate(true);
        }}
        onDelete={(value) => {
          const newMetrics = (metrics ?? []).filter(item => item.value !== value);
          updateChart(['metrics'], newMetrics);
          setServerUpdate(true);
        }}
        onUpdate={(newValue, oldValue) => {
          const index = metrics?.findIndex(option => option.value === oldValue.value && option.optional === oldValue.optional);
          if (typeof index === 'number' && index !== -1 && metrics) {
            const updatedDimension = { ...metrics[index], ...newValue };
            const updatedDimensions = [...metrics];
            updatedDimensions[index] = updatedDimension;
            // setMetrics(updatedDimensions);

            updateChart(['metrics'], updatedDimensions);

            const chartTypeObject = chartTypeObjects.find((c) => c.type === newValue.chart_type);

            initBigNumber(newValue.chart_type);

            setChartTypeObject(chartTypeObject || null);
            setServerUpdate(true);
          }
        }}
      />
    
      {series.type === 'line' && (
 <div style={{ display: 'flex', gap: 8, width: '100%' }}>
    <Select
      value={series.lineStyle?.type || 'solid'}
      onChange={(val) => {
        
        // update the line style in the series list of the eChartData
      setEChartData((prev) => {
          if (!prev) return prev;
          const updatedSeries = [...(prev.series || [])];
          updatedSeries[index] = {
            ...updatedSeries[index],
            lineStyle: {
              ...(updatedSeries[index]?.lineStyle || {}),
              type: val,
            },
          };
          return { ...prev, series: updatedSeries };
        });

        // setSeriesList((prev) => {
        //   const list = [...prev];
        //   list[index].lineStyle = val;
        //   return list;
        // });
      }}
      style={{ flex: 3, minWidth: 0 }}
    >
      <Option value="solid">Solid</Option>
      <Option value="dashed">Dashed</Option>
      <Option value="dotted">Dotted</Option>
    </Select>
    <Input
      type="number"
      value={series.lineStyle?.width || 1}
      onChange={(e) => {

          setEChartData((prev) => {
          if (!prev) return prev;
          const updatedSeries = [...(prev.series || [])];
          updatedSeries[index] = {
            ...updatedSeries[index],
            lineStyle: {
              ...(updatedSeries[index]?.lineStyle || {}),
              width: parseInt(e.target.value),
            },
          };
          return { ...prev, series: updatedSeries };
        });

        // setSeriesList((prev) => {
        //   const list = [...prev];
        //   list[index].lineWidth = parseInt(e.target.value);
        //   return list;
        // });
      }}
      placeholder="Line Width"
      style={{ flex: 1, minWidth: 0 }}
    />
  </div>
      )}
    </Space>
  </div>
)};

export default ChartSeriesObject;