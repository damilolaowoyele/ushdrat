import React, { ReactNode } from 'react';
import { Button, Popover, Row, Col, Space, Switch } from 'antd';
import { chartFonts, ChartTitleObject } from '../../chart/chartConfig';
import SelectControl from '../../common/SelectControl';
import ColorPicker from 'antd/es/color-picker';
import { leftPositionTypes } from '../../chart/chartObjects';



interface ChartTitleProps {
    title?: ChartTitleObject;
    updateChartData: (path: (string | number)[], value: any) => void;
    children: ReactNode;
}

const ChartTitle: React.FC<ChartTitleProps> = ({ title, updateChartData, children }) => {



    return (

        <>

            <Popover
            title={
              <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                <span>Title </span>
                <Switch
                    checked={!!title?.show}
                    onChange={checked => {
                    updateChartData(['chartObject', 'title', 'show'], checked);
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
                       
                       
                        <Col span={24}>
                            <SelectControl
                                label="Position"
                                options={leftPositionTypes}
                                value={title?.left}
                                onChange={position => {
                                    if (title) {
                                        updateChartData(['chartObject', 'title', 'left'], position as ChartTitleObject['left']);
                                    }
                                }}
                            />
                            </Col>
                            <Col span={12}>
                               
                            </Col>

                            <Col span={18}>
                            <SelectControl
                                label="Fonts"
                                options={chartFonts.map(font => ({ label: font, value: font }))}
                                value={title?.textStyle?.fontFamily}
                                onChange={(value) => {
                                    if (title) {
                                        updateChartData(['chartObject', 'title', 'textStyle', 'fontFamily'], String(value));
                                    }
                                }}
                                />
                            </Col>
                            <Col span={6}>
                                <SelectControl
                                    label="Size"
                                    options={[12, 14, 16, 18, 20].map(size => ({ label: String(size), value: size }))}
                                    value={title?.textStyle?.fontSize}
                                    onChange={(value) => {
                                        if (title) {
                                            updateChartData(['chartObject', 'title', 'textStyle', 'fontSize'], Number(value));
                                        }
                                    }}
                                />
                            </Col>
                            </Row>
                            <Row>
                            <Space>
                                {/* <ColorSolid color={selectedAxis?.axisLabel?.color ?? '#000000'} onChange={(color) => {
                                    if (selectedAxis) {
                                        setSelectedAxis({ ...selectedAxis, axisLabel: { ...selectedAxis.axisLabel, color } });
                                    }
                                }} /> */}
                                <ColorPicker defaultValue="#000000" value={title?.textStyle?.color || '#000000'} size='large' style={{ height: 38, width: 38 }} onChange={
                                    (color) => {
                                        // alert(color.toHexString());
                                       if (title) {
                                            updateChartData(['chartObject', 'title', 'textStyle', 'color'], color.toHexString());
                                        }
                                    }
                                } />
             
                                <Button 
                                    type={title?.textStyle?.fontWeight === 'bold' ? 'primary' : 'default'}
                                    onClick={() => {
                                        if (title) {
                                            updateChartData(['chartObject', 'title', 'textStyle', 'fontWeight'], title.textStyle?.fontWeight === 'bold' ? 'normal' : 'bold');
                                        }
                                    }}
                                    style={{ height: 36, width: 36 }}
                                
                                >
                                    B
                                </Button>

                                <Button
                                    type={title?.textStyle?.fontStyle === 'italic' ? 'primary' : 'default'}
                                    onClick={() => {
                                    if (title) {
                                        updateChartData(['chartObject', 'title', 'textStyle', 'fontStyle'], title.textStyle?.fontStyle === 'italic' ? 'normal' : 'italic');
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

export default ChartTitle;