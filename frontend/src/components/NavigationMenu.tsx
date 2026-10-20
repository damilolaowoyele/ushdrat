import React, { useEffect, useState } from 'react';
import { Menu } from 'antd';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { doLogout } from '../store/slices/authSlice';
import { useAppDispatch } from '../hooks/reduxHooks';
import { notificationController } from '../controllers/notificationController';
import { useTranslation } from 'react-i18next';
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
  else if (path.startsWith("/data-view"))selectedKey = "datasets";
  else if (path.startsWith("/dashboard")) selectedKey = "dashboards";
  else if (path.startsWith("/my-charts")) selectedKey = "my-charts";
  else if (path.startsWith("/workspace")) selectedKey = "workspace";

  const items = [
    { key: "home", label: <Link to="/">{t('Home')}</Link> },

    { key: "datasets", label: <Link to="/data-view">{t('Dataset')}</Link> },
    ...(isLoggedIn ? [
      {
          key: "visualizations",
          label: (
            <span>
              {t('Visualization')} 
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
          key: "metadata",
          label: (
            <span>
              {t('Metadata')} 
            </span>
          ),
          children: [
            {
              key: "data-elements",
              label: <Link to="/metadata/dataelements">{t('Data Elements')}</Link>,
            },
            {
              key: "organisation-units",
              label: <Link to="/metadata/organisationunits">{t('Organisation Units')}</Link>,
            },
            {
              key: "indicators",
              label: <Link to="/metadata/indicators">{t('Indicators')}</Link>,
            },
            {
              key: "mappings",
              label: <Link to="/metadata/mappings">{t('Mappings')}</Link>,
            }
          ]
        },
        {
          key: 'account',
          label: (
            <span>
              {t('Access')} 
            </span>
          ),
          children: [
            {
              key: "users",
              label: <Link to="/admin/users">{t('Users')}</Link>,
            },
            {
              key: "teams",
              label: <Link to="/teams">{t('Teams')}</Link>,
            },
          ]
        },
        {
          key: "scheduler",
          label: <Link to="/scheduler">{t('Scheduler')}</Link>, 
        },
        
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
  

  return (

    <>

   <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', height: '100%' }}>
      <Menu
        mode="inline"
        theme="dark"
        selectedKeys={[selectedKey]}
        items={items}
        defaultSelectedKeys={["1"]}
        style={{ flex: 1 }}
      />

       <ChangePassword visible={changePasswordModalVisible}  onClose={() => setChangePasswordModalVisible(false)} />
    </div>
    </>

     
  );
};

export default NavigationMenu;