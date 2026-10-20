import React, { lazy, useEffect, useState } from 'react';
import { Form, Input, Upload, message, UploadProps, Select, Button, Spin, Space, Row, Col, Table, Popconfirm, Card, Empty, Alert, Modal } from 'antd';
import { DeleteOutlined, LoadingOutlined, PlusCircleOutlined, UploadOutlined } from '@ant-design/icons';
import { httpApi } from '../../api/http.api';
import { Category } from '../../types/category';
import { getCategories } from '../../api/category.api';
// import { getTags } from '../../api/tag.api';
// import { Tag } from '../../types/tag';
import { DataType } from '../../types/data_type';
import { getDataTypes } from '../../api/data_type.api';
import { useTranslation } from 'react-i18next';
import { getBaseUrl } from '../../services/url.service';
import { readToken } from '../../services/localStorage.service';
import AppSubMenu from '../../components/AppSubMenu';
import crudService from '../../api/crud';
import { FolderCategory } from '../../types/core';

const Container = lazy(() => import("../../common/Container"));
const PageTitle = lazy(() => import("../../components/PageTitle"));
const CardTitle = lazy(() => import("../../components/CardTitle"));

const { Dragger } = Upload;
const { Option } = Select;

interface DataTypeDefinition {
    name: string;
    data_type: string;
    description: string;
}

const NewDataset: React.FC = () => {
    const allowedExtensions = [
      '.csv', '.xls', '.xlsx', '.json', '.parquet', '.sas7bdat', '.dta', '.sav', '.tsv'
    ];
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

    const { t } = useTranslation();

    const folderService = crudService<FolderCategory>('/api/v1/folder_categories');

    const breadcrumbs = [
        { key: "/", title: <a href="/">Home</a> },
        { key: '/datasets', title: <a href="/datasets">Datasets</a> },
        { key: `/new-dataset`, title: 'New Dataset' },
      ]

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
              onChange={(value) => handleDataTypeChange(value, record.name)}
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
    

    const props: UploadProps = {
        name: 'file',
        multiple: false,
        maxCount: 1,
        action: getBaseUrl() + '/hub_api/upload',
        withCredentials: true,
        headers: {
          authorization: `Bearer ${readToken()}`, // Or 'x-api-key': 'YOUR_API_KEY'
          // Add any other necessary headers, e.g., 'Content-Type': 'multipart/form-data'
        },
        beforeUpload: (file, fileList) => {
           const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
            if (!allowedExtensions.includes(ext)) {
              message.error('Only CSV, Excel, JSON, Parquet, SAS, SPSS or Stata files are allowed.');
              return Upload.LIST_IGNORE;
            }
            if (fileList.length > 1) {
                message.error('You can only upload one file.');
                return Upload.LIST_IGNORE; // Prevent the file from being added to the list
            }
            setUploadingFile(true);
            return true; // Allow the file to be uploaded
        },
        onChange(info) {
          const { status } = info.file;
          if (status !== 'uploading') {
            // console.log(info.file, info.fileList);
          }
          if (status === 'done') {
            // console.log('File uploaded successfully:', info);
            // set the filename on the server
            setFileName(info.file.response.file_path);
            setData(info.file.response.file_schema);
            setRows(info.file.response.rows);
            message.success(`${info.file.name} file uploaded successfully.`);
            setUploadingFile(false);
          } else if (status === 'error') {
            messageApi.error(`${info.file.name} file upload failed. Check the file format and try again.`);
            // get the error message from the server
            const errorMessage = info.file.response?.error || 'Unknown error';
            console.log('File upload error:', errorMessage);
            setUploadingFile(false);
          }
          
        },
        onDrop(e) {
          // console.log('Dropped files', e.dataTransfer.files);
        },
      };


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

    // useEffect(() => {
    //     // Fetch tags from the API
    //     getTags()
    //         .then((response) => {
    //             setTags(response);
    //         })
    //         .catch((error) => {
    //             console.error('Error fetching tags:', error);
    //         });
    // }
    // , []);

    // const handleUploadChange = ({ fileList: newFileList }: any) => {
    //     setFileList(newFileList);
    // };

    const handleSubmit = (values: any) => {
      setMessageDescription('');
      setMessageText('');

        setLoading(true);
        // if (fileList.length === 0) {
        //     message.error('Please upload a dataset file.');
        //     return;
        // }

        // read all the entries from the form as a json object
        const formValues = {
            name: values.datasetName,
            description: values.description,
            category_id: values.category_id,
            // tags: values.tags,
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
        httpApi.post('/hub_api', payload, {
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
            <PageTitle title={t("Create a new dataset")} />

            
            <Form layout="vertical" onFinish={handleSubmit} form={form}>
            <Dragger style={{ marginBottom: '0px'}} {...props}>
                        <p className="ant-upload-drag-icon">
                        <UploadOutlined />
                        </p>
                        <p className="ant-upload-text">{t("Click or drag file to this area to upload")}</p>
                        <p className="ant-upload-hint">
                        {t('Select or drag a file to upload. Only one file is allowed at a time.')}
                        </p>
                        <p>
                        {t('Supported file formats: CSV, Excel, JSON, Parquet, SAS, Stata, TSV or SPSS.')}
                        </p>
                    </Dragger>
            {/* <Form.Item
                    label=""
                    rules={[{ message: 'Please upload a dataset file!' }]}
                >
                    <Upload
                        beforeUpload={() => false} // Prevent automatic upload
                        fileList={fileList}
                        onChange={handleUploadChange}
                        multiple={false}
                    >
                        <BTN icon={<UploadOutlined />}>Click to Upload</BTN>
                    </Upload> 

                    
                </Form.Item> */}

<Row gutter={24} style={{ marginBottom: '20px', marginTop: '20px' }}>
<Col lg={12} md={12} sm={12} xs={24}>
<Card title={<CardTitle title={t("Dataset Information")} level={5} />} style={{ width: '100%' }}>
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

                {/* <Form.Item
                    label={t("Tags")}
                    name="tags"
                    rules={[{ required: true, message: t('Please add at least one tag!') }]}
                >
                    <Select
                        mode="tags"
                        style={{ width: '100%' }}
                        placeholder={t("Add tags")}
                        tokenSeparators={[',']}
                         size='large'
                        options={tags.map((tag) => ({
                            label: tag.name,
                            value: tag.name,
                        }))}
                        onChange={(value) => {
                            console.log('Selected tags:', value);
                        }
                        }
                    />
                </Form.Item> */}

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

                {/* <Form.Item
                    label={t("License")}
                    name="license"
                    rules={[{ required: true, message: t('Please select a license!') }]}
                >
                    <Select
                        placeholder={t("Select a license")}
                        style={{ width: '100%' }}
                         size='large'
                    >
                        <Select.Option value="MIT">MIT</Select.Option>
                        <Select.Option value="GPL">GPL</Select.Option>
                        <Select.Option value="Apache-2.0">Apache 2.0</Select.Option>
                        <Select.Option value="BSD">BSD</Select.Option>
                    </Select>
                </Form.Item> */}

          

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