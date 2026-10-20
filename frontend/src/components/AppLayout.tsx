import React, { useEffect, useState } from 'react';
import { Layout, theme } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import AppFooter from './AppFooter';
import NavigationMenu from './NavigationMenu';
import { Header } from 'antd/es/layout/layout';
import { useSelector } from 'react-redux';
import Sider from 'antd/es/layout/Sider';
import TopNavigationMenu from './TopNavigationMenu';

const { Content } = Layout;

const AppLayout: React.FC = () => {
  const {
    token: { colorBgContainer },
  } = theme.useToken();

  const { token } = useSelector((state: { auth: { token: string } }) => state.auth);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
   const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
      if (token !== "" && token !== null && token !== 'bearerToken') {
        setIsLoggedIn(true);
      } else { 
        setIsLoggedIn(false);
          if (location.pathname !== "/login" && location.pathname !== "/register" && location.pathname !== "/forgot-password") {
          navigate("/login");
        }
      }
    }
    , [token]);


  return (

  <Layout className="layout" style={{ minHeight: '100vh' }}>

     { isLoggedIn && (
   <Sider
        breakpoint="lg"
        collapsedWidth="0"
        onBreakpoint={(broken) => {
          console.log(broken);
        }}
        onCollapse={(collapsed, type) => {
          console.log(collapsed, type);
        }}
      >
        <div className="demo-logo-vertical" />
        <NavigationMenu />
      </Sider>)}
    <Layout>
    { isLoggedIn && (
    <Header  style={{
          position: 'sticky',
          top: 0,
          zIndex: 1,
          width: '100%',
          height: 64,
          display: 'flex',
          alignItems: 'center',
             background: colorBgContainer,
             paddingLeft: 10
        }}>
    {/* <AppHeader /> */}
    <TopNavigationMenu />

    </Header> )}
    <Content style={{ padding: '0 10px' }}>
 
        <Outlet />

    </Content>
    { isLoggedIn && (
        <AppFooter />
    )}
      </Layout>
  </Layout>

)};

export default AppLayout;