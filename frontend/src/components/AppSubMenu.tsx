import { Breadcrumb } from 'antd';
import { t } from 'i18next';
import React from 'react';


export type BreadcrumbItem = { key: string; title: React.ReactNode };

export interface SubMenuProps {
    customBreadcrumb?: BreadcrumbItem[];
    control?: React.ReactNode;
    title?: React.ReactNode;
}

const AppSubMenu: React.FC<SubMenuProps> = ({ customBreadcrumb, control, title }) => {

    return (
     <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '16px 16px' }}>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 16 }}>
            {title && (<div style={{ flex: 1 }}>{title}</div>)}
            <Breadcrumb items={customBreadcrumb} />
        </div>
          

            <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end' }}>{control}</div>
          </div>
    );
};

export default AppSubMenu;