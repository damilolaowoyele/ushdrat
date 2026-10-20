import { Tooltip } from 'antd';
import React from 'react';
import { InfoCircleOutlined } from '@ant-design/icons';

type InfoControlProps = {
    info?: string;
    title?: string;
};

const ControlTitle: React.FC<InfoControlProps> = ({
    info,
    title,
}) => (
     <label style={{ marginBottom: 4, fontWeight: 500 }}>
            {title} 
            {'  '}
            {info && (<Tooltip title={info}>
                <InfoCircleOutlined />
            </Tooltip>)}
            </label>
);

export default ControlTitle;