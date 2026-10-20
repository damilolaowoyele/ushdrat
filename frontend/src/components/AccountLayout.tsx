import React from "react";
import { Layout, Menu, theme } from "antd";
import {
  UserOutlined,
  SafetyOutlined,
  UserSwitchOutlined,
} from "@ant-design/icons";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const { Header, Sider, Content, Footer } = Layout;

interface AppLayoutProps {
  children: React.ReactNode; // content to render inside layout
  selectedKey: string;
}

const AccountLayout: React.FC<AppLayoutProps> = ({ children, selectedKey }) => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();

 const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  return (
    <Layout style={{ minHeight: "70vh", background: colorBgContainer }}>
      {/* Sidebar */}
      <Sider width="15%"
        // collapsible
        collapsed={collapsed}
        onCollapse={(value) => setCollapsed(value)}
        style={{
          background: colorBgContainer,
        }}
      >
      <Menu
        defaultSelectedKeys={[selectedKey]}
        mode="inline"
        items={[
            {
            key: "profile",
            icon: <UserOutlined />,
            label: "Account",
            onClick: () => {
              // Handle account click
              navigate("/profile");
            },
          },
            
            {
              key: "teams",
              icon: <UserSwitchOutlined />,
              label: "Teams",
              onClick: () => {
                // Handle teams click
                navigate("/teams");
              },
            },
        ]}
        />
      </Sider>

      {/* Main Layout */}
      <Layout>

        {/* Page Content */}
        <Content style={{ margin: "8px 8px" }}>
          <div
            style={{
               padding: '1px 16px',
              minHeight: "80vh",
              background: colorBgContainer,
              borderRadius: borderRadiusLG,
            boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
            }}
          >
            {children}
          </div>
        </Content>

       
      </Layout>
    </Layout>
  );
};

export default AccountLayout;