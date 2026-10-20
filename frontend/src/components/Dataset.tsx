import React from 'react';
import { Card, Space, Tooltip } from 'antd';
import { Dataset } from '../types/dataset';
import moment from 'moment';
import { BranchesOutlined, CalendarOutlined, SafetyOutlined } from '@ant-design/icons';
import { borderStyle } from '../styles/styles';

interface DatasetCardProps {
    onClick?: () => void;
    dataset: Dataset
}

const multilineEllipsisStyle: React.CSSProperties = {
  display: '-webkit-box',
  WebkitLineClamp: 1,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
  width: '100%',
  color: '#888',
  textOverflow: 'ellipsis',
  marginBottom: '8px',
  fontSize: '12px',
};

const itemStyles: React.CSSProperties = {
  fontSize: '12px',
};

const { Meta } = Card;

const DatasetCard: React.FC<DatasetCardProps> = ({ dataset, onClick }) => {
    
    return (
//  <img src={`/img/svg/${src}`} alt={src} width={width} height={height} />
<Tooltip title={dataset.name} placement="top">
        <Card styles={{ body: {padding: '16px'} }} onClick={onClick} hoverable 
    style={{ ...borderStyle, borderRadius: '10px' }}
    // cover={
    //   <img
    //     style={{ borderRadius: '10px 10px 0 0', height: '100px', objectFit: 'cover', border: '1px solid #cccccc', borderBottom: 'none' }}
    //     alt={dataset.name}
    //     src='/img/dataset.png'
    //   />
    // }
    // actions={[
    //   <SettingOutlined key="setting" />,
    //   <EditOutlined key="edit" />,
    //   <EllipsisOutlined key="ellipsis" />,
    // ]}
  >
    <Meta
      title={dataset.name}
      description={<div>
   
      <div style={multilineEllipsisStyle}>
        {dataset.description}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={itemStyles}>
          <SafetyOutlined style={{ color: '#FE5D26' }} /> {dataset.is_public ? 'Public' : 'Private'}
        </span>
        <span style={itemStyles}>
          <CalendarOutlined style={{ color: '#FE5D26' }} /> {moment(dataset.created_at).fromNow()}
        </span>
      </div>
        </div> }
    />
  </Card>
  </Tooltip>
    );
};

export default DatasetCard;