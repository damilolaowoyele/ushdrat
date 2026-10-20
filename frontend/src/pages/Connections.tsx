import React, { useEffect, useMemo, useState } from 'react';
import { Table, Button, Modal, Form, Input, Select, Space, Popconfirm, message, Switch, Row, Col } from 'antd';
import crudService from '../api/crud';
import AppSubMenu from '../components/AppSubMenu';
import { faDatabase, faLink, faPen, faTrash } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import PageTitle from '../components/PageTitle';
import { useNavigate } from 'react-router-dom';
import { Connection } from '../types/dataset';
import { AppLookup } from '../types/core';
import { CheckOutlined, CloseOutlined } from '@ant-design/icons';

const { Option } = Select;

const Connections: React.FC = () => {
    const [connections, setConnections] = useState<Connection[]>([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [editingConnection, setEditingConnection] = useState<Connection | null>(null);
    const [dbTypes, setDbTypes] = useState<AppLookup[]>([]);
    const [form] = Form.useForm();
    const databaseConnectionService = useMemo(() => crudService<Connection>('/api/v1/database_connections'), []);
    const lookupService = useMemo(() => crudService<AppLookup>('/api/v1/app_lookups'), []);
    const connectionService = useMemo(() => crudService<any>('/api/v1/connections'), []);
    const [connected, setConnected] = useState<boolean | null>(null);

    const navigate = useNavigate();

    const breadcrumbs = [
        { key: "/", title: <a href="/">Home</a> },
        { key: "/database-connections", title: "Data Sources" },
    ];

        useEffect(() => {
          // Fetch database types from app lookups
          const filter = `filter=category:db_type,active:true`;
          lookupService.getAll(filter)
            .then((data) => {
              setDbTypes(data.items);
            })
            .catch((error) => {
              console.error('Error fetching database types:', error);
            });
        }, []);

    useEffect(() => {
        databaseConnectionService.getAll()
            .then(data => {
                setConnections(data.items);
            })
            .catch(() => {
                message.error('Failed to fetch connections');
            });
    }, [databaseConnectionService]);

    const handleStatusChange = (id: number, record: Connection, status: boolean) => {
        let updatedStatus = status ? 1 : 0;
        record.status = updatedStatus;
        databaseConnectionService.update(id, record)
            .then(() => {
                setConnections(connections.map(conn => (conn.id === id ? { ...conn, status: updatedStatus } : conn)));
                message.success('Connection status updated');
            })
            .catch(() => {
                message.error('Failed to update connection status');
            });
    };

    const showAddModal = () => {
        setEditingConnection(null);
        form.resetFields();
        setModalVisible(true);
    };

    const showEditModal = (record: Connection) => {
        setEditingConnection(record);
        form.setFieldsValue(record);
        setModalVisible(true);
    };

    const handleDelete = (id: number) => {
        setConnections(connections.filter(conn => conn.id !== id));
        message.success('Connection deleted');
    };

    const testConnection = (values: any) => {
        // Implement test connection logic here
        connectionService.create(values)
            .then(response => {
                if (response.connected) {
                    setConnected(true);
                    message.success('Connection successful');
                } else {
                    setConnected(false);
                    message.error('Connection failed');
                }
            })
            .catch(() => {
                message.error('Connection failed');
            });
    };

    const handleModalOk = () => {
        form
            .validateFields()
            .then(values => {
                if (editingConnection) {
                    
                    // Here you would also call the API to update the connection
                    // add it to values
                    values.status = editingConnection.status;
                    values.id = editingConnection.id;
                    values.created_at = editingConnection.created_at;
                    values.created_by = editingConnection.created_by;
                    values.updated_by = editingConnection.updated_by;
                    values.extras = editingConnection.extras;

                     databaseConnectionService.update(editingConnection.id, values)
                    .then(() => {
                        setConnections(connections.map(conn => (conn.id === editingConnection.id ? { ...editingConnection, ...values } : conn)));
                    })
                    .catch(() => {
                        message.error('Failed to update connection');
                    });


                    message.success('Connection updated');
                } else {
                    
                    databaseConnectionService.create(values)
                    .then(() => {
                        setConnections([...connections, { ...values, key: Date.now().toString() }]);
                        message.success('Connection added');
                    })
                    .catch(() => {
                        message.error('Failed to add connection');
                    });
                    message.success('Connection added');
                }
                setModalVisible(false);
                form.resetFields();
            })
            .catch(() => {});
    };

    const columns = [
        { title: 'Name', dataIndex: 'name', key: 'name' },
        { title: 'Type', dataIndex: 'db_type', key: 'db_type', render: (type: number) => dbTypes.find(t => t.id === type)?.value || type },
        { title: 'Host', dataIndex: 'host', key: 'host' },
        { title: 'Port', dataIndex: 'port', key: 'port' },
        { title: 'Database', dataIndex: 'database', key: 'database' },
         {
        title: 'Status',
        dataIndex: 'status',
        key: 'status',
        render: (status: boolean, record: Connection) => (
            <Switch checked={status} checkedChildren="Active" unCheckedChildren="Inactive" onChange={checked => handleStatusChange(record.id, record, checked)} />
        ),
    },
        { title: 'Username', dataIndex: 'username', key: 'username' },
        {
             title: <div style={{ textAlign: 'center', width: '100%' }}>Actions</div>,
            key: 'actions',
           // fixed: 'center',
            render: (_: any, record: Connection) => (
              <Row justify="center">
                    <Col>
                        <Space>
                            <Button type="primary" onClick={() => showEditModal(record)} icon={<FontAwesomeIcon icon={faPen} />}>
                                Edit
                            </Button>
                            <Popconfirm title="Delete this connection?" onConfirm={() => handleDelete(record.id)} >
                                <Button type="primary" danger icon={<FontAwesomeIcon icon={faTrash} />}>
                                    Delete
                                </Button>
                            </Popconfirm>
                            {
                                record.status === 1 && (
                                    <Button type="default" onClick={() => navigate(`/dataset-from-db/${record.id}`)} icon={<FontAwesomeIcon icon={faDatabase} />}>
                                        Create Dataset
                                    </Button>
                                ) 
                            }
                        </Space>
                    </Col>
                </Row>
            ),
        },
    ];


  const headerControl = (
    <div>
      <Button onClick={showAddModal} type="primary"> Add Data Source</Button>
    </div>
  );

    return (
        <div>
             <AppSubMenu customBreadcrumb={breadcrumbs} control={headerControl} />
            {/* <Space style={{ marginBottom: 16 }}>
                <Button type="primary" onClick={showAddModal}>
                    Add Connection
                </Button>
            </Space> */}
            <PageTitle title={'My Data Sources'} subTitle= "" icon={<FontAwesomeIcon icon={faLink} />} />
            <Table columns={columns} dataSource={connections} bordered />
            <Modal
                title={editingConnection ? 'Edit Data Source' : 'Add Data Source'}
                open={modalVisible}
                onOk={handleModalOk}
                onCancel={() => setModalVisible(false)}
                destroyOnHidden
            >
                <Form form={form} layout="vertical">
                    <Form.Item name="name" label="Data Source Name" rules={[{ required: true, message: 'Please enter data source name' }]}>
                        <Input size='large' placeholder='Enter data source name' />
                    </Form.Item>
                    <Form.Item name="db_type" label="Database Type" rules={[{ required: true, message: 'Please select database type' }]}>
                        <Select placeholder="Select database type" size='large'>
                            {dbTypes.map(db => (
                                <Option key={db.id} value={db.id}>
                                    {db.value}
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>
                    <Form.Item name="host" label="Host" rules={[{ required: true, message: 'Please enter host' }]}>
                        <Input size='large' placeholder='Enter host' />
                    </Form.Item>
                    <Form.Item name="port" label="Port" rules={[{ required: true, message: 'Please enter port' }]}>
                        <Input size='large' placeholder='Enter port' />
                    </Form.Item>
                    <Form.Item name="database" label="Database Name" rules={[{ required: true, message: 'Please enter database name' }]}>
                        <Input size='large' placeholder='Enter database name' />
                    </Form.Item>
                    <Form.Item name="username" label="Username" rules={[{ required: true, message: 'Please enter username' }]}>
                        <Input size='large' placeholder='Enter username' />
                    </Form.Item>
                    <Form.Item name="password" label="Password" rules={[{  message: 'Please enter password' }]}>
                        <Input.Password size='large' placeholder='Enter password' />
                    </Form.Item>
                    <Button color={connected === true ? 'primary' : connected === false ? 'danger' : 'default'} variant='solid'  onClick={() => {
                        form.validateFields().then(values => {
                            testConnection(values);
                        }).catch(() => {});
                    }}>
                        Test Connection
                        {connected === true ? <CheckOutlined /> : connected === false ? <CloseOutlined /> : ''}
                    </Button>
                </Form>
            </Modal>
        </div>
    );
};

export default Connections;