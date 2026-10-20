import React, { useContext, useEffect, useState } from 'react';
import { Button, Dropdown, Menu, MenuProps, Space } from 'antd';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { doLogout } from '../store/slices/authSlice';
import { useAppDispatch } from '../hooks/reduxHooks';
import { DownOutlined } from '@ant-design/icons';
import { notificationController } from '../controllers/notificationController';
import { useTranslation } from 'react-i18next';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleUser } from '@fortawesome/free-solid-svg-icons';
import { deleteUser, readUser } from '../services/localStorage.service';

const ChangePassword = React.lazy(() => import('./ChangePassword'));

const NavigationMenu: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { token } = useSelector((state: { auth: { token: string } }) => state.auth);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [changePasswordModalVisible, setChangePasswordModalVisible] = useState(false);
  const { t } = useTranslation();

  
   const user = React.useMemo(() => readUser(), []);

    const path = location.pathname;

  let selectedKey = "";
  if (path === "/") selectedKey = "home";
  else if (path.startsWith("/datasets") || path.startsWith("/dataset")  || path.startsWith('/my-datasets') )selectedKey = "datasets";
  else if (path.startsWith("/dashboard")) selectedKey = "dashboards";
  else if (path.startsWith("/my-charts")) selectedKey = "my-charts";
  else if (path.startsWith("/workspace")) selectedKey = "workspace";

  const items = [
    { key: "home", label: <Link to="/">{t('Home')}</Link> },

    { key: "datasets", label: <Link to="/datasets">{t('Datasets')}</Link> },
    ...(isLoggedIn ? [
      {
          key: "visualizations",
          label: (
            <span>
              {t('Visualization')} <DownOutlined style={{ fontSize: 10, marginLeft: 4 }} />
            </span>
          ),
          children: [
            {
              key: "my-charts",
              label: <Link to="/my-charts">{t('Charts')}</Link>,
            },
            {
              key: "dashboards",
              label: <Link to="/dashboards">{t('Dashboards')}</Link>,
            },
          
          ]
        },
        {
          key: 'account',
          label: (
            <span>
              {t('Access Management')} <DownOutlined style={{ fontSize: 10, marginLeft: 4 }} />
            </span>
          ),
          children: [
            {
              key: "users",
              label: <Link to="/profile">{t('Users')}</Link>,
            },
            {
              key: "teams",
              label: <Link to="/teams">{t('Teams')}</Link>,
            },
          ]
        }
        
  ] : []),

    
  

  ];
 

  const changePassword = () => {
    // toggle the modal
    setChangePasswordModalVisible(true);
  }
  

  useEffect(() => {
    if (token !== "" && token !== null && token !== 'bearerToken') {
      setIsLoggedIn(true);
    } else { 
      setIsLoggedIn(false);
    }
  }
  , [token]);


//   const toggleButton = () => {
//     setVisibility(!visible);
//   };

  
    const logout = () => {
      // Handle logout logic here
      // clear token, user data, etc.
      // setLoading(true);
      deleteUser();
      dispatch(doLogout())
        .unwrap()
        .then(() => navigate('/login'))
        .catch((err: { message: any; }) => {
          notificationController.error({ message: err.message });
          // setLoading(false);
          setIsLoggedIn(false);
        });
    }
  
    const menuItems: MenuProps['items'] = [
        {
            key: 'new-dataset',
            label: t('New Dataset'),
            onClick: () => navigate("/new-dataset"),
        },
        {
          key: 'connections',
          label: t('Data Sources'),
          onClick: () => navigate("/connections"),
        },

        // {
        //     key: '2',
        //     label: t('My Datasets'),
        //     onClick: () => navigate("/my-datasets"),
        // },
        // {
        //     key: '3',
        //     label: t('Change Password'),
        //     onClick: changePassword,
        // },
        {
          key: 'my-account',
          label: t('My Account'),
          onClick: () => navigate("/profile"),
        },
        {
            type: 'divider',
        },
        {
            key: 'my-account',
            label: t('Logout'),
            onClick: logout,
        },
        ];

  return (
    // <Menu mode="horizontal" selectedKeys={[selectedKey]} items={items} defaultSelectedKeys={["1"]}>

    // </Menu>
    <>
     <style>
    {`
      .ant-menu-item-selected a {
        color: #096B68 !important;
      }
      .ant-menu-item-selected::after {
        border-bottom: 2px solid #096B68 !important;
      }
    `}
  </style>
   <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
      <Menu
        mode="horizontal"
        selectedKeys={[selectedKey]}
        items={items}
        defaultSelectedKeys={["1"]}
        style={{ flex: 1 }}
      />
      <Space>

      {isLoggedIn && (
        <Dropdown menu={{items: menuItems}} placement="bottomRight" >
          <Button
            type="text"
            icon={<FontAwesomeIcon icon={faCircleUser} />}
            style={{ marginLeft: 16, fontWeight: 600 }}
          >
            {user ? user?.firstName : t('Account')} <DownOutlined />
          </Button>
        </Dropdown>
      )}
        {!isLoggedIn && (
            <Button
            type="primary"
            onClick={() => navigate('/login')}
            style={{ marginLeft: 16, fontWeight: 600 }}
            >
            {t('Login')}
            </Button>
        )}

        </Space>
       <ChangePassword visible={changePasswordModalVisible}  onClose={() => setChangePasswordModalVisible(false)} />
    </div>
    </>

     
  );
};

export default NavigationMenu;