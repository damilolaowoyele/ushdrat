import React, { lazy, useEffect } from 'react';
import { Row, Col, Empty, Pagination, Button } from 'antd';
import { Dashboard } from '../../types/visualize';
import crudService from '../../api/crud';
import { useNavigate } from 'react-router-dom';
import { readUser } from '../../services/localStorage.service';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChartLine } from '@fortawesome/free-solid-svg-icons';
import AppSubMenu from '../../components/AppSubMenu';
import DashboardThumbnail from '../../components/chart_components/DashboardThumbnail';

const SearchInput = lazy(() => import("../../components/SearchInput"));
const PageTitle = lazy(() => import("../../components/PageTitle"));

const Dashboards: React.FC = () => {
    const [dashboards, setDashboards] = React.useState<Dashboard[]>([]);
    const dashboardService = React.useMemo(() => crudService<Dashboard>('/api/v1/dashboards'), []);
    const navigate = useNavigate();
    const [total, setTotal] = React.useState<number>(0);
    const user = React.useMemo(() => readUser(), []);
    const [page, setPage] = React.useState<number>(1);
    const [pageSize, setPageSize] = React.useState<number>(20);
        const breadcrumbs = [
            { key: "/", title: <a href="/">Home</a> },
            { key: "/dashboards", title: "My Dashboards" },
        ];

    useEffect(() => {
        dashboardService.getAll()
            .then((response) => {
                setDashboards(response.items);
                setTotal(response.total);
                setPage(response.page || 1);
                setPageSize(response.pagesize || 20);
            })
            .catch((error) => {
                console.error("Error fetching charts:", error);
            });
    }
    , [dashboardService]);

    const deleteDashboard = (id: number) => {
        dashboardService.remove(id)
        .then(() => {
          setDashboards(dashboards.filter(d => d.id !== id));
        })
        .catch((error) => {
          console.error('Error deleting dashboard:', error);
        });
    };

       const handleDashboardClick = (id: string) => {
        // navigate(`/dataset/${datasetUid}`);
        navigate('/dashboard/' + id);
    };

    const headerControl = (
        <div>
            <Button onClick={() => navigate("/dashboard/new")} type="primary">New Dashboard</Button>
        </div>
    );

    return(
        <>

        <AppSubMenu customBreadcrumb={breadcrumbs} control={headerControl} />
       
    
            <PageTitle title={'My Dashboards'} subTitle= "" icon={<FontAwesomeIcon icon={faChartLine} />} />
            <Row>
                    <Col span={24} style={{ marginBottom: '20px' }}>
                        <SearchInput
                            placeholder="Search dashboard..."
                            onSearch={(query) => {
                                const searchQuery = `title:${query.trim()}`;
                                const filterQuery = `filter=created_by:${user?.id}&search=${searchQuery}`; 
                                dashboardService.getAll(`${filterQuery}`)
                                    .then((response) => {
                                        setDashboards(response.items);
                                        setTotal(response.total);
                                        setPage(response.page || 1);
                                        setPageSize(response.pagesize || 20);
                                    })
                                    .catch((error) => {
                                        console.error("Error searching charts:", error);
                                    });
                            }}
                        />
                    </Col>
            </Row>
                <Row gutter={[8, 8]} style={{ minHeight: '55vh' }}>
                            {/* check if charts is empty */}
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
                        <Col key={dashboard.id} xs={24} sm={12} md={4} lg={4}>
                            <DashboardThumbnail
                                dashboard={dashboard}
                                onClick={() => {
                                      if (dashboard.id !== undefined) {
                                        handleDashboardClick(String(dashboard.id));
                                    }
                                }}
                                onDelete={deleteDashboard}
                            />
                        </Col>
                    ))}
                </Row>
                    <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
                        <Pagination defaultCurrent={1} total={total} pageSize={pageSize} current={page} />
                    </div>
           
   
   
    </>
)};

export default Dashboards;