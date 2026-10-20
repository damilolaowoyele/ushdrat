import React, { useContext, useEffect, useState } from 'react';
import { Button, Dropdown, Menu, MenuProps, Space, Switch, Typography } from 'antd';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { doLogout } from '../store/slices/authSlice';
import { useAppDispatch } from '../hooks/reduxHooks';
import { DownOutlined } from '@ant-design/icons';
import { notificationController } from '../controllers/notificationController';
import { useTranslation } from 'react-i18next';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleUser, faQuestion } from '@fortawesome/free-solid-svg-icons';
import { deleteUser, readUser } from '../services/localStorage.service';
import { ThemeContext } from './ThemeProvider';
// import ChangePassword from './ChangePassword';

const ChangePassword = React.lazy(() => import('./ChangePassword'));
const { Title } = Typography;

const TopNavigationMenu: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  // const [visible, setVisibility] = useState(false);
  const { token } = useSelector((state: { auth: { token: string } }) => state.auth);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [changePasswordModalVisible, setChangePasswordModalVisible] = useState(false);
  const { t } = useTranslation();
  const { theme, toggleTheme } = useContext(ThemeContext);

  
   const user = React.useMemo(() => readUser(), []);

    const path = location.pathname;

  let selectedKey = "";
  if (path === "/") selectedKey = "home";
  else if (path.startsWith("/datasets") || path.startsWith("/dataset")  || path.startsWith('/my-datasets') )selectedKey = "datasets";
  else if (path.startsWith("/dashboard")) selectedKey = "dashboards";
  else if (path.startsWith("/my-charts")) selectedKey = "my-charts";
  else if (path.startsWith("/my-queries")) selectedKey = "my-queries";
  else if (path.startsWith("/workspace")) selectedKey = "workspace";

 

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

   <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
     <div  style={{ flex: 1 }}><Title level={4}>Unified Data Repository</Title></div>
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

export default TopNavigationMenu;