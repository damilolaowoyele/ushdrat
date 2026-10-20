import React from 'react';
import { Button, Space } from 'antd';
import { RightOutlined } from '@ant-design/icons';

const SettingItem: React.FC<{
    buttonText: string;
}> = ({ buttonText }) => (
   
        <Button type="primary" style={{ width: '100%', justifyContent: 'space-between', padding: '16px 20px' }}>
          <span>{buttonText}</span>
          <RightOutlined />
        </Button>

);

export default SettingItem;