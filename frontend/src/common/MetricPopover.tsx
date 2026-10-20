
import { Select, Button, Form, Row, Col } from "antd";
import React, { useEffect } from "react";
import { ChartMetric } from "../types/visualize";
import { getColumnIcon } from "../components/DataTypeIcon";
import { chartTypeOptions, chartTypeObjects } from "../chart/chartObjects";
import { EChartType } from "../chart/chartConfig";

interface MetricPopoverProps {
    option?: ChartMetric;
    onChange?: (value: ChartMetric) => void;
    onUpdate?: (value: ChartMetric, oldValue: ChartMetric) => void;
    options?: ChartMetric[];
    is_update: boolean; 
    metrics?: ChartMetric[];
}

const MetricPopover: React.FC<MetricPopoverProps> = (props) => {
    const [selectedOption, setSelectedOption] = React.useState<ChartMetric | undefined>(props.option);
    const [chartTypeLists, setChartTypeLists] = React.useState<any[]>([]);

    const firstMetricChartType = props.metrics?.[0]?.chart_type;
    useEffect(() => {
        if (firstMetricChartType) {
            // get the chartTypeObject
            const chartTypeObject = chartTypeObjects.find(obj => obj.type === firstMetricChartType);
            //setSelectedChartTypeObject(chartTypeObject);

            //get the possible chart combinations
            const possibleCombinations = chartTypeObject?.chartSettings?.possibleChartCombinations;

            if (possibleCombinations) {
                setChartTypeLists(
                    chartTypeOptions.filter(opt =>
                        possibleCombinations?.map(pc => pc as EChartType).includes(opt.value as EChartType)
                    )
                );
            }
            
        }
        else {
            setChartTypeLists(chartTypeOptions);
        }
    }, [firstMetricChartType]);

    const [form] = Form.useForm();
    // const [dataType, setDataType] = React.useState<string | undefined>(undefined);

    const getAggregationOptions = (dataType: string) => {
        switch (dataType) {
            case 'number':
            case 'float': 
            case 'float4':
            case 'float64':
            case 'integer':
            case 'bigint':
            case 'decimal':
            case 'double':
            case 'numeric':
            case 'real':
            case 'smallint':
            case 'tinyint':
            case 'bigserial':
            case 'serial':
            case 'int4':
            case 'int8':
            case 'int2':
            case 'int64':  
                return [
                    { value: 'SUM', label: 'SUM' },
                    { value: 'AVG', label: 'AVG' },
                    { value: 'COUNT', label: 'COUNT' },
                    { value: 'MAX', label: 'MAX' },
                    { value: 'MIN', label: 'MIN' },
                ];
            case 'string':
            case 'text':
                return [
                    { value: 'COUNT', label: 'COUNT' },
                    { value: 'MAX', label: 'MAX' },
                    { value: 'MIN', label: 'MIN' },
                ];
            case 'date':
            case 'datetime':
                return [
                    { value: 'COUNT', label: 'COUNT' },
                    { value: 'MAX', label: 'MAX' },
                    { value: 'MIN', label: 'MIN' },
                ];
            default:
                return [
                    { value: 'COUNT', label: 'COUNT' },
                ];
        }
    };

    // const handleChange = () => {
    //     if (props.onChange && selectedOption) {
    //         props.onChange(selectedOption);
    //     }
    //     setSelectedOption(undefined);
    //     form.resetFields();
    // };

    // const handleUpdate = () => {
    //     if (props.onUpdate && selectedOption && props.option) {
    //         props.onUpdate(selectedOption, props.option);
    //     }
    // };

    return (
        <div style={{ width: '300px' }}>
         <Form
    form={form}
    layout="vertical"
    initialValues={{
        column: selectedOption?.value,
        aggregation: selectedOption?.aggregation,
        visualType: selectedOption?.chart_type,
    }}
    onValuesChange={(changed, all) => {
        // Update selectedOption state when form values change
        if (changed.column !== undefined) {
            const opt = props.options?.find(opt => opt.value === changed.column);
            if (opt) {
                setSelectedOption({ ...opt, aggregation: form.getFieldValue('aggregation') });
            }
        }
        if (changed.aggregation !== undefined && selectedOption) {
            setSelectedOption({ ...selectedOption, aggregation: changed.aggregation });
        }
    }}
    onFinish={values => {
        const opt = props.options?.find(opt => opt.value === values.column);
        if (opt) {
            const metric = { ...opt, aggregation: values.aggregation, name: `${values.aggregation}(${opt.value})`, chart_type: values.visualType };
            setSelectedOption(metric);
            if (props.is_update) {
                if (props.onUpdate && props.option) {
                    props.onUpdate(metric, props.option);
                }
            } else {
                if (props.onChange) {
                    props.onChange(metric);
                }
                setSelectedOption(undefined);
                form.resetFields();
            }
        }
    }}
>
    <Form.Item
        label="Column"
        name="column"
        rules={[{ required: true, message: 'Please select a column' }]}
    >


                                   {/* <Select
                                        showSearch
                                        filterOption={(input, option) =>
                                            (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                                        }
                                        value={option.value}
                                        placeholder={placeholder}
                                        onChange={(newValue)=>handleUpdate(newValue,option.value)}
                                        style={{ width: '300px' }}
                                        options={options.map(opt => ({
                                            label: opt.label,
                                            value: opt.value,
                                            icon: opt.data_type ? getColumnIcon(opt.data_type) : null,
                                        }))}
                                        optionRender={(option) => (
                                            <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                            {option.data.icon}
                                            {option.data.label}
                                            </span>
                                        )}
                                        /> */}

        <Select
            showSearch
             filterOption={(input, option) =>
                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
            }
            style={{ width: '100%' }}
            placeholder="Select a column"
             options={props.options?.map(opt => ({
                                            label: opt.label,
                                            value: opt.value,
                                            icon: opt.data_type ? getColumnIcon(opt.data_type) : null,
                                        }))}
                                        optionRender={(option) => (
                                            <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                            {option.data.icon}
                                            {option.data.label}
                                            </span>
                                        )}
            // options={
            //     props.options?.map(opt => ({
            //         value: opt.value,
            //         label: (
            //         <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
            //             {opt.data_type ? getColumnIcon(opt.data_type) : null}
            //             {opt.label}
            //         </span>
            //         ),
            //     })) || []
            //     }
        />
    </Form.Item>
    <Row gutter={16}>
        <Col span={12}>
            <Form.Item
                label="Aggregation"
                name="aggregation"
                rules={[{ required: true, message: 'Please select an aggregation' }]}
            >
                <Select
                    style={{ width: '100%' }}
                    placeholder="aggregation"
                    options={getAggregationOptions(selectedOption?.data_type || 'string')}
                />
            </Form.Item>
        </Col>
        <Col span={12}>
            <Form.Item
                label="Visual Type"
                name="visualType"
                rules={[{ required: true, message: 'visual type' }]}
            >
                <Select
                    style={{ width: '100%' }}
                    placeholder="Select a visual type"
                    options={chartTypeLists}
                />
            </Form.Item>
        </Col>
    </Row>
   
    <Form.Item>
        <Button
            type="primary"
            htmlType="submit"
        >
            {props.is_update ? 'Update' : 'Add'}
        </Button>
    </Form.Item>
</Form>
        </div>
    );
};

