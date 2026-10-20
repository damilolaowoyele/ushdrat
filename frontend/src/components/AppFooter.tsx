import React from 'react';
import { Layout } from 'antd';
import { primaryColor } from '../styles/styles';
import { useAppInfo } from '../context/AppInfoContext';
import { Link } from 'react-router-dom';

const { Footer } = Layout;

const AppFooter: React.FC = () => {
  const appInfo = useAppInfo();

  return (
  <Footer style={{ textAlign: 'center' }}>
   {appInfo?.name} ©2026 
  </Footer>
)};

export default AppFooter;