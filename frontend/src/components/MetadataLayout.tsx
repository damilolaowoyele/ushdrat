import React from "react";
import { Layout, Menu, theme } from "antd";
import {
  DatabaseOutlined,
  EnvironmentOutlined,
  NumberOutlined,
} from "@ant-design/icons";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const { Header, Sider, Content, Footer } = Layout;

interface MetadataLayoutProps {
  children: React.ReactNode; // content to render inside layout
  selectedKey: string;
}

const MetadataLayout: React.FC<MetadataLayoutProps> = ({ children, selectedKey }) => {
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
            key: "dataelements",
            icon: <DatabaseOutlined />,
            label: "Data Elements",
            onClick: () => {
              // Handle data elements click
              navigate("/metadata/dataelements");
            },
          },
            {
            key: "organisationunits",
            icon: <EnvironmentOutlined />,
            label: "Organisation Units",
            onClick: () => {
              // Handle organisation units click
              navigate("/metadata/organisationunits");
            },
          },
            {
              key: "datavalues",
              icon: <NumberOutlined />,
              label: "Data Values",
              onClick: () => {
                // Handle data values click
                navigate("/metadata/datavalues");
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
               padding: '1px 1px',
              minHeight: "80vh",
             // background: colorBgContainer,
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

export default MetadataLayout;