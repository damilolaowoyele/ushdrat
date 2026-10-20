import React, { use, useEffect, useState } from 'react';
import { Avatar, Button, Card, Col, Dropdown, MenuProps, Row, theme } from 'antd';
import { borderStyle } from '../../styles/styles';
import { MoreOutlined } from '@ant-design/icons';
import moment from 'moment';
import { Chart } from '../../types/visualize';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendar, faDatabase, faFilePen, faShareAlt, faTrash } from '@fortawesome/free-solid-svg-icons';
import { getBaseUrl } from '../../services/url.service';
import ShareModal from '../ShareModal';
import { API_VERSION, httpApi } from '../../api/http.api';
import {  User, UserShare } from '../../types/core';
import AvatarUsers  from '../../common/AvatarUsers';

const { Meta } = Card;

interface ChartCardProps {
  chart: Chart;
    onClick?: () => void;
}

const ChartCard: React.FC<ChartCardProps> = ({ chart, onClick }) => {
  const [openShareModal, setOpenShareModal] = useState(false);
  const [userShares, setUserShares] = useState<UserShare[]>([]);
  // const [teamShares, setTeamShares] = useState<TeamShare[]>([]);
  const [users, setUsers] = useState<User[]>([]);

   const {
    token: { borderRadiusLG, colorBgContainer, colorText },
  } = theme.useToken();

    useEffect(() => {
        const fetchShareData = async () => {
            if (chart.id === 0) return;
            const filter = `item_type=chart&item_id=${chart.id}`;
              httpApi.get<any>(`${API_VERSION}/shares?` + filter)
              .then(({ data }: { data: any }) => data).then(data => {

                setUserShares(data.users_share);
                // setTeamShares(data.teams_share);
            });
        };
        fetchShareData();
    }, [chart.id]);

    useEffect(() => {
         const users = userShares.map(u_share => u_share.user).filter((user): user is User => user !== undefined);
         setUsers(users);
    }, [userShares]);

const menuItems: MenuProps['items'] = [
    {
    key: 'edit',
    label: (
      <a href={`/visualize/${chart.id}/edit`}>
        Edit
      </a>
    ),
    icon: <FontAwesomeIcon icon={faFilePen} />,
  },
  {
    key: 'share',
     label: (
      <span
        onClick={e => {
          e.stopPropagation();
          setOpenShareModal(true);
          // hide the dropdown
          e.preventDefault();
        }}
      >
        Share
      </span>
    ),
    icon: <FontAwesomeIcon icon={faShareAlt} />,
  },
  {
    key: 'delete',
    label: (
      <a  href="#">
         Delete
      </a>
    ),
    icon: <FontAwesomeIcon icon={faTrash} />,

  },
 
];

    return(
      <>
    <Card
    // actions={actions}
        hoverable
        draggable // <-- Enable draggable
        // style={{ borderRadius: 16, cursor: 'pointer' }}
        
        onDragStart={e => {
          // e.dataTransfer.setData("chart-id", chart?.id ? chart.id.toString() : "");
          // e.dataTransfer.setData("chart-uid", chart?.uid ? chart.uid : "");
          // e.dataTransfer.setData("chart-name", chart?.name ? chart.name : "");
        }}
        styles={{ body: { padding: '8px' } }}
        onClick={() => {
            onClick && onClick();
        }}
        cover={
        <div style={{ position: 'relative', width: "100%", border: 'none' }}>
          <img
            alt={chart.name}
            src={`${getBaseUrl()}/charts/thumbnail/${chart.uid}.png`}
            style={{
              ...borderStyle,
              padding: 5,
              borderTopRightRadius: borderRadiusLG,
              borderTopLeftRadius: borderRadiusLG,
              height: 150,
              objectFit: 'cover',
              width: "100%",
            }}
            onError={e => {
              const img = e.target as HTMLImageElement;
              img.onerror = null;
              img.style.objectFit = "contain";
              img.src = "/img/svg/logo.svg";
            }}
          />
          <AvatarUsers users={users}  style={{
              position: 'absolute',
              top: 8,
              right: 8,
              
            }} />
          
        </div>
        }
    >
        <Meta
        title={
      chart.name
  }
        description={
            
                <Row style={{ marginBottom: '8px', marginTop: -10  }}>
                    <Col span={20}>
        <span
          style={{
            display: 'inline-block',
            maxWidth: '100%',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            verticalAlign: 'middle',
             fontSize: '12px'
          }}
          title={chart?.dataset?.name}
        >
          <FontAwesomeIcon icon={faDatabase} />{' '}
          {chart?.dataset?.name}
        </span>
            <br />
                        <span style={{
                            fontSize: '12px'
                        }}>
                <FontAwesomeIcon icon={faCalendar}  />{' '}
                {moment(chart.created_at).fromNow()}
            </span>
            </Col>
            <Col span={4} style={{ textAlign: 'right' }}>
                <Dropdown
                    menu={{ items: menuItems }}
                    trigger={['click']}
                >
                    <Button type="text" 
                     onClick={e => {
                        e.stopPropagation(); // Prevent parent Card onClick
                      }}
                    icon={<MoreOutlined style={{ fontSize: 20 }}  />} />
                </Dropdown>
            </Col>
            
            </Row>

        }
        />
    </Card>

      <ShareModal 
          visible={openShareModal} 
          item_id={chart?.id || 0}
          item_name={chart?.name || ''}
          item_type='chart'
          onCancel={() => setOpenShareModal(false)} 
           />
    </>
)};

export default ChartCard;