import React from 'react';
import { Spin } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';

// create a props interface if needed
interface LoadingProps {
    // define any props if necessary
    size?: 'small' | 'default' | 'large';

}

const Loading: React.FC<LoadingProps> = ({size}) => (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
        <Spin indicator={<LoadingOutlined spin />} size={size} />
    </div>
);

export default Loading;