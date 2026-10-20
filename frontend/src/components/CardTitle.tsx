import React from 'react';
import { Typography } from 'antd';

const { Title } = Typography;

interface CardTitleProps {
    title: string;
    level?: 1 | 2 | 3 | 4 | 5;
}

const CardTitle: React.FC<CardTitleProps> = ({ title, level = 4 }) => {
    return (
        <Title style={{ marginTop: 5 }} level={level}>{title}</Title>
    );
};

export default CardTitle;