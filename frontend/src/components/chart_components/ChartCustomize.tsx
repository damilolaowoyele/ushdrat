import React, { useState } from 'react';
import ChartAxis from './ChartAxis';
import { EChartData } from '../../chart/chartOptionsFactory';
import { Button, Col, Collapse, CollapseProps, ColorPicker, Popover, Row, Select, Space } from 'antd';
import ChartLegend from './ChartLegend';
import {PlusOutlined, RightOutlined} from '@ant-design/icons';
import { ChartAxisObject, chartFonts, ChartTypeObject } from '../../chart/chartConfig';
import { formattingOptions } from '../../chart/chartFunctions';
import InputControl from '../../common/InputControl';
import SelectControl from '../../common/SelectControl';
import { Chart, ChartQueryData } from '../../types/visualize';

interface ChartCustomizeProps{
    eChartData: EChartData;
    setEChartData: React.Dispatch<React.SetStateAction<EChartData>>;
    updateChartData: (path: (string | number)[], value: any) => void;
    chartTypeObject: ChartTypeObject | null; 
    chart: Chart;
    loadXAxisData?: (label: any) => void;
    // chartData?: ChartQueryData;
    chartData: ChartQueryData | null;
    //setServerUpdate: React.Dispatch<React.SetStateAction<boolean>>;
}

