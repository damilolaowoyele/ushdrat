import React, { ReactNode, useState } from 'react';
import { Select, Input, Space, Transfer, TransferProps, Popover, Button, List, Tag } from 'antd';
import { DatasetMetadata, DimOption, FilterOption } from '../../types/visualize';
import { DeleteOutlined, PlusOutlined, RightOutlined } from '@ant-design/icons';

const { Option } = Select;

export interface ChartFilterProps {
    columns: DimOption[];
    chartMetadata?: DatasetMetadata; // Optional, can be used to pass additional metadata if needed
    //setFilterOptions: React.Dispatch<React.SetStateAction<FilterOption[]>>;
    updateChart: (path: (string | number)[], value: any) => void;
    filterOptions?: FilterOption[]; // Optional, can be used to pass existing filter options
    setServerUpdate: React.Dispatch<React.SetStateAction<boolean>>; // Optional, can be used to trigger server updates
}

const ChartFilter: React.FC<ChartFilterProps> = ({ columns, updateChart, chartMetadata, filterOptions, setServerUpdate }) => {
    const [filterOption, setFilterOption] = useState<string>('');
    // const unique_values = chartMetadata?.unique_values || []; // Assuming unique_values is an array of unique values for the selected column
    const [updateOpen, setUpdateOpen] = React.useState<number | null>(null);
    const [selectedColumn, setSelectedColumn] = useState<string | null>(null);
    const [targetKeys, setTargetKeys] = useState<TransferProps['targetKeys']>([]);
    const [selectedKeys, setSelectedKeys] = useState<TransferProps['targetKeys']>([]);
    const [filterValue, setFilterValue] = useState<string | { from: string; to: string }>(''); // For BETWEEN, we can use an object with from and to values
    const [to, setTo] = useState<string>('');
    const [from, setFrom] = useState<string>('');
    const [open, setOpen] = useState<boolean>(false);

    const getFilterValue = () => {
        if (filterOption === 'IN') {
            return targetKeys as string[]; // Cast to string[]
        } else if (filterOption === 'BETWEEN') {
            return { to, from };
        } else {
            return filterValue as string;
        }
    };

    // get the unique values for the selected column
   const handleColumnChange = () => {
    if (
        !chartMetadata ||
        !chartMetadata.unique_values ||
        typeof chartMetadata.unique_values !== 'object'
    ) {
        return [];
    }
    if (filterOption !== 'IN' || !selectedColumn) {
        return [];
    }
    // unique_values is an object: { Country: [...], Year: [...], ... }
    return chartMetadata.unique_values[selectedColumn] || [];
};

const filterPopoverContent = (children: ReactNode, opts: string = "add", open: boolean, setOpen: React.Dispatch<React.SetStateAction<boolean>>) => {
 
        return (
        <Popover
            trigger="click"
            open={open}
            onOpenChange={setOpen}
            title={ opts === "add" ? "Add Filter" : "Update Filter"}
            content={ <Space direction='vertical' style={{ minWidth: '300px' }}>
          
                <div style={{ display: 'flex', gap: 8, width: '100%' }}>
                {/* <Select placeholder="Select a column" value={selectedColumn}
                showSearch
                   filterOption={(input, option) =>
                        (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                        }
                style={{ flex: 3, minWidth: 0 }}
                    onChange={(value) => {
                        setSelectedColumn(value);
                        // Optionally, you can also reset the filter option when the column changes
                        //setFilterOption('');
                    }}
                >
                {columns.map(ds => (
                    <Option key={ds.value} value={ds.value}>{ds.label}</Option>
                ))}
                </Select> */}
     <Select
        showSearch
        filterOption={(input, option) =>
            String(option?.children ?? '').toLowerCase().includes(input.toLowerCase())
        }
        placeholder="Select a column"
        value={selectedColumn}
        style={{ flex: 3, minWidth: 0 }}
        onChange={(value) => {
            setSelectedColumn(value);
            // Optionally, reset the filter option when the column changes
            // setFilterOption('');
        }}
        >
        {columns.map(ds => (
            <Select.Option key={ds.value} value={ds.value}>
            {ds.label}
            </Select.Option>
        ))}
        </Select>
                <Select onChange={setFilterOption} placeholder="Select filter option"
                style={{ flex: 2, minWidth: 0 }} value={filterOption}>
                    <Option value="=">=</Option>
                    <Option value="IN">IN</Option>
                    <Option value=">">Greater than</Option>
                    <Option value="<">Less than</Option>
                    <Option value="!=">Not equal</Option>
                    <Option value="BETWEEN">Between</Option>
                    <Option value="LIKE">Like</Option>
                    </Select>
            </div>
            {( filterOption === "IN") &&
            (
            
                <Transfer
                    dataSource={handleColumnChange().map((value: any) => ({
                        key: value,
                        title: value,
                    }))}
                    titles={['Options', 'Seletected']}
                    showSearch
                    render={item => item.title}
                    listStyle={{
                    
                        height: 250,
                    }}

                     filterOption={(inputValue, item) => {
                        const title = String(item.title || "");
                        return title.toLowerCase().includes(inputValue.toLowerCase());
                    }}
                    targetKeys={targetKeys}
                    selectedKeys={selectedKeys}
                    onChange={setTargetKeys}
                    onSelectChange={(sourceSelectedKeys, targetSelectedKeys) => {
                        setSelectedKeys([...sourceSelectedKeys, ...targetSelectedKeys]);
                    }}
                    />
            )}
            {(filterOption !== "IN" && filterOption !== "BETWEEN") && (<Input
                    placeholder="Enter value"
                    onChange={(e) => setFilterValue(e.target.value)}
                    value={filterValue as string} // Cast to string for Input value
                    style={{ flex: 1, minWidth: 0 }}
                    
                />)}
                    {(filterOption === "BETWEEN") && (
                    <Space.Compact  style={{ flex: 1, minWidth: 0, width: '100%' }}>
                        <Input  placeholder="from" onChange={(e)=> setFrom(e.target.value)} value={from}  />
                        <Input placeholder="to" 
                        onChange={(e) => setTo(e.target.value)} 
                        value={to}
                        />
                    </Space.Compact>
                    )}
            
            <Button type="primary" onClick={() => {
                const newFilter: FilterOption = {
                    column: selectedColumn || '',
                    operator: filterOption,
                    value: getFilterValue(), // Use targetKeys for IN, otherwise use Input value
                  
                };
                if (getFilterValue() === '') {
                    // If no value is provided, do not add the filter
                    return; 
                }
                // If updating, replace the existing filter option
                if (opts === "update" && updateOpen !== null && filterOptions) {
                    const updatedFilters = [...filterOptions];
                    updatedFilters[updateOpen] = newFilter;
                    // setFilterOptions(updatedFilters);
                    updateChart(['filters'], updatedFilters);

                } else {
                    // setFilterOptions(prev => [...prev, newFilter]);

                    updateChart(['filters'], [...(filterOptions || []), newFilter]);
                
                }
                setServerUpdate(true); // Trigger server update if needed
                setSelectedColumn(null);
                setFilterOption('');
                setTargetKeys([]);
                setSelectedKeys([]);
                // close the popover after adding/updating the filter
                setOpen(false);
            }}  style={{ marginTop: 8 }}>
                {opts === "add" ? "Add" : "Update"}
            </Button>

                    </Space>}>
            {children}

            </Popover>
   
    );
}



    return (
      <Space direction="vertical" style={{ width: '100%' }}>
       <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <label style={{ marginBottom: 0 }}>Filter</label>
             {filterPopoverContent(<Button onClick={()=>setOpen(true)} type="primary" 
             shape='circle'
             size="small">
                <PlusOutlined />
            </Button>, "add", open, setOpen)}
            </div>
           
             {/* Render the list of selected filter options */}
            <List
                size="small"
                bordered
                dataSource={filterOptions || []}
                locale={{ emptyText: "No filters added yet" }}
                renderItem={(item: FilterOption, idx) => (
                    <List.Item>
                    <span style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                    <span>

                    <DeleteOutlined style={{ color: 'red' }} onClick={() => {
                        const updatedFilters = (filterOptions || []).filter((_, index) => index !== idx);
                        updateChart(['filters'], updatedFilters);
                        setServerUpdate(true);
                    }} />
                        &nbsp;
                        <b>{item.column}</b> <Tag>{item.operator}</Tag>
                        {item.operator === 'IN'
                        ? Array.isArray(item.value)
                            ? (item.value as string[]).join(', ')
                            : String(item.value)
                        : item.operator === 'BETWEEN' && typeof item.value === 'object'
                            ? `from ${(item.value as any).from} to ${(item.value as any).to}`
                            : String(item.value)}
                            </span>
                            <span style={{ float: 'right' }}>
                        {filterPopoverContent(
                            <Button type="text" size="small" onClick={() => {
                                setSelectedColumn(item.column);
                                    setFilterOption(item.operator);
                                    
        
                                    if (item.operator === 'IN' && Array.isArray(item.value)) {
                                    setTargetKeys(Array.isArray(item.value) ? item.value as string[] : []);
        setSelectedKeys(Array.isArray(item.value) ? item.value as string[] : []);
                                    } else if (item.operator === 'BETWEEN' && typeof item.value === 'object') {
                            
                                    setFrom(typeof item.value === 'object' && (item.value as { from: string; to: string }).from ? (item.value as { from: string; to: string }).from : '');
        setTo(typeof item.value === 'object' && (item.value as { from: string; to: string }).to ? (item.value as { from: string; to: string }).to : '');
                                    } else {
                                    setFilterValue(String(item.value));
                                    }

                                setUpdateOpen(idx); // Set the index to open the popover for editing
                                // Open the popover for editing
                                }
                            }>
                                <RightOutlined />
                            </Button>,
                            "update", updateOpen === idx ? true : false, (val) => {
                                setUpdateOpen(val ? idx : null);
                            }
                        )}
                        </span>
                    </span>
                    </List.Item>
                )}
                
            />
        </Space>
   
    );
};

export default ChartFilter;