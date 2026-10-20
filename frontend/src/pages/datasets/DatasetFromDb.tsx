import React, { lazy, useEffect, useMemo, useState } from 'react';
import { Form, Input, message, Select, Button, Spin, Space, Row, Col, Table, Popconfirm, Card, Empty, Alert, Modal } from 'antd';
import { DeleteOutlined, LoadingOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { httpApi } from '../../api/http.api';
import { Category } from '../../types/category';
import { getCategories } from '../../api/category.api';
import { DataType } from '../../types/data_type';
import { getDataTypes } from '../../api/data_type.api';
import { useTranslation } from 'react-i18next';
import AppSubMenu from '../../components/AppSubMenu';
import crudService from '../../api/crud';
import { FolderCategory } from '../../types/core';
import { useParams } from 'react-router-dom';
import { DataTypeDefinition } from '../../types/dataset';

const Container = lazy(() => import("../../common/Container"));
const PageTitle = lazy(() => import("../../components/PageTitle"));
const CardTitle = lazy(() => import("../../components/CardTitle"));


const { Option } = Select;


const NewDataset: React.FC = () => {

    const [form] = Form.useForm();
    const [messageApi, contextHolder] = message.useMessage();
    const [categories, setCategories] = useState<Category[]>([]);
    const [fileName, setFileName] = useState('');
    const [data, setData] = useState<DataTypeDefinition[]>([]);
    // const [tags, setTags] = useState<Tag[]>([]);
    const [loading, setLoading] = useState(false);
    const [rows, setRows] = useState<number>(0);
    const [messageText, setMessageText] = useState('');
    const [messageDescription, setMessageDescription] = useState('');
    const [messageType, setMessageType] = useState<'success' | 'error'>('success');
    const [messageVisible, setMessageVisible] = useState(false);
    const [dataTypes, setDataTypes] = useState<DataType[]>([]);
    const [folderCategories, setFolderCategories] = useState<FolderCategory[]>([]);
    const [uploadingFile, setUploadingFile] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [newDatabaseName, setNewDatabaseName] = useState('');
    const [tables, setTables] = useState<string[]>([]);
    const [tableName, setTableName] = useState('');


    const { t } = useTranslation();
    const { id } = useParams<{ id: string }>();

    const folderService = crudService<FolderCategory>('/api/v1/folder_categories');
    const connectionService = useMemo(() => crudService<any>('/api/v1/connections'), []);
    


    const breadcrumbs = [
        { key: "/", title: <a href="/">Home</a> },
        { key: '/datasets', title: <a href="/datasets">Datasets</a> },
        { key: `/new-dataset`, title: 'New Dataset' },
      ]



    
    useEffect(() => {
      
      if (id) {
        const querystring = tableName ? `table_name=${tableName}` : '';
        connectionService.getById(id, querystring)
          .then((response) => {
            // set the connection details in the form ]
            if (querystring)
            {
              setData(response.columns || []);
            }
            else
            {
              const data = response.tables;
              setTables(data || []);
            }
           
          });
      }
    }, [id, tableName, connectionService]);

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

    const handleDataTypeChange = (value: string, recordKey: string) => {
        setData((prevData) =>
          prevData.map((item) =>
            item.name === recordKey ? { ...item, data_type: value } : item
          )
        );
      };
    
      const handleDescriptionChange = (e: React.ChangeEvent<HTMLInputElement>, recordKey: string) => {
        const { value } = e.target;
        setData((prevData) =>
          prevData.map((item) =>
            item.name === recordKey ? { ...item, description: value } : item
          )
        );
      };

      const handleDelete = (recordName: string) => {
        setData((prevData) => prevData.filter((item) => item.name !== recordName));
      };
    
    const columns = [
        {
          title:t ('Name'),
          dataIndex: 'name',
          key: 'name',
        },
        {
          title: t('Data Type'),
          dataIndex: 'dataType',
          key: 'dataType',
          render: (text: string, record: any) => (
            <Select
              defaultValue={text}
              value={record.data_type}
              style={{ width: '100%' }}
              onChange={(value) => handleDataTypeChange(value, record.key)}
            >
              {dataTypes.map((type) => (
                <Option key={type.name} value={type.name}>
                  {type.name}
                </Option>
              ))}
            </Select>
          ),
        },
        {
          title: t('Description'),
          dataIndex: 'description',
          key: 'description',
          render: (text: string, record: any) => (
            <Input
              defaultValue={text}
              onChange={(e) => handleDescriptionChange(e, record.name)}
            />
          ),
        },
        {
            title: t('Action'),
            key: 'action',
            render: (_: any, record: any) => (
              <Popconfirm
                title={t("Are you sure you want to delete this row?")}
                onConfirm={() => handleDelete(record.name)}
                okText={t("Yes")}
                cancelText={t("No")}
              >
                <Button type='primary' danger shape="circle"> <DeleteOutlined /> </Button>
              </Popconfirm>
            ),
          },
      ];
    



      useEffect(() => {
        // Fetch data types from the API
        getDataTypes()
            .then((response) => {
                setDataTypes(response);
            })
            .catch((error) => {
                console.error('Error fetching data types:', error);
            });
    }
    , []);
    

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


    const handleSubmit = (values: any) => {
      setMessageDescription('');
      setMessageText('');

        setLoading(true);

        // read all the entries from the form as a json object
        const formValues = {
            name: values.datasetName,
            description: values.description,
            category_id: values.category_id,
            // tags: values.tags,
            connection_id: id ? parseInt(id) : null,
            table_name: values.table_name,
            is_public:  values.visibility,
            // license: values.license,
            source: values.source,
            columns: data,
            file_name: fileName,
            rows: rows,
            version_code: values.version_code,
            folder_id: values.folder_id
        };

        const payload = new FormData();
        // payload.append('file', fileList[0].originFileObj);
        payload.append('json', JSON.stringify(formValues));
        // Send the form data to the server
        httpApi.post('/hub_api/post_db', payload, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        })
            .then((response) => {
                console.log('Dataset created successfully:', response.data);
                message.success('Dataset created successfully!');
                setMessageText('Dataset created successfully!');
                setMessageDescription('Your dataset has been created and uploaded successfully. You can now view it in your datasets. Do you want to add another dataset?');
                setMessageType('success');
                setMessageVisible(true);
                setLoading(false);
                // Reset the form and file list
                form.resetFields();
                setData([]);
                setFileName('');
                // clear the form fields

                // Optionally, you can redirect or perform other actions here
            })
            .catch((error) => {
                console.error('Error creating dataset:', error);
                message.error('Failed to create dataset.');
                setMessageText('Failed to create dataset.');
                setMessageDescription('There was an error creating your dataset. Please try again.');
                setMessageType('error');
                setMessageVisible(true);
                setLoading(false);
            });
    };

    return (
      <>
      {contextHolder}
      <AppSubMenu customBreadcrumb={breadcrumbs} />
            <Container>
            <PageTitle title={t("Dataset from external source")} />

            
            <Form layout="vertical" onFinish={handleSubmit} form={form}>
      
       

<Row gutter={24} style={{ marginBottom: '20px', marginTop: '20px' }}>
<Col lg={12} md={12} sm={12} xs={24}>
<Card title={<CardTitle title={t("Dataset Information")} level={5} />} style={{ width: '100%' }}>
          <Form.Item label="Datasource table" name="table_name" required tooltip={t("Select the database table you want to use as the data source for this dataset.")}>
            <Select
              placeholder={t("Select a table")}
              style={{ width: '100%' }}
              size='large'
              showSearch
                filterOption={(input, option) =>
                  (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                }
              onChange={(value) => setTableName(value)}
              options={tables.map((table) => ({
                label: table,
                value: table,
              }))}
            />
          </Form.Item>
          <Form.Item
              label={t("Dataset Name")}
              name="datasetName"
              rules={[{ required: true, message: t('Please enter the dataset name!') }]}
                >
                    <Input placeholder={t("Enter dataset name")} size='large' />
                </Form.Item>

                <Form.Item
                    label={t("Description")}
                    name="description"
                    rules={[{ required: true, message: t('Please enter a description!') }]}
                >
                    <Input.TextArea rows={4} placeholder={t("Enter dataset description")}  size='large' />
                </Form.Item>

                <Form.Item
                    label={t("Version")}
                    name="version_code"
                    rules={[{ required: true, message: t('Please enter version information')}]}
                    initialValue={'v1.0.0'}
                >
                    <Input placeholder={t("Enter version information")} size='large' maxLength={10} />
                </Form.Item>


                <Form.Item
                    label={t("Database")}
                    name="folder_id"
                    initialValue={folderCategories.length > 0 ? folderCategories[0].id : undefined}
                    rules={[{ required: true, message: t('Please select a database!') }]}
                >
                   <Select
                                          placeholder={t("Select a folder")}
                                          style={{ width: '100%' }}
                                           size='large'
                                          options={folderCategories.map((category) => ({
                                              label: category.name,
                                              value: category.id,
                                          }))}
                                          suffixIcon={<PlusCircleOutlined onClick={() => setShowModal(true)} />}
                                      />
                  {/* <Row gutter={8}>
                    <Col span={20}>


                    <Select
                        placeholder={t("Select a folder")}
                        style={{ width: '100%' }}
                         size='large'
                        options={folderCategories.map((category) => ({
                            label: category.name,
                            value: category.id,
                        }))}
                    />
                    </Col>
                    <Col span={4}>
                    <Button type='primary' onClick={() => setShowModal(true)} style={{ width: '100%'}} size='large' icon={<PlusCircleOutlined />}>
                      
                      {t('Add New')}
                      </Button>
                    </Col>
                  </Row> */}
                </Form.Item>

                <Form.Item
                    label={t("Category")}
                    name="category_id"
                    rules={[{ required: true, message: t('Please select a category!') }]}
                >
                    <Select
                        placeholder={t("Select a category")}
                        style={{ width: '100%' }}
                        size='large'
                        options={categories.map((category) => ({
                            label: category.name,
                            value: category.id,
                        }))}
                    />
                </Form.Item>


                <Form.Item
                    label={t("Visibility")}
                    name="visibility"
                    initialValue={"false"}
                    rules={[{ required: true, message: t('Please select the visibility!') }]}
                >
                    <Select
                        placeholder={t("Select visibility")}
                        style={{ width: '100%', }}
                        size='large'
                      
                    >
                        <Select.Option value="true">{t('Public')}</Select.Option>
                        <Select.Option value="false">{t('Private')}</Select.Option>
                    </Select>
                </Form.Item>
          

                <Form.Item
                    label={t("Source")}
                    name="source"
                >
                    <Input placeholder={t("Enter the source of the dataset (optional)")}   size='large'/>
                </Form.Item>
</Card>
</Col>
<Col lg={12} md={12} sm={12} xs={24}>

<Card title={<CardTitle title={t("Schema Information")} level={5} />} style={{ width: '100%' }}>
<Table
        style={{ width: '100%' }}
      columns={columns}
      dataSource={data}
      bordered
      size="middle"
      locale={{
        emptyText: (
            <div>
              <Empty description={t("No schema information available. Please upload a file to populate the table.")} />
            </div>
          ),
      }}
    />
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
                          action={
                            messageType === 'success' && ( // Render action buttons only if messageType is "success"
                                <Space direction="vertical">
                                  <Button size="small" type="primary" onClick={() => {
                                    setMessageVisible(false);
                                    setMessageDescription('');
                                    setMessageText('');

                                  }}>
                                    {t('Add Another Dataset')}
                                  </Button>
                                  <Button size="small" color="cyan" onClick={() => window.location.href = '/datasets'}>
                                    {t("Go to My Datasets")}
                                  </Button>
                                </Space>
                              )
                          }
                          closable
                        />
                        )
                    }

                    <Button disabled={loading || uploadingFile} type='primary' htmlType="submit">
                    <Space><span>{t('Submit Dataset')}</span>  {loading && <Spin style={{ color: '#fff'}} indicator={<LoadingOutlined spin />} />}</Space>   
                    </Button>
                </Form.Item>
            </Form>
        </Container>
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
      </>
  
    );
};

export default NewDataset;