export default MetricPopover;






// import { Space, Select, Button } from "antd";
// import React from "react";
// import { DimOption } from "../types/visualize";

// interface MetricPopoverProps {
//     option?: DimOption;
//     onChange?: (value: DimOption) => void;
//     onUpdate?: (value: DimOption, oldValue: DimOption) => void;
//     options?: DimOption[];
//     is_update: boolean; 
// }
// // initialize is_update to false if not provided
// const MetricPopover: React.FC<MetricPopoverProps> = (props) => {
//     const [selectedOption, setSelectedOption] = React.useState<DimOption | undefined>(props.option);

//     const handleChange = () => {
//         if (props.onChange && selectedOption) {
//             props.onChange(selectedOption);
//         }
//         setSelectedOption(undefined); // reset the selected option after adding/updating
//     }
//     const handleUpdate = () => {
//         if (props.onUpdate && selectedOption && props.option) {
//             props.onUpdate(selectedOption, props.option);
//         }
//     };

//     return ( <div style={{ width: '300px' }}>
//     <Space direction="vertical" style={{ width: '100%' }}>
//         <div>
//         <label>Column</label>
//             <Select
//                 style={{ width: '100%' }}
//                 placeholder="Select a column"
//                 value={selectedOption?.value}
//                 options={props.options?.map(opt => ({ value: opt.value, label: opt.label })) || []}
                
//                 onChange={(value) => {
//                     const opt = props.options?.find(opt => opt.value === value);
//                     if (opt) {
//                         setSelectedOption(opt);
//                     }
                    
//                 }}
//             />
//             </div>
//             <div>
//             <label>Aggregation</label>
//             <Select
//             value={selectedOption?.optional}
//                 style={{ width: '100%' }}
//                 placeholder="Select a aggregation"
//                 options={[
//                     { value: 'SUM', label: 'SUM' },
//                     { value: 'AVG', label: 'AVG' },
//                     { value: 'COUNT', label: 'COUNT' },
//                     { value: 'MAX', label: 'MAX' },
//                     { value: 'MIN', label: 'MIN' },
//                 ]}
//                 onChange={(value) => {
//                     // update the optional property of the selected option
//                     if (selectedOption) {
//                         const updatedOption = { ...selectedOption, optional: value };
//                         setSelectedOption(updatedOption);
//                     }
//                 }}
//             />
//             </div>
//             <Button type="primary" size='small' onClick={() => {
//                 if (props.is_update) {
//                     handleUpdate();
//                 } else {
//                     handleChange();
//                 }
//                 }}>
//                 {props.is_update ? 'Update' : 'Add'}
//             </Button>
           
//         </Space>
//         </div>
//     );
// }

// export default MetricPopover;
