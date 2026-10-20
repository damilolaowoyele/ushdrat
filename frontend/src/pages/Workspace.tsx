import React, { useEffect, useState } from 'react';
import { Tabs, Table, Button, Space, Card, Row, Empty, Col, Typography, Popconfirm, theme, TabsProps, Tooltip } from 'antd';
import { Chart, Dashboard } from '../types/visualize';
import { Dataset } from '../types/dataset';
import crudService from '../api/crud';
import { httpApi } from '../api/http.api';
import ChartCard from '../components/chart_components/ChartCard';
import { useNavigate } from 'react-router-dom';
import DatasetCard from '../components/Dataset';
import { useTranslation } from 'react-i18next';
import { faCalendar, faChartSimple, faDashboard, faDatabase, faHome, faPen, faTrash } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import moment from 'moment';
import useCustomNotification from '../components/CustomNotification';
import AppSubMenu from '../components/AppSubMenu';
import DashboardThumbnail from '../components/chart_components/DashboardThumbnail';
import CardGallery from '../common/CardGallery';



interface WorkspaceData {
  dashboards: Dashboard[];
  charts: Chart[];
  datasets: Dataset[];
  queries: any[];
}

const Workspace: React.FC = () => {
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  const siderStyle: React.CSSProperties = {
    background: colorBgContainer,
  };

  // State for data
  const [charts, setCharts] = useState<Chart[]>([]);
  const [dashboards, setDashboards] = useState<Dashboard[]>([]);
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { openNotification, contextHolder } = useCustomNotification();
  const [loading, setLoading] = useState(true);
   const [activeKey, setActiveKey] = useState('home');

  const breadcrumbs = [
    { key: "/", title: <a href="/">Home</a> },
    { key: "/workspace", title: "Workspace" },
  ];




  useEffect(() => {
    httpApi.get('/api/v1/workspaces')
      .then(({ data }: { data: WorkspaceData }) => {
        setCharts(data.charts);
        setDatasets(data.datasets);
        setDashboards(data.dashboards);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);


  const handleDashboardClick = (id: string) => {
        // navigate(`/dataset/${datasetUid}`);
        navigate('/dashboard/' + id);
    };

  const handleChartClick = (id: string) => {
    navigate('/chart/' + id);
  };

  const handleDatasetClick = (slug: string) => {
    navigate('/datasets/' + slug);
  };

  // Home tab content
  const homeComponent = () => (
    <>
      {loading ? (
        <div style={{ textAlign: 'center', marginTop: 50 }}>
          <Typography.Text>Loading workspace...</Typography.Text>
        </div>
      ) : (
        <div style={{ paddingLeft: 10, paddingRight: 10 }}>


          <CardGallery title={<span><FontAwesomeIcon icon={faDashboard} /> Dashboards</span>}>
            <Row gutter={16}>
              {dashboards.length === 0 && (
                <Col span={24} style={{ textAlign: 'center', marginTop: '50px' }}>
                  <Empty
                    description={
                      <>
                        No dashboards found<br />
                        Create your dashboards to start viewing them here.
                      </>
                    }
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                  />
                </Col>
              )}
              {dashboards.map(dashboard => (
                <Col key={dashboard.id} xs={24} sm={12} md={8} lg={4}>
                  <DashboardThumbnail
                    dashboard={dashboard}
                    onClick={() => {
                      if (dashboard.id !== undefined) {
                        handleDashboardClick(String(dashboard.id));
                      }
                    }}
                  />
                </Col>
              ))}
            </Row>
          </CardGallery>


          <CardGallery style={{ marginTop: 16 }} title={<span><FontAwesomeIcon icon={faChartSimple} /> Recent Charts</span>}>
               <Row gutter={16}>
              {charts.length === 0 && (
                <Col span={24} style={{ textAlign: 'center', marginTop: '50px' }}>
                  <Empty
                    description={
                      <>
                        No charts found<br />
                        Create your charts to start viewing them here.
                      </>
                    }
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                  />
                </Col>
              )}
              {charts.map(chart => (
                <Col key={chart.id} xs={24} sm={12} md={8} lg={4}>
                  <ChartCard
                    chart={chart}
                    onClick={() => {
                      if (chart.id !== undefined) {
                        handleChartClick(String(chart.id));
                      }
                    }}
                  />
                </Col>
              ))}
            </Row>
          </CardGallery>



        </div>
      )}
    </>
  );





  return (
    <>
      <AppSubMenu customBreadcrumb={breadcrumbs} />
      <>
        {contextHolder}
         {homeComponent()}
      </>
    </>
  );
};

export default Workspace;