const ChartCustomize: React.FC<ChartCustomizeProps> = ({ eChartData, setEChartData, updateChartData, chartTypeObject, chart, loadXAxisData, chartData }) => {

  const [formatOption, setFormatOption] = useState<any>({});
  const [open, setOpen] = useState(false);
      const [selected, setSelected] = useState<string | undefined>(undefined);

  const extraForAddingAxis = () => (
            <Popover
                content={
                    <Space>
                    <Select
                        style={{ minWidth: 200 }}
                        options={chart.dimensions?.map((dim) => ({ label: dim.label, value: dim.value }))}
                        value={selected}
                        onChange={value => setSelected(value)}
                        placeholder="Select a dimension"
                        onClick={(e) => e.stopPropagation()}
                    />
                    <Button
                        type="primary"
                        onClick={() => {
                          // stop event propagation
                          // e.stopPropagation();
                          // if x axis is 2 already present, do not add another
                          if (eChartData?.chartObject?.xAxis && eChartData.chartObject.xAxis.length >= 2) {
                            alert('Only two X-Axis are allowed');
                            return;
                          }
                          if (!selected) {
                            alert('Please select a dimension');
                            return;
                          }
                          // if the selected dimension is already used in xAxis, do not add another
                          if (eChartData?.chartObject?.xAxis && eChartData.chartObject.xAxis.find((axis) => axis.id === selected)) {
                            alert('This dimension is already used in X-Axis');
                            return;
                          }
                        
                        const newAxis: ChartAxisObject = {
                            id: selected || `axis_${Date.now()}`,
                            name: selected || `Axis ${eChartData?.chartObject?.xAxis ? eChartData?.chartObject?.xAxis.length + 1 : 1}`,
                            axisType: 'xAxis',
                            type: 'category',
                            axisConfig: 'secondary',
                            position: 'top',
                            axisLabel: {
                                color: '#000000',
                                fontSize: 12,
                                fontFamily: chartFonts[0],
                                fontWeight: 'normal',
                                fontStyle: 'normal',
                            },
                        };
                        if (eChartData?.chartObject?.xAxis) {
                            const updatedAxisData = [...eChartData.chartObject.xAxis, newAxis];
                            updateChartData(['chartObject', 'xAxis'], updatedAxisData);
                           
                        }
                        setOpen(false);
                        }}
                       
                    >
                        Confirm
                    </Button>
                    </Space>
                }
                title="Choose a dimension for new X-Axis"
                trigger="click"
                open={open}
                onOpenChange={setOpen}
                >
                <Button type='primary' shape='circle' size='small'>
                    <PlusOutlined />
                </Button>
                </Popover>
  );

const items: CollapseProps['items'] = [
//      {
//     key: 'legend',
//     label: 'Legend',
//     children: text,
//   },
    ...(chartTypeObject?.chartSettings?.yAxis
    ? [{
        key: 'y-axis',
        label: 'Y-Axis',
        children: (
          <ChartAxis
            axisData={eChartData?.chartObject?.yAxis}
            axisConfig="y"
            updateChartData={updateChartData}
          />
        ),
      }]
    : []),
    ...(chartTypeObject?.chartSettings?.xAxis
    ? [{
        key: 'x-axis',
        label: 'X-Axis',
        children: (
          <ChartAxis
            axisData={eChartData?.chartObject?.xAxis}
            axisConfig="x"
            updateChartData={updateChartData}
            chartData={chartData}
            loadXAxisData={loadXAxisData}
          />
        ),
        // extra: extraForAddingAxis(),
      }]
    : []),
  // {
  //   key: 'x-axis',
  //   label: 'X-Axis',
  //   children: <ChartAxis
  //               axisData={eChartData?.chartObject?.xAxis}
  //                   axisConfig='x'
  //                   updateChartData={updateChartData}
  //               />,
  // },
 
];

   const updateFormatOptions = (optionKey: string, optionValue: any) => {
        const updatedOptions = { ...formatOption, [optionKey]: optionValue };
        setFormatOption(updatedOptions);

        updateChartData(['chartObject', 'bigNumber', 'formatOptions'], updatedOptions);

    };

    const getFormatOption = (optionKey: string) => {
        if (eChartData?.chartObject?.bigNumber?.formatOptions) {
            return eChartData.chartObject.bigNumber.formatOptions[optionKey];
        }
    };

    return (
        <div style={{ marginTop: 10 }}>
          {chartTypeObject?.chartSettings?.legend && (
            <ChartLegend
              legend={eChartData?.chartObject?.legend}
              updateChartData={updateChartData}
            >
              <Button type="default" size='large' style={{ width: '100%', justifyContent: 'space-between' }}>
          <span>{'Legend'}</span>
          <RightOutlined />
        </Button>
            </ChartLegend>
          )}

          {(chartTypeObject?.chartSettings?.xAxis && chartTypeObject?.chartSettings?.yAxis) && (
            <Collapse items={items} bordered={true} style={{ marginTop: 10 }}  />
          )}

            {chartTypeObject?.type === 'big_number' && (
                      <>
                      <Row>
                        <Col span={24}>
                              <SelectControl
                                  label="Format"
                                  options={formattingOptions}
                                  value={eChartData.chartObject?.bigNumber?.formatStyle}
                              onChange={format => {
                                updateChartData(['chartObject', 'bigNumber', 'formatStyle'], String(format));
                              }}
                          />

                      </Col>
                      </Row>
                 
              <Row gutter={8} >
                  <Col span={8}>

                      <InputControl type='number' label='Decimal' value={getFormatOption('decimals')} onChange={(e) => {
                          updateFormatOptions('decimals', e.target.value);
                      }} />

                  </Col>

                  {eChartData.chartObject?.bigNumber?.formatStyle === 'unit' && (
                  <>
                    <Col span={8}>

                      <InputControl type='text' label='Unit' value={getFormatOption('unit')} onChange={(e) => {
                          updateFormatOptions('unit', e.target.value);
                      }} />

                  </Col>

                    <Col span={8}>

                      <InputControl type='text' label='Base' value={getFormatOption('base')} onChange={(e) => {
                          updateFormatOptions('base', e.target.value);
                      }} />

                  </Col>
                  </>
                  )}

                  {eChartData.chartObject?.bigNumber?.formatStyle === 'currency' && (
                          <>
                              <Col span={8}>

                                  <InputControl type='text' label='Symbol' value={getFormatOption('symbol')} onChange={(e) => {
                                      updateFormatOptions('symbol', e.target.value);
                                  }} />

                              </Col>
                          </>
                      )
                  }
                </Row>
                <Row gutter={8}>

                            <Col span={18}>
                            <SelectControl
                                label="Fonts"
                                options={chartFonts.map(font => ({ label: font, value: font }))}
                                value={eChartData.chartObject?.bigNumber?.itemStyle?.fontFamily}
                                onChange={(value) => {
                                   // Always update the full itemStyle object, merging with existing values
                                const prev = eChartData.chartObject?.bigNumber?.itemStyle || {};
                                updateChartData(
                                  ['chartObject', 'bigNumber', 'itemStyle'],
                                  { ...prev, fontFamily: String(value) }
                                );
                              }}
                                />
                            </Col>
                            <Col span={6}>
                              <InputControl
                                label="Size"
                                type="number"
                                value={eChartData.chartObject?.bigNumber?.itemStyle?.fontSize !== undefined ? String(eChartData.chartObject?.bigNumber?.itemStyle?.fontSize) : undefined}
                                onChange={(e) => {
                                  updateChartData(['chartObject', 'bigNumber', 'itemStyle', 'fontSize'], Number(e.target.value));
                                }}
                              />
                            </Col>
                </Row>
                         <Row>
                            <Space>

                                <ColorPicker defaultValue="#000000" value={eChartData.chartObject?.bigNumber?.itemStyle?.color} size='large' onChange={
                                    (color) => {
                                        // alert(color.toHexString());
                                        const prev = eChartData.chartObject?.bigNumber?.itemStyle || {};
                                        if (prev.color !== color.toHexString()) {
                                          updateChartData(['chartObject', 'bigNumber', 'itemStyle'], { ...prev, color: color.toHexString() });
                                        }
                                    }
                                }  />
                                <Button
                                    type={eChartData?.chartObject?.bigNumber?.itemStyle?.fontWeight === 'bold' ? 'primary' : 'default'}
                                    onClick={() => {
                                      const prev = eChartData.chartObject?.bigNumber?.itemStyle || {};

                                      updateChartData(['chartObject', 'bigNumber', 'itemStyle', 'fontWeight'], prev.fontWeight === 'bold' ? 'normal' : 'bold');

                                    }}
                                    style={{ height: 38, width: 38 }}
                                
                                >
                                    B
                                </Button>

                                <Button
                                    type={eChartData?.chartObject?.bigNumber?.itemStyle?.fontStyle === 'italic' ? 'primary' : 'default'}
                                    onClick={() => {
                                    const prev = eChartData.chartObject?.bigNumber?.itemStyle || {};
                                    updateChartData(['chartObject', 'bigNumber', 'itemStyle', 'fontStyle'], prev.fontStyle === 'italic' ? 'normal' : 'italic');

                                    }}
                                    style={{ fontStyle: 'italic', height: 38, width: 38 }}
                                >
                                    I
                                </Button>
                                       
                                </Space>

                    </Row>
                    <Row>
                      <Col span={24} style={{ marginTop: 10 }}>
                      <InputControl
                          label="Sub Title"
                          value={eChartData.chartObject?.bigNumber?.subTitle}
                          onChange={(e) => {
                            console.log(e.target.value);
                              updateChartData(['chartObject', 'bigNumber', 'subTitle'], e.target.value);
                          }}
                      />
                    </Col>
                  </Row>
                          <Row gutter={8}>

                            <Col span={18}>
                            <SelectControl
                                label="Fonts"
                                options={chartFonts.map(font => ({ label: font, value: font }))}
                                value={eChartData.chartObject?.bigNumber?.subItemStyle?.fontFamily}
                                onChange={(value) => {
                                   // Always update the full itemStyle object, merging with existing values
                                const prev = eChartData.chartObject?.bigNumber?.subItemStyle || {};
                                updateChartData(
                                  ['chartObject', 'bigNumber', 'subItemStyle'],
                                  { ...prev, fontFamily: String(value) }
                                );
                              }}
                                />
                            </Col>
                            <Col span={6}>
                              <InputControl
                                label="Size"
                                type="number"
                                value={eChartData.chartObject?.bigNumber?.subItemStyle?.fontSize !== undefined ? String(eChartData.chartObject?.bigNumber?.subItemStyle?.fontSize) : undefined}
                                onChange={(e) => {
                                  updateChartData(['chartObject', 'bigNumber', 'subItemStyle', 'fontSize'], Number(e.target.value));
                                }}
                              />
                            </Col>
                </Row>
                         <Row>
                            <Space>

                                <ColorPicker defaultValue="#888" value={eChartData.chartObject?.bigNumber?.subItemStyle?.color} size='large' onChange={
                                    (color) => {
                                        // alert(color.toHexString());
                                        const prev = eChartData.chartObject?.bigNumber?.subItemStyle || {};
                                        if (prev.color !== color.toHexString()) {
                                          updateChartData(['chartObject', 'bigNumber', 'subItemStyle'], { ...prev, color: color.toHexString() });
                                        }
                                    }
                                }  />
                                <Button
                                    type={eChartData?.chartObject?.bigNumber?.subItemStyle?.fontWeight === 'bold' ? 'primary' : 'default'}
                                    onClick={() => {
                                      const prev = eChartData.chartObject?.bigNumber?.subItemStyle || {};

                                      updateChartData(['chartObject', 'bigNumber', 'subItemStyle', 'fontWeight'], prev.fontWeight === 'bold' ? 'normal' : 'bold');

                                    }}
                                    style={{ height: 38, width: 38 }}
                                
                                >
                                    B
                                </Button>

                                <Button
                                    type={eChartData?.chartObject?.bigNumber?.subItemStyle?.fontStyle === 'italic' ? 'primary' : 'default'}
                                    onClick={() => {
                                    const prev = eChartData.chartObject?.bigNumber?.subItemStyle || {};
                                    updateChartData(['chartObject', 'bigNumber', 'subItemStyle', 'fontStyle'], prev.fontStyle === 'italic' ? 'normal' : 'italic');

                                    }}
                                    style={{ fontStyle: 'italic', height: 38, width: 38 }}
                                >
                                    I
                                </Button>
                                       
                                </Space>

                    </Row>
</>
              )}
        </div>
    );
};

export default ChartCustomize;