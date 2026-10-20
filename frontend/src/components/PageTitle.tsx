import React from 'react';
import { ArrowRightOutlined } from '@ant-design/icons';

interface PageTitleProps {
    title: string;
    subTitle?: string;
    icon?: React.ReactNode;
}

const PageTitle: React.FC<PageTitleProps> = ({ title, subTitle = '', icon }) => {
    return (
        <div className="page-title" style={{ marginBottom: '1.5rem' }}>
             
            <h5 style={{ fontSize: '20px', marginTop: '0', marginBottom: '10px' }}>{icon !== undefined && icon !== null ? icon : <ArrowRightOutlined />} {title}</h5>
            { subTitle && <h6 style={{ fontSize: '.8rem', color: '#555', margin: '0 5px' }}>{subTitle}</h6> }
            
                {/* Add any subtitle or description here if needed */}
        </div>
    );
};

export default PageTitle;