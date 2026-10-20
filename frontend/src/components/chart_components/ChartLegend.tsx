import React, { ReactNode } from 'react';
import { Button, Popover, Row, Col, Space, Switch } from 'antd';
import { chartFonts, ChartLegendObject } from '../../chart/chartConfig';
import SelectControl from '../../common/SelectControl';
import ColorPicker from 'antd/es/color-picker';
import { leftPositionTypes, topPositionTypes } from '../../chart/chartObjects';


interface ChartLegendProps {
    legend?: ChartLegendObject;
    updateChartData: (path: (string | number)[], value: any) => void;
    children: ReactNode;
}

const ChartLegend: React.FC<ChartLegendProps> = ({ legend, updateChartData, children }) => {


    return (

        <>

            <Popover
            title={
              <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                <span>Legend </span>
                <Switch
                    checked={!!legend?.show}
                    onChange={checked => {
                        
                    updateChartData(['chartObject', 'legend', 'show'], checked);
                    }}
                    checkedChildren="Show"
                    unCheckedChildren="Hide"
                />
                </Space>
            }
            trigger="click"
            content={
                <div style={{ width: 300}}>
                    <Row gutter={8}>
                       
                       
                        <Col span={12}>
                            <SelectControl
                                label="Vertical"
                                options={topPositionTypes}
                                value={legend?.top}
                                onChange={position => {
                                    if (legend) {
                                        updateChartData(['chartObject', 'legend', 'top'], position as ChartLegendObject['top']);
                                    }
                                }}
                            />
                            </Col>
                            <Col span={12}>
                               <SelectControl
                                label="Horizontal"
                                options={leftPositionTypes}
                                value={legend?.left}
                                onChange={position => {
                                    if (legend) {
                                        updateChartData(['chartObject', 'legend', 'left'], position as ChartLegendObject['left']);
                                    }
                                }}
                            />
                            </Col>

                            <Col span={18}>
                            <SelectControl
                                label="Fonts"
                                options={chartFonts.map(font => ({ label: font, value: font }))}
                                value={legend?.itemStyle?.fontFamily}
                                onChange={(value) => {
                                    if (legend) {
                                        updateChartData(['chartObject', 'legend', 'itemStyle', 'fontFamily'], String(value));
                                    }
                                }}
                                />
                            </Col>
                            <Col span={6}>
                                <SelectControl
                                    label="Size"
                                    options={[12, 14, 16, 18, 20].map(size => ({ label: String(size), value: size }))}
                                    value={legend?.itemStyle?.fontSize}
                                    onChange={(value) => {
                                        if (legend) {
                                            updateChartData(['chartObject', 'legend', 'itemStyle', 'fontSize'], Number(value));
                                        }
                                    }}
                                />
                            </Col>
                            </Row>
                            <Row>
                            <Space>
                                <ColorPicker defaultValue="#000000" size='large' style={{ height: 38, width: 38 }} onChange={
                                    (color) => {
                                        if (legend) {
                                            updateChartData(['chartObject', 'legend', 'itemStyle', 'color'], color);
                                        }
                                    }
                                } />
             
                                <Button 
                                    type={legend?.itemStyle?.fontWeight === 'bold' ? 'primary' : 'default'}
                                    onClick={() => {
                                        if (legend) {
                                            updateChartData(['chartObject', 'legend', 'itemStyle', 'fontWeight'], legend.itemStyle?.fontWeight === 'bold' ? 'normal' : 'bold');
                                        }
                                    }}
                                    style={{ height: 36, width: 36 }}
                                
                                >
                                    B
                                </Button>

                                <Button
                                    type={legend?.itemStyle?.fontStyle === 'italic' ? 'primary' : 'default'}
                                    onClick={() => {
                                    if (legend) {
                                        updateChartData(['chartObject', 'legend', 'itemStyle', 'fontStyle'], legend.itemStyle?.fontStyle === 'italic' ? 'normal' : 'italic');
                                    }
                                    }}
                                    style={{ fontStyle: 'italic', height: 36, width: 36 }}
                                >
                                    I
                                </Button>
                                </Space>

                    </Row>
               
                </div>
            }>
              {children}
            </Popover>
     
        </>

    );
};

export default ChartLegend;