import React from 'react';
import { Button, Input, Popover, Select, Space } from 'antd';
import { DeleteOutlined, PlusOutlined, RightOutlined } from '@ant-design/icons';
import { ChartMetric } from '../types/visualize';
import MetricPopover from './MetricPopover';
import { borderStyleDashed } from '../styles/styles';
import { getColumnIcon } from '../components/DataTypeIcon';

export interface CustomDataSelectProps {
    options: ChartMetric[];
    onChange?: (value: string | number) => void;
    placeholder?: string;
    onDelete?: (value: string | number) => void;
    onUpdate?: (value: any, oldValue: any) => void;
    title?: string;
    popoverType?: 'metric' | 'dimension'; // to determine the type of popover to show
    multiple?: boolean; // whether to allow multiple selections
    // style?: React.CSSProperties;
    selecteOptions?: ChartMetric[];
}

const CustomDataSelect: React.FC<CustomDataSelectProps> = ({
    options,
    onChange,
    placeholder = 'Select...',
    onDelete,
    onUpdate,
    multiple = false, // default to false, can be changed based on requirements
    // disabled = false,
    // style,
    title,
    selecteOptions = [],
    popoverType = 'dimension', // default to 'metric'
}) => {
    const [open, setOpen] = React.useState(false);
    const [updateOpen, setUpdateOpen] = React.useState<number | null>(null);

    const hideUpdate = () => {
        setUpdateOpen(null);
    };

  
    const handleUpdateOpenChange = (newOpen: boolean, idx: number) => {
        setUpdateOpen(newOpen ? idx : null);
    };

    const hide= () => {
        setOpen(false);
    };


    const handleOpenChange = (newOpen: boolean) => {
        setOpen(newOpen);
    };

    const addOption = (selectedValue: any) => {
        // add the selected value to the selecteOptions array

        if (onChange) {
            onChange(selectedValue);
        };
        hide();
    }

    const handleDelete = (value: string | number) => {
        // remove the value from the selecteOptions array
     
        if (onDelete) {
            onDelete(value);
        }
  
    };

    const handleUpdate = (value: any, oldValue: any) => {

        if (onUpdate) {
            onUpdate(value, oldValue);
        }
        // hide();
        hideUpdate();
    };


    return (
        <div style={{  width: '100%', borderRadius: 6, }} >
        <Space direction='vertical' style={{ width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                    {title && <label style={{ fontWeight: 'bold', marginRight: 8 }}>{title}</label>}
                    <Popover
                    open={open}
                    onOpenChange={handleOpenChange}
                    // title={placeholder}
                    trigger={'click'}
                    content={
                        <div>
                            {popoverType === 'dimension' ? (
                    //   <Select 
                    //   showSearch
                    //      filterOption={(input, option) => {
                    //         const label = option?.label;
                    //         return typeof label === 'string'
                    //             ? label.toLowerCase().includes(input.toLowerCase())
                    //             : false;
                    //      }}
                    //   placeholder={placeholder} onChange={addOption} style={{ width: '300px' }}>
                    //      {options.map((opt) => (
                    //             <Select.Option key={opt.value} value={opt.value}>
                    //                 <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    //                 {opt.data_type ? getColumnIcon(opt.data_type) : null}
                    //                 {opt.label}
                    //                 </span>
                    //             </Select.Option>
                    //             ))}
                    //     </Select> 
                    <Select
                        showSearch
                        filterOption={(input, option) =>
                            (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                        }
                        placeholder={placeholder}
                        onChange={addOption}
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
                        />
                        ):(

                        <MetricPopover
                            is_update={false}
                            options={options}
                            onChange={(value) => {
                                addOption(value);
                         
                            }}
                        />)}
                        </div>
                    }
                    placement="right"
                    >
                        {multiple === false && selecteOptions.length > 0 ? (<span></span>) : (
                    <Button type='primary' shape='circle' size='small'>
                        <PlusOutlined />
                    </Button>
                        )}
                    </Popover>
                </div>
           
            {Array.isArray(selecteOptions) && selecteOptions.map((option, index) => (
                <Input
                key={index}
                size='small'
                value={
                    popoverType === 'dimension'
                        ? option.label
                        : `${option.aggregation} (${option.value})`
                } // use a value to get the value dynamically
                readOnly
                    prefix={
                        <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => handleDelete(option.value)} // pass the correct value to handler
                        style={{ marginRight: 4 }}
                        tabIndex={-1}
                        
                        />
                    }
                    suffix={
                    <Popover
                    trigger={'click'}
                    open={updateOpen === index}
                    onOpenChange={(newOpen) => handleUpdateOpenChange(newOpen, index)}
                        content={<div>
                            {popoverType === 'dimension' ? (
                            // <Select placeholder="Select..." 
                            //     value={option.value}
                                
                               
                            // onChange={(newValue)=>handleUpdate(newValue,option.value)} style={{ width: '300px' }}>
                            //   {options.map((opt) => (
                            //     <Select.Option key={opt.value} value={opt.value}>
                            //         <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            //         {opt.data_type ? getColumnIcon(opt.data_type) : null}
                            //         {opt.label}
                            //         </span>
                            //     </Select.Option>
                            //     ))}
                            //     </Select>

                                   <Select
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
                                        />
                                
                            ) : (
                            <MetricPopover
                                is_update={true}
                                option={option}
                                onUpdate={(newValue) => handleUpdate(newValue, option)}
                                options={options}
                            />
                            )}
                            </div>
                        }
                        placement="right"
                        >
                        <RightOutlined style={{ color: '#cccccc', cursor: 'pointer' }} />
                        </Popover>
                    }
                    placeholder={placeholder}
                    />
            ))}
               
            </Space>
        </div>
        );
};

export default CustomDataSelect;

