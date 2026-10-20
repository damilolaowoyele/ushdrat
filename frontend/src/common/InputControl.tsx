import React from 'react';
import { Input } from 'antd';
import ControlTitle from './ControlTitle';

interface InputControlProps {
    label: string;
    value?: string;
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
    placeholder?: string;
    disabled?: boolean;
    type?: string;
    style?: React.CSSProperties;
    size?: 'small' | 'middle' | 'large';
    info?: string;
}

const InputControl: React.FC<InputControlProps> = ({
    label,
    value,
    onChange,
    placeholder,
    disabled,
    type = 'text',
    style,
    size,
    info,
}) => (
    <div style={{ display: 'flex', flexDirection: 'column', marginBottom: 8, ...style }}>
        <ControlTitle info={info} title={label} />
        <Input
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            disabled={disabled}
            type={type}
            size={size}
        />
    </div>
);

export default InputControl;