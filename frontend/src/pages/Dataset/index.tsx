import { useParams } from 'react-router-dom';
import { DatasetDetails } from '../../types/dataset';
import React, { lazy, useState, useEffect } from 'react';
import { getDatasetDetails } from '../../api/dataset.api';
import { Button, Card, Col, Descriptions, Row, Tabs, Tag, Typography, Skeleton, Table, Input, Tooltip, MenuProps } from 'antd';
import moment from 'moment';
import { BarChartOutlined, DownOutlined, EditOutlined, SearchOutlined, ShareAltOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { readUser } from '../../services/localStorage.service';
import { useTranslation } from 'react-i18next';
import { Dropdown } from 'antd';
import { borderStyle } from '../../styles/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faDatabase } from '@fortawesome/free-solid-svg-icons';
import AppSubMenu from '../../components/AppSubMenu';
import ShareModal from '../../components/ShareModal';


const Container = lazy(() => import("../../common/Container"));
const PageTitle = lazy(() => import("../../components/PageTitle"));
const TableComponent = lazy(() => import("../../components/Table"));
const CardTitle = lazy(() => import("../../components/CardTitle"));


const DatasetDetailsPage: React.FC = () => {
    const [dataset, setDataset] = useState<DatasetDetails | null>(null);
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [canEdit, setCanEdit] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(true);
    const [searchText, setSearchText] = useState('');
    const { t } = useTranslation();
    const [user, setUser] = useState<any>(null);
    const [openShareModal, setOpenShareModal] = useState<boolean>(false);

    const filteredColumnsData = (dataset?.columns || []).filter(
      (item) =>
        item.name?.toLowerCase().includes(searchText.toLowerCase()) ||
        item.data_type?.toLowerCase().includes(searchText.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchText.toLowerCase())
    );

   

     const breadcrumbs = [
            { key: "/", title: <a href="/">Home</a> },
            { key: '/datasets', title: <a href="/datasets">Datasets</a> },
            { key: `/dataset/${id}`, title: dataset?.name || 'Dataset Details' },
            ]




    useEffect(() => {
        if (id) {
            getDatasetDetails(id)
                .then((data) => {
                    setDataset(data);
                    // check if the user can edit the dataset\
                    // check if the user is logged in
                    const user = readUser();
                    setUser(user);
            
                    if (user?.id === data.user_id ) {
                        setCanEdit(true);
                    }

                    setLoading(false);
    
    
                })
                .catch((error) => {
                    console.error('Error fetching dataset:', error);
                });
        }
    }, [id]);


       const columns = [
        {
          title: t('Name'),
          dataIndex: 'name',
          key: 'name',
          render: (text: string) => <span style={{ fontWeight: 'bold' }}>{text}</span>,
        },
        {
          title: t('Data Type'),
          dataIndex: 'data_type',
          key: 'data_type',
        },
        {
          title: t('Description'),
          dataIndex: 'description',
          key: 'description',
      
        },
    
      ];
    
      const dropdownMenuItems: MenuProps['items'] = [

        {
          key: 'visualize',
          label: (
            <span onClick={() => navigate('/visualize/' + id)}>
              <BarChartOutlined /> {t('Visualize')}
            </span> 
          ),
        },
        {
          key: 'share',
          disabled: user ? !user.id : true,
          label: (
            <span onClick={() => {
              setOpenShareModal(true);
              // console.log("share clicked");
            }}>
              <ShareAltOutlined /> {t('Share')}
            </span>
          ),
        },
       
      ];

    // useEffect(() => {

    return (
      <>
      <AppSubMenu customBreadcrumb={breadcrumbs} />
        <Container>
            <style>
        {`
            .ant-card-head {
              border-bottom: 1px solid #cccccc;
            }
              .ant-descriptions-item-label { 
                font-weight: bold;
              }
              
                .ant-card-body {
                padding: 0;
        }
               
        `}
      </style>
            <PageTitle title={dataset?.name || ''} subTitle= "" icon={<FontAwesomeIcon icon={faDatabase} />} />

            { loading ? (
                <Skeleton active />
            ) : (
    
    <Row gutter={16} style={{ marginTop: '20px', marginBottom: '20px' }}>
        <Col span={18}>
        <Card
            title={<CardTitle title={t("Description")} level={5} />}
            style={{ marginBottom: '20px', borderRadius: '5px', display: 'none' }}
            // add extra buttton to edit dataset if the user can edit
            extra={

            <Dropdown
                menu={{ items: dropdownMenuItems }}
                placement="bottomRight"
                trigger={['click']}
              >
                <Button
                  size="small"
                  type="primary"
                >
                  {t('Actions')} <DownOutlined />
                </Button>
              </Dropdown>
            }
        >
            <div style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', padding: '10px 10px' }}>
                {dataset?.description ? dataset.description : 'No description available.'}
            </div>
          
            </Card>

        <Tabs
            defaultActiveKey="data_viewer"
            style={{ ...borderStyle, borderRadius: '5px', padding: '0 20px 20px 20px', marginBottom: '20px' }}
            tabBarExtraContent={
                          <Dropdown
                menu={{ items: dropdownMenuItems }}
                placement="bottomRight"
                trigger={['click']}
              >
                <Button
                  size="small"
                  type="primary"
                >
                  {t('Actions')} <DownOutlined />
                </Button>
              </Dropdown>
            }
        >
            <Tabs.TabPane tab={<CardTitle title={t('Data Viewer')} level={5} />} key="data_viewer">
            {dataset?.preview && dataset?.preview.length > 0 && (
                    <TableComponent data={dataset?.preview || []}/>
            )}
                </Tabs.TabPane>

                <Tabs.TabPane tab={<CardTitle title={t('Data Dictionary')} level={5} />} key="metadata">
                {dataset?.columns && dataset?.columns.length > 0 && (
                    // <TableComponent data={dataset?.columns || []} exclude_cols={['created_at', 'updated_at', 'id', 'dataset_file_id']}/>
                    <>
                      <Input
                        placeholder={t("Search columns...")}
                        value={searchText}
                        onChange={e => setSearchText(e.target.value)}
                        style={{ marginBottom: 16, width: '100%' }}
                        size='large'
                        suffix={
                          <Tooltip title={t("search schema by name")}>
                            <SearchOutlined style={{ color: 'rgba(0,0,0,.45)' }} />
                          </Tooltip>
                        }
                      />
                    <Table
                        dataSource={filteredColumnsData}
                        columns={columns}
                        rowKey="name"
                        bordered
                        size="middle"
                    />
                      </>
                )}
                </Tabs.TabPane>
           
        </Tabs>



        </Col>
        <Col span={6}>

        <Card
                title={<CardTitle title="Overview" level={5} />}
                style={{ ...borderStyle, marginBottom: '20px', marginTop: '0', borderRadius: '5px' }}
                extra={canEdit && <Button size='small'  type="primary" onClick={() => navigate('/edit-dataset/' + id)}>{t('Edit')} <EditOutlined /></Button>}
                >
            <Descriptions
                bordered
                size='middle'
                column={1}
                style={{ marginBottom: '20px' }}
                // extra={<Button type="primary">Edit</Button>}
            >
                <Descriptions.Item label={t("Name")}>{dataset?.name}</Descriptions.Item>
                 <Descriptions.Item label={t("Slug")}>{dataset?.slug}</Descriptions.Item>
                <Descriptions.Item label={t("Created")}>{dataset?.created_at ? moment(dataset.created_at).fromNow() : 'N/A'}</Descriptions.Item>
                <Descriptions.Item label={t("Updated")}>{dataset?.updated_at ? moment(dataset.updated_at).fromNow() : 'N/A'}</Descriptions.Item>
                <Descriptions.Item label={t("Tags")}>{dataset?.tags && (
                    <div>
                        {dataset.tags.map((tag, index) => (
                            <Tag key={index}>
                                {tag}
                            </Tag>
                        ))}
                    </div>
                )}</Descriptions.Item>
                {/* <Descriptions.Item label="Description :">{dataset?.description}</Descriptions.Item> */}
             
            </Descriptions>
            
        </Card>

            {/* <Card
            title={<CardTitle title={t("Description")} level={5} />}
            style={{ marginBottom: '20px', borderRadius: '5px' }}
            // add extra buttton to edit dataset if the user can edit
        >
            <div style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', padding: '10px 10px' }}>
                {dataset?.description ? dataset.description : 'No description available.'}
            </div>
          
            </Card> */}

  

      
        </Col>
        </Row>
            )}

        
            
        </Container>
        {canEdit && dataset && (
        <ShareModal 
          visible={openShareModal} 
          item_id={dataset?.id || 0}
          item_name={dataset?.name || ''}
          item_type='dataset'
          onCancel={() => setOpenShareModal(false)} 
           />
        )}
        </>
    );
};

export default DatasetDetailsPage;