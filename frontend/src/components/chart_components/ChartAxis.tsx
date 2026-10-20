import React, { ReactNode, useEffect, useState } from 'react';
import { List, Button, Popover, Row, Col, Space, Switch } from 'antd';
import {RightOutlined} from '@ant-design/icons';
import { ChartAxisObject, chartFonts } from '../../chart/chartConfig';
import InputControl from '../../common/InputControl';
import SelectControl from '../../common/SelectControl';
import ColorPicker from 'antd/es/color-picker';
import { formattingOptions } from '../../chart/chartFunctions';
import { ChartQueryData } from '../../types/visualize';

const axisTypes = [
    { label: 'Value', value: 'value' },
    { label: 'Category', value: 'category' },
    { label: 'Time', value: 'time' },
    { label: 'Log', value: 'log' },
];


interface ChartAxisProps {
    axisData?: ChartAxisObject[];
    axisConfig: 'x' | 'y';
    updateChartData: (path: (string | number)[], value: any) => void;
    chartData?: ChartQueryData | null;
    loadXAxisData?: (label: any) => void;
}

const ChartAxis: React.FC<ChartAxisProps> = ({ axisData, axisConfig, updateChartData, chartData, loadXAxisData }) => {
    const [selectedAxis, setSelectedAxis] = useState<ChartAxisObject | null>(null);
    //const [open, setOpen] =  useState(false); //useState<number | null>(null);
    const [position, setPosition] = useState<number | null>(null);
    const [formatOption, setFormatOption] = useState<any>({});
    const [reloadXAxis, setReloadXAxis] = useState(false);

    useEffect(() => {
        if (reloadXAxis && loadXAxisData) {
            loadXAxisData?.(chartData?.labels);
            setReloadXAxis(false);
        }
    }, [reloadXAxis, loadXAxisData, chartData?.labels]);

    const positionTypes = axisConfig === 'y' ? [
        { label: 'Left', value: 'left' },
        { label: 'Right', value: 'right' },
    ] : [
        { label: 'Top', value: 'top' },
        { label: 'Bottom', value: 'bottom' },
    ];

    const getFormatOption = (optionKey: string) => {
        if (selectedAxis?.axisLabel?.formatOptions) {
            return selectedAxis?.axisLabel?.formatOptions[optionKey];
        }
    };

    const updateFormatOptions = (optionKey: string, optionValue: any) => {
        const updatedOptions = { ...formatOption, [optionKey]: optionValue };
        setFormatOption(updatedOptions);

        if (selectedAxis) {
            setSelectedAxis({
                ...selectedAxis,
                axisLabel: {
                    ...selectedAxis.axisLabel,
                    formatOptions: updatedOptions
                },
            });
        }
    };

    const renderAxisSettings = (children: ReactNode, open: boolean, setOpen: React.Dispatch<React.SetStateAction<boolean>>) => {
        return (
            <Popover
            title={
                    <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                <span>Axis Settings </span>
                <Switch
                    checked={!!selectedAxis?.show}
                    onChange={checked => {
                        if (selectedAxis) {
                            setSelectedAxis({ ...selectedAxis, show: checked });
                        }
                    }}
                    checkedChildren="Show"
                    unCheckedChildren="Hide"
                />
                </Space>
            }
            trigger="click"
            open={open}
            onOpenChange={setOpen}
            content={
                <div style={{ width: 300}}>
                    <Row gutter={8}>
                        <Col span={24} style={{ marginTop: 5 }}>
                        <InputControl label='Name' value={selectedAxis?.name} onChange={(e) => {
                            if (selectedAxis) {
                                setSelectedAxis({ ...selectedAxis, name: e.target.value });
                            }
                        }} />
                        </Col>
                        <Col span={24}>
                            <SelectControl
                                label="Type"
                                options={axisTypes}
                                value={selectedAxis?.type}
                                onChange={type => {
                                    if (selectedAxis) {
                                        setSelectedAxis({ ...selectedAxis, type: type as ChartAxisObject['type'] });
                                    }
                                }}
                            />

                        </Col>
                        {axisConfig === 'y' && (
                            <>
                            <Col span={24}>
                                <SelectControl
                                    label="Format"
                                    options={formattingOptions}
                                    value={selectedAxis?.axisLabel?.formatStyle}
                                onChange={format => {
                                    if (selectedAxis) {
                                        setSelectedAxis({ ...selectedAxis, axisLabel: { ...selectedAxis.axisLabel, formatStyle: String(format) } });
                                    }
                                }}
                            />

                        </Col>
                    <Row gutter={8} >
                        <Col span={8}>

                            <InputControl type='number' label='Decimal' value={getFormatOption('decimals')} onChange={(e) => {
                                updateFormatOptions('decimals', e.target.value);
                            }} />

                        </Col>

                        {selectedAxis?.axisLabel?.formatStyle === 'unit' && (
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

                        {selectedAxis?.axisLabel?.formatStyle === 'currency' && (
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
                        </>
                       
                    )}
<Row gutter={8}>
                        <Col span={8}>
                            <SelectControl
                                label="Position"
                                options={positionTypes}
                                value={selectedAxis?.position}
                                onChange={position => {
                                    if (selectedAxis) {
                                        setSelectedAxis({ ...selectedAxis, position: position as ChartAxisObject['position'] });
                                    }
                                }}
                            />
                            </Col>
                            <Col span={8}>
                            <InputControl
                                label="Offset"
                                type="number"
                                value={selectedAxis?.offset?.toString()}
                                onChange={(e) => {
                                    if (selectedAxis) {
                                        setSelectedAxis({ ...selectedAxis, offset: e.target.value ? parseFloat(e.target.value) : undefined });
                                    }
                                }}
                                />
                            </Col>
                             <Col span={8}>
                            <InputControl
                                label="Rotate"
                                type="number"
                                value={selectedAxis?.axisLabel?.rotate?.toString()}
                                onChange={(e) => {
                                    if (selectedAxis) {
                                        setSelectedAxis({ ...selectedAxis, axisLabel: { ...selectedAxis.axisLabel, rotate: e.target.value ? parseFloat(e.target.value) : undefined } });
                                    }
                                }}
                                />
                            </Col>
</Row>
                            <Col span={18}>
                            <SelectControl
                                label="Fonts"
                                options={chartFonts.map(font => ({ label: font, value: font }))}
                                value={selectedAxis?.axisLabel?.fontFamily}
                                onChange={(value) => {
                                    if (selectedAxis) {
                                        setSelectedAxis({ ...selectedAxis, axisLabel: { ...selectedAxis.axisLabel, fontFamily: String(value) } });
                                    }
                                }}
                                />
                            </Col>
                            <Col span={6}>
                                <SelectControl
                                    label="Size"
                                    options={[12, 14, 16, 18, 20].map(size => ({ label: String(size), value: size }))}
                                    value={selectedAxis?.axisLabel?.fontSize}
                                    onChange={(value) => {
                                        if (selectedAxis) {
                                            setSelectedAxis({ ...selectedAxis, axisLabel: { ...selectedAxis.axisLabel, fontSize: Number(value) } });
                                        }
                                    }}
                                />
                            </Col>
                            </Row>
                            <Row>
                            <Space>
         
                                <ColorPicker defaultValue="#000000" value={selectedAxis?.axisLabel?.color} size='large' onChange={
                                    (color) => {
                                        if (selectedAxis) {
                                            setSelectedAxis(
                                                { ...selectedAxis, axisLabel: { ...selectedAxis.axisLabel, color: color.toHexString() } });
                                        }
                                    }
                                } />
             
                                <Button 
                                    type={selectedAxis?.axisLabel?.fontWeight === 'bold' ? 'primary' : 'default'}
                                    onClick={() => {
                                        if (selectedAxis) {
                                            setSelectedAxis({
                                                ...selectedAxis,
                                                axisLabel: {
                                                    ...selectedAxis.axisLabel,
                                                    fontWeight: selectedAxis.axisLabel?.fontWeight === 'bold' ? 'normal' : 'bold'
                                                }
                                            });
                                        }
                                    }}
                                    style={{ height: 38, width: 38 }}
                                
                                >
                                    B
                                </Button>

                                <Button
                                    type={selectedAxis?.axisLabel?.fontStyle === 'italic' ? 'primary' : 'default'}
                                    onClick={() => {
                                    if (selectedAxis) {
                                        setSelectedAxis({
                                        ...selectedAxis,
                                        axisLabel: {
                                            ...selectedAxis.axisLabel,
                                            fontStyle: selectedAxis.axisLabel?.fontStyle === 'italic' ? 'normal' : 'italic'
                                        }
                                        });
                                    }
                                    }}
                                    style={{ fontStyle: 'italic', height: 38, width: 38 }}
                                >
                                    I
                                </Button>
                                </Space>

                    </Row>
                    <Button
                        type="primary"
                        style={{marginTop: 10}}
                        onClick={() => {
                            if (selectedAxis && axisData) {
                            // update the item with the same index as position
                            const updatedAxisData = axisData.map((axis, idx) => idx === position ? selectedAxis : axis);

                                
                                if (axisConfig === 'x') {
                                    // Update x-axis data
                                    console.log('Updating xAxis with:', updatedAxisData);
                                    updateChartData(['chartObject', 'xAxis'], updatedAxisData);
                                    setReloadXAxis(true);

                                } else {
                                    // Update y-axis data
                                    updateChartData(['chartObject', 'yAxis'], updatedAxisData);
                                }
                                setOpen(false);
                                setPosition(null);
                                setSelectedAxis(null);
                                
                            }
                        }}
                    >
                        Save Changes
                    </Button>
                </div>
            }>
              {children}
            </Popover>
        )
    }

    return (

        <>
      
        <List

            dataSource={axisData}
            size='small'
            renderItem={(item: ChartAxisObject, index) => (
                <List.Item>
                   <span style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                    <span>{item.name}</span>
                    <span style={{ display: 'flex', alignItems: 'center' }}>
                        {renderAxisSettings(
                            <Button type='text' size='small' 
                            onClick={
                                () => {
                                    setSelectedAxis(item); 
                                    setPosition(index); 
                                    // setOpen(true);
                                }
                                } >
                                <RightOutlined />
                            </Button>,
                            position === index,
                            (val) => {
                                setPosition(val ? index : null);
                            }
                        )}
                        </span>
                   </span>
                </List.Item>
            )}
        />
        </>

    );
};

export default ChartAxis;