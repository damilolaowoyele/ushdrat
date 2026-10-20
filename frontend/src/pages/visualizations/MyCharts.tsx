import React, { lazy, useEffect } from 'react';
import { Row, Col, Empty, Pagination, Button, Space } from 'antd';
import { Chart } from '../../types/visualize';
import crudService from '../../api/crud';
import ChartCard from '../../components/chart_components/ChartCard';
import { useNavigate } from 'react-router-dom';
import { readUser } from '../../services/localStorage.service';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChartSimple } from '@fortawesome/free-solid-svg-icons';
import AppSubMenu from '../../components/AppSubMenu';
import Container from '../../common/Container';

const SearchInput = lazy(() => import("../../components/SearchInput"));
const PageTitle = lazy(() => import("../../components/PageTitle"));
const DatasetModal = lazy(() => import("../../components/DatasetModal"));

const MyCharts: React.FC = () => {
    const [charts, setCharts] = React.useState<Chart[]>([]);
    const chartService = React.useMemo(() => crudService<Chart>('/api/v1/charts'), []);
    const navigate = useNavigate();
    const [total, setTotal] = React.useState<number>(0);
    const user = React.useMemo(() => readUser(), []);
    const [page, setPage] = React.useState<number>(1);
    const [datasetModalVisible, setDatasetModalVisible] = React.useState<boolean>(false);

    const [pageSize, setPageSize] = React.useState<number>(20);
        const breadcrumbs = [
            { key: "/", title: <a href="/">Home</a> },
            { key: "/charts", title: "My Charts" },
        ];

    useEffect(() => {
        chartService.getAll()
            .then((response) => {
                setCharts(response.items);
                setTotal(response.total);
                setPage(response.page || 1);
                setPageSize(response.pagesize || 20);
            })
            .catch((error) => {
                console.error("Error fetching charts:", error);
            });
    }
    , [chartService]);

       const handleChartClick = (id: string) => {
        // navigate(`/dataset/${datasetUid}`);
        navigate('/chart/' + id);
    };

    const headerControl = (
    <Space>
      <Button onClick={() => setDatasetModalVisible(true)} type='primary'>New Chart</Button>    
    </Space>
  );


    
    return(
        <>

        <AppSubMenu customBreadcrumb={breadcrumbs} control={headerControl} />
        <Container>
        <div>
            <PageTitle title={'My Charts'} subTitle= "" icon={<FontAwesomeIcon icon={faChartSimple} />} />
            <Row>
                    <Col span={24} style={{ marginBottom: '20px' }}>
                        <SearchInput
                            placeholder="Search charts..."
                            onSearch={(query) => {
                                const searchQuery = `name:${query.trim()}`;
                                const filterQuery = `filter=user_id:${user?.id}&search=${searchQuery}`; 
                                chartService.getAll(`${filterQuery}`)
                                    .then((response) => {
                                        setCharts(response.items);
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
                <Row gutter={[24, 24]} style={{ minHeight: '55vh' }}>
                            {/* check if charts is empty */}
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
                        <Col key={chart.id} xs={24} sm={12} md={4} lg={4}>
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
                    <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
                        <Pagination defaultCurrent={1} total={total} pageSize={pageSize} current={page} />
                    </div>
           
    </div>
    </Container>
    <DatasetModal visible={datasetModalVisible} onClose={() => setDatasetModalVisible(false)} />
    </>
)};

export default MyCharts;