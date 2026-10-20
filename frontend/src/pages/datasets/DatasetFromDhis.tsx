import React, { lazy, useEffect, useState } from 'react';
import { Form, Input, Upload, message, Select, Button, Spin, Space, Row, Col, Table, Popconfirm, Card, Empty, Alert, Modal, DatePicker, Tag, Dropdown } from 'antd';
import { DeleteOutlined, InfoCircleOutlined, LoadingOutlined, MoreOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { httpApi } from '../../api/http.api';
import { Category } from '../../types/category';
import { getCategories } from '../../api/category.api';
import { useTranslation } from 'react-i18next';
import { getBaseUrl } from '../../services/url.service';
import AppSubMenu from '../../components/AppSubMenu';
import crudService from '../../api/crud';
import { FolderCategory } from '../../types/core';
import { Dataset, Metadata } from '../../types/dhis';
import { Connection, ConnectionLog, DataTypeDefinition } from '../../types/dataset';
import { DataElement, DataElementMapping, MappingColumn, OrgMapping, PeriodType } from '../../types/data_source';
import { DataElementMappingModal } from '../../components/DataEmentMappingModal';
import moment from 'moment';

const Container = lazy(() => import("../../common/Container"));
const PageTitle = lazy(() => import("../../components/PageTitle"));
const CardTitle = lazy(() => import("../../components/CardTitle"));
const { TextArea } = Input;

const { Option } = Select;


const DatasetFromDhis: React.FC = () => {

    const [form] = Form.useForm();
    const [messageApi, contextHolder] = message.useMessage();
    const [categories, setCategories] = useState<Category[]>([]);
    const [data, setData] = useState<DataElementMapping[]>([]);
    // const [tags, setTags] = useState<Tag[]>([]);
    const [loading, setLoading] = useState(false);
    const [messageText, setMessageText] = useState('');
    const [messageDescription, setMessageDescription] = useState('');
    const [messageType, setMessageType] = useState<'success' | 'error'>('success');
    const [messageVisible, setMessageVisible] = useState(false);
    const [folderCategories, setFolderCategories] = useState<FolderCategory[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [newDatabaseName, setNewDatabaseName] = useState('');
    const [datasets, setDatasets] = useState<Dataset[]>([]);
    const [startDate, setStartDate] = useState<any>(null);
    const [periodType, setPeriodType] = useState<string>('');
    const [loggedIn, setLoggedIn] = useState<boolean>(false);
    const [orgUnitId, setOrgUnitId] = useState<string>('');
    const [dataelements, setDataelements] = useState<DataElement[]>([]);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [metadata, setMetadata] = useState<Metadata[]>([]);
    const [mappings, setMappings] = useState<OrgMapping[]>([]);
    const [periodTypes, setPeriodTypes] = useState<PeriodType[]>([]);
    const [mapColumns, setMapColumns] = useState<MappingColumn[]>([]);

    const { t } = useTranslation();

    const folderService = crudService<FolderCategory>('/api/v1/folder_categories');
    const dhisService = crudService<any>('/api/v1/dhis');

    const breadcrumbs = [
        { key: "/", title: <a href="/">Home</a> },
        { key: '/datasets', title: <a href="/datasets">Datasets</a> },
        { key: `/new-dataset`, title: 'New Dataset' },
    ]

    const [connections, setConnections] = useState<Connection[]>([]);
    const [selectedConnection, setSelectedConnection] =
      useState<Connection | null>(null);
    const [connectionLogs, setConnectionLogs] = useState<ConnectionLog[]>([]);
    const [logsLoading, setLogsLoading] = useState(false);

    const mappingService = crudService<OrgMapping>('/api/v1/organisation-mappings');
    const dataelementService = React.useMemo(() => crudService<DataElement>(`/api/v1/data-elements`), []);
    const periodService = React.useMemo(() => crudService<PeriodType>(`/api/v1/period_types`), []);
    const connectionService = React.useMemo(() => crudService<Connection>(`/api/v1/api_connections`), []);
    const connectionLogService = React.useMemo(() => crudService<ConnectionLog>(`/api/v1/connection_logs`), []);





    useEffect(() => {
      const querystring = 'paging=false';
      connectionService.getAll(querystring).then((data) => {
        setConnections(data.items);
      }).catch((error) => {
        console.error('Error fetching connections:', error);
        messageApi.error('Failed to load connections. Please try again.');
      });
    }, []);

    const viewConnectionLogs = async (connection: Connection) => {
      setSelectedConnection(connection);
      setLogsLoading(true);

      connectionLogService.getAll(`filter=connection_id:${connection.id}&paging=false`)
        .then((data) => {
          setConnectionLogs(data.items);
        })
        .catch((error) => {
          console.error('Error fetching connection logs:', error);
          messageApi.error('Failed to load connection logs. Please try again.');
        })
        .finally(() => {
          setLogsLoading(false);
        });

    
    };
    
      useEffect(() => {
        // Fetch mappings from the API
        const querystring = 'paging=false';
        mappingService.getAll(querystring).then((data) => {
          setMappings(data.items);
        });

          dataelementService.getAll(querystring)
            .then((response) =>{
                setDataelements(response.items);
            });

            periodService.getAll(querystring)
            .then((response) =>{
                setPeriodTypes(response.items);
            });
      }, []);


    const login = () => {
      const dhisUrl = form.getFieldValue('source');
      const username = form.getFieldValue('username');
      const password = form.getFieldValue('password');
      setLoading(true);

      dhisService.create({
        url: dhisUrl,
        username: username,
        password: password,
        type_of_process: 'login',
      }).then((response) => {
        const datasetsFromDhis: Dataset[] = response.datasets;
        setDatasets(datasetsFromDhis);
        // setData(response.columns || []);
        setOrgUnitId(response.org_unit || '');

        setMetadata(response.data_elements || []);

        // add indicators if available
        setMetadata((current) => [...current, ...(response.indicators || [])]);

        setLoggedIn(true);
        messageApi.success('Login successful');
      }).catch((error) => {
        console.error('Error logging in to DHIS2:', error);
        messageApi.error('Login failed. Please check your credentials and try again.');
      }).finally(() => {
        setLoading(false);
      
      });
    };

    useEffect(() => {
      const filter = `filter=folder_type:dataset`
      folderService.getAll(filter).then((data) => {
        // console.log('Folder categories:', data);
        setFolderCategories(data.items);
        form.setFieldsValue({
          folder_id: data.items[0].id
        });
      });
    }, []);

    
   


    

    useEffect(() => {
        // Fetch categories from the API
        getCategories()
            .then((response) => {
                setCategories(response);
            })
            .catch((error) => {
                console.error('Error fetching categories:', error);
            });
    }
    , []);

    const updateConnectionStatus = async (
      connection: Connection,
      enabled: boolean,
    ) => {
      const status = enabled ? 1 : 0;

      try {
        await httpApi.patch(
          `/api/v1/api_connections/${connection.id}`,
          { status },
        );

        setConnections((current) =>
          current.map((item) =>
            item.id === connection.id ? { ...item, status } : item,
          ),
        );

        messageApi.success(
          enabled ? t("Connection enabled") : t("Connection disabled"),
        );
      } catch {
        messageApi.error(t("Could not update connection status"));
      }
    };


    const handleSubmit = (values: any) => {

        setLoading(true);
        // if (fileList.length === 0) {
        //     message.error('Please upload a dataset file.');
        //     return;
        // }

        // read all the entries from the form as a json object
        const formValues = {
            
          
            start_date: startDate ? startDate.format('YYYY-MM-DD') : null,
            mappings: data,
            username: values.username,
            password: values.password,
            url: values.source,
            org_unit_id: orgUnitId,
            type_of_process: 'fetch_data_structure',
            ...values,
        };

        dhisService.create(formValues).then((response) => {
            console.log('Dataset created successfully via dhisService:', response.data);
            setLoading(false);
        }).catch((error) => {
            console.error('Error creating dataset via dhisService:', error);
            setLoading(false);
        });



 
    };

       const syncNow = (connection: Connection) => {

        setLoading(true);
        // if (fileList.length === 0) {
        //     message.error('Please upload a dataset file.');
        //     return;
        // }

        // read all the entries from the form as a json object
        const formValues = {
            connection_id: connection.id,
            type_of_process: 'sync_now',
        };

        dhisService.create(formValues).then((response) => {
            messageApi.success(`A sync process for ${connection.host} has been initiated`)
            setLoading(false);
        }).catch((error) => {
            messageApi.error('There was an error initiating the sync:', error);
            setLoading(false);
        });



 
    };

    return (
      <>
      {contextHolder}
      <AppSubMenu customBreadcrumb={breadcrumbs} />
            <>
            <PageTitle title={t("Import Data from DHIS2")} />

            
            <Form layout="vertical" onFinish={handleSubmit} form={form}>
            


        <Row gutter={24} style={{ marginBottom: '20px', marginTop: '20px' }}>
          <Col  md={10} >
            <Card title={<CardTitle title={t("Connection Information")} level={5} />} style={{ width: '100%' }} styles={{ body: {padding: 10}, header :{ padding: 10}}}>
              <div>
                <Form.Item
                    label={t("DHIS2 Instance URL")}
                    name="source"
                >
                    <Input placeholder={t("Enter the URL of the DHIS2 instance")}  disabled={loggedIn}/>
                </Form.Item>

                <Form.Item  
                    label={t("Username")}
                    name="username"
                >
                    <Input placeholder={t("Enter your DHIS2 username")}  disabled={loggedIn}/>
                </Form.Item>

                <Form.Item
                    label={t("Password")}
                    name="password">
                    <Input.Password placeholder={t("Enter your DHIS2 password")}  disabled={loggedIn}/>
                </Form.Item>


                <div style ={{ display: loggedIn ? 'block' : 'none'}}>

                  <Form.Item
                      label={t("Period Type")}
                      name="period_type"
                      rules={[{ required: true, message: t('Please select a period type!') }]}
                  >
                      <Select
                          
                          onChange={(value) => setPeriodType(value)}
                          style={{ width: '100%' }}
                          options={periodTypes.map((periodType)=> {
                            return {
                              label: periodType.name, value: periodType.id
                            }
                          })}
                      />
                  </Form.Item>

                  <Form.Item
                      label={t("Mapping")}
                      name="mapping_id"
                      rules={[{ required: true, message: t('Please select a mapping!') }]}
                  >
                      <Select
                       
                          onChange={(value) => {
                             const selectedMapping = mappings.find(
                              (mapping) => mapping.id === value
                            );

                           

                            setMapColumns(selectedMapping?.column_definitions ?? []);
                          }}
                          style={{ width: '100%' }}
                          options={mappings.map((map)=> {
                            return {
                              label: map.name, value: map.id
                            }
                          })}
                      />
                  </Form.Item>

                                <Form.Item
                                      label={t("Which column from the mapping do you want to map organisation to?")}
                                      name="mapping_org_column"
                                      rules={[{ required: true, message: t('Please select a column mapping!') }]}
                                  >
                                     <Select
                                          placeholder={t("Select column for mapping")}
                                          style={{ width: '100%' }}
                                          
                                          options={mapColumns.map((mapping) => ({
                                              label: mapping.name,
                                              value: mapping.name,
                                          }))}
                  
                                        
                                      />
                              
                                  </Form.Item>


                    <Form.Item
                        label={t("DataElements or Indicator")}
                        name="dx"
                        rules={[{ required: true, message: t('Please select a dimension!') }]}
                    >
                        <TextArea 
                      
                            onChange={()=>{}} 
                            style={{ width: '100%' }} 
                        />
                    </Form.Item>
        
                    <Form.Item
                        label={t("Organisation Units or Groups or Levels")}
                        name="ou"
                        rules={[{ required: true, message: t('Please select a dimension!') }]}
                    >
                        <TextArea 
                       
                            onChange={()=>{}} 
                            style={{ width: '100%' }} 
                        />
                    </Form.Item>
             
                    <Form.Item
                        label={t("Start Date")}
                        name="start_date"
                        rules={[{ required: true, message: t('Please select a start date!') }]}
                    >
                        <DatePicker 
                           
                            onChange={(date) => setStartDate(date)} 
                            style={{ width: '100%' }} 
                        />
                    </Form.Item>

                </div>

    
                <Form.Item>
                    <Button type='primary' style={{ display: loggedIn ? 'none' : 'block'}}
                      onClick={login}
                      loading={loading}
                      disabled={loading}>
                      {t('Login to DHIS2')}
                    </Button>
                </Form.Item>
            </div>
              

            </Card>
</Col>
<Col md={14}>
<Card
  title={t("DHIS2 Connections")}
  style={{ width: "100%" }}
  styles={{ body: { padding: 0 }, header: { padding: 10 } }}
>
  <Table<Connection>
    rowKey="id"
    dataSource={connections}
    pagination={{ pageSize: 8 }}
    locale={{ emptyText: t("No saved DHIS2 connections") }}
    columns={[
      { title: t("Host"), dataIndex: "host", key: "host" },
      { title: t("Username"), dataIndex: "username", key: "username" },
      {
        title: t("Status"),
        dataIndex: "status",
        key: "status",
        render: (value: number) =>
          value === 1 ? (
            <Tag color="success">{t("Active")}</Tag>
          ) : (
            <Tag color="error">{t("Inactive")}</Tag>
          ),
      },
      {
        title: t("Last Synced"),
        dataIndex: "last_synced_at",
        key: "last_synced_at",
        render: (value: string | null) =>
        value && moment(value).isValid()
          ? moment(value).format('DD MMM YYYY')
          : '—',
      },
      {
        title: '',
        key: "logs",
        render: (_: unknown, connection: Connection) => (
          <Dropdown
       
        menu={{
          items: [
            { key: "edit", label: t("Edit connection") },
            {
              key: "toggle-status",
              label: connection.status === 1
                ? t("Disable connection")
                : t("Enable connection"),
            },
            {
              key: 'logs', label: t('Logs')
            },
            {
              key: "sync-now",
              label: "Sync Now"
            }
          ],
          onClick: ({ key }) => {
            if (key === "edit") {
              setSelectedConnection(connection);
            } else if (key === "toggle-status") {
              updateConnectionStatus(connection, connection.status !== 1);
            }
            else if (key === "logs"){
              viewConnectionLogs(connection)
            }
            else if (key === "sync-now"){
              syncNow(connection);
            }
          },
        }}
      >
        <Button type='text' icon={<MoreOutlined />}/>
      </Dropdown>
        ),
      },
    ]}
  />

  <Modal
    title={`${t("Connection logs")}: ${selectedConnection?.host ?? ""}`}
    open={selectedConnection !== null}
    onCancel={() => setSelectedConnection(null)}
    footer={null}
    width={850}
  >
    <Table<ConnectionLog>
      rowKey="id"
      loading={logsLoading}
      dataSource={connectionLogs}
      pagination={{ pageSize: 8 }}
      columns={[
        {
            title: t("Type"),
            dataIndex: "message_type",
            key: "message_type",
            render: (value: string) =>
              value === "success" ? (
                <Tag color="success">{t("Success")}</Tag>
              ) : (
                <Tag color="error">{t("Failed")}</Tag>
              ),
          },
        { title: t("Message"), dataIndex: "message", key: "message" },
        {
          title: t("Failure"),
          dataIndex: "failed_reason",
          key: "failed_reason",
          render: (value: string | null) => value ?? "—",
        },
        { title: t("Created"), dataIndex: "created_at", key: "created_at" },
      ]}
    />
  </Modal>
</Card>
</Col>
</Row>

               
                <Form.Item>
                    {
                        messageVisible && messageText && (
                            <Alert
                            style={{ marginBottom: '20px' }}
                          message={messageText}
                          description={messageDescription}
                          type={messageType}
                        
                          closable
                        />
                        )
                    }

                    {loggedIn && (
                    <Button disabled={loading} type='primary' htmlType="submit">
                    <Space><span>{t('Load Data')}</span>  {loading && <Spin style={{ color: '#fff'}} indicator={<LoadingOutlined spin />} />}</Space>   
                    </Button>
                    )}
                </Form.Item>
            </Form>
        </>
         <Modal
        title="Add New Database"
        open={showModal}
        onCancel={() => setShowModal(false)}
        footer={[
          <Button key="cancel" onClick={() => setShowModal(false)}>
            Cancel
          </Button>,
          <Button key="add" type="primary" onClick={() => {
            // add the new database to the list of databases
            if (newDatabaseName.trim() === '') {
              messageApi.error('Please enter a valid database name.');
              return;
            }
            const uuid = crypto.randomUUID();
            folderService.create({ name: newDatabaseName, folder_type: 'dataset', uid: uuid })
              .then((newCategory) => {
                messageApi.success('Database added successfully.');
                setFolderCategories((prev) => [...prev, newCategory]);
                // form.setFieldsValue({ folder_id: newCategory.id });
                setNewDatabaseName('');
                setShowModal(false);
              })
              .catch((error) => {
                console.error('Error adding database:', error);
                messageApi.error('Failed to add database. Please try again.');
              });
          }}>
            Add
          </Button>,
        ]}
      >
        <Input
          placeholder="Database name"
          value={newDatabaseName}
          onChange={e => setNewDatabaseName(e.target.value)}
        />
      </Modal>

           <DataElementMappingModal
                open={isModalVisible}
                onAdd={(mapping) => {

                  // get the name of the metadata column corresponding to the source_column_name
                  const column = metadata?.find((meta) => meta.id === mapping.source_column_name);
                  if (column) {
                    mapping.source_column_label = column.name;
                  }
                  setData((current) => [...current, mapping]);
                  //setIsModalVisible(false);
                }}
                columnOptions={metadata?.map((column) => ({ label: column.name, value: column.id })) ?? []}
                dataelements={dataelements}
                onClose={() => setIsModalVisible(false)}
              />
      </>
  
    );
};

export default DatasetFromDhis;