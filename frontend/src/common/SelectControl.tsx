import React from 'react';
import { Select, SelectProps } from 'antd';
import ControlTitle from './ControlTitle';

type Option = { label: string; value: string | number };

export interface SelectControlProps {
    label: string;
    options: { label: string; value: string | number }[];
    value?: string | number;
    onChange?: (value: string | number) => void;
    placeholder?: string;
    disabled?: boolean;
    style?: React.CSSProperties;
    info?: string;
    size?: 'large' | 'middle' | 'small';
    allowClear?: boolean;
    showSearch?: SelectProps<string | number, Option>['showSearch'];
}

const SelectControl: React.FC<SelectControlProps> = ({
    label,
    options,
    value,
    onChange,
    placeholder,
    disabled,
    style,
    info,
    size,
    allowClear,
    showSearch,
}) => (
    <div style={{ display: 'flex', flexDirection: 'column', marginBottom: 8, ...style }}>
        <ControlTitle info={info} title={label} />
        <Select
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            disabled={disabled}
            options={options}
            style={{ width: '100%' }}
            size={size}
            allowClear={allowClear}
            showSearch={showSearch}
        />
    </div>
);

export default SelectControl;