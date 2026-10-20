import React, { useEffect, useState } from 'react';
import { Button, Card, Dropdown, MenuProps, Popconfirm, theme } from 'antd';
import { borderStyle } from '../../styles/styles';
import { Dashboard } from '../../types/visualize';
import { getBaseUrl } from '../../services/url.service';
import { faShareAlt, faTrash } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import MoreOutlined from '@ant-design/icons/lib/icons/MoreOutlined';
import ShareModal from '../ShareModal';
import { User, UserShare } from '../../types/core';
import { API_VERSION, httpApi } from '../../api/http.api';
import AvatarUsers from '../../common/AvatarUsers';

const { Meta } = Card;

interface DashboardThumbnailProps {
  dashboard: Dashboard;
  onClick?: () => void;
  onDelete?: (id: number) => void;
}

const DashboardThumbnail: React.FC<DashboardThumbnailProps> = ({ dashboard, onClick, onDelete }) => {
  const [openShareModal, setOpenShareModal] = useState(false);
  const [userShares, setUserShares] = useState<UserShare[]>([]);
  // const [teamShares, setTeamShares] = useState<TeamShare[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  const {
    token: { borderRadiusLG },
  } = theme.useToken();


  useEffect(() => {
        const fetchShareData = async () => {
            if (dashboard.id === 0) return;
            const filter = `item_type=dashboard&item_id=${dashboard.id}`;
              httpApi.get<any>(`${API_VERSION}/shares?` + filter)
              .then(({ data }: { data: any }) => data).then(data => {

                setUserShares(data.users_share);
                // setTeamShares(data.teams_share);
            });
        };
        fetchShareData();
    }, [dashboard.id]);

    const deleteDashboard = (id: number) => {
        // Implement delete functionality here
        if (onDelete) {
            onDelete(id);
        }
     
    };

    useEffect(() => {
         const users = userShares.map(u_share => u_share.user).filter((user): user is User => user !== undefined);
         setUsers(users);
    }, [userShares]);
  
  const menuItems: MenuProps['items'] = [
    //   {
    //   key: '1',
    //   label: (
    //     <a href={`/visualize/${dashboard.id}/edit`}>
    //       Edit
    //     </a>
    //   ),
    //   icon: <FontAwesomeIcon icon={faFilePen} />,
    // },
      {
        key: 'share',
         label: (
          <span
            onClick={e => {
              e.stopPropagation();
              setOpenShareModal(true);
            }}
          >
            Share
          </span>
        ),
        icon: <FontAwesomeIcon icon={faShareAlt} />,
      },
    {
      key: '2',
      label: (
        <Popconfirm 
          title="Are you sure you want to delete this dashboard?"
          onConfirm={() => deleteDashboard(dashboard?.id || 0)}
        >
          <span onClick={e => {
              e.stopPropagation();
          }}>
             Delete
          </span>
        </Popconfirm>
      ),
      icon: <FontAwesomeIcon icon={faTrash} />,
  
    },
   
  ];

    return(
    <>
        <Card
    // actions={actions}
        hoverable

        styles={{ body: { padding: '8px' } }}
        onClick={() => {
            onClick && onClick();
        }}
        cover={
          <div style={{ position: 'relative', width: "100%", border: 'none' }}>
        <img
            alt={dashboard.title}
            src={`${getBaseUrl()}/dashboards/thumbnail/${dashboard.uid}.png`}
            style={{
            ...borderStyle,
            padding: 5,
            height: 150,
            // objectFit: 'contain',
            objectFit: 'cover',
            width: "100%",
              borderTopRightRadius: borderRadiusLG,
              borderTopLeftRadius: borderRadiusLG,
            }}

            onError={e => {
            // Show alt text if image fails to load
            const img = e.target as HTMLImageElement;
            img.onerror = null; // Prevent infinite loop
            img.style.objectFit = "contain";
            img.src = "/img/svg/test_logo.png";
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
          <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", flex: 1 }}>
              {dashboard.title}
            </span>
            <Dropdown menu={{ items: menuItems }} trigger={['click']}>
              <Button
                type="text"
                onClick={e => {
                  e.stopPropagation(); // Prevent parent Card onClick
                }}
                icon={<MoreOutlined style={{ fontSize: 20 }} />}
              />
            </Dropdown>
          </span>
        }
        />
        <ShareModal
          visible={openShareModal}
          item_id={dashboard?.id || 0}
          item_name={dashboard?.title || ''}
          item_type='dashboard'
          onCancel={() => setOpenShareModal(false)}
        />
    </Card>

        
    </>

)};

export default DashboardThumbnail;