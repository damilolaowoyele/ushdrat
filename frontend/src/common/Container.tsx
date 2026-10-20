import { theme } from 'antd';
import React, { ReactNode } from 'react';

interface ContainerProps {
    children: ReactNode;
    className?: string;
    style?: React.CSSProperties;
}

const Container: React.FC<ContainerProps> = ({ children, className = '', style }) => {
    const {
        token: { colorBgContainer, borderRadiusLG },
    } = theme.useToken();

    return (
        <div className={`site-layout-content ${className}`} style={{
            background: colorBgContainer,
            minHeight: 280,
            padding: 10,
            borderRadius: borderRadiusLG,
            ...style
        }}>
      
            {children}
        </div>
    );
};

export default Container;