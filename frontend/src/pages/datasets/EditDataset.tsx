import React, { lazy, useEffect, useState } from 'react';
import { Form, Input, message, Select, Button, Spin, Space, Row, Col, Table, Popconfirm, Card, Empty, Alert, Tooltip } from 'antd';
import { DeleteOutlined, EditOutlined, FileAddOutlined, LoadingOutlined, SaveOutlined, SearchOutlined } from '@ant-design/icons';
import { Category } from '../../types/category';
import { getCategories } from '../../api/category.api';
// import { getTags } from '../../api/tag.api';
// import { Tag } from '../../types/tag';
import { useParams } from 'react-router-dom';
import { Column, DatasetDetails, DatasetEdit } from '../../types/dataset';
import { getDatasetDetails, updateDataset } from '../../api/dataset.api';
import { getVersionColumns, updateDatasetColumn, deleteDatasetColumn } from '../../api/dataset_column.api';
import { getDataTypes } from '../../api/data_type.api';
import { readUser } from '../../services/localStorage.service';
import { DataType } from '../../types/data_type';
import { useTranslation } from 'react-i18next';
import AppSubMenu from '../../components/AppSubMenu';

const Container = lazy(() => import("../../common/Container"));
const PageTitle = lazy(() => import("../../components/PageTitle"));
const CardTitle = lazy(() => import("../../components/CardTitle"));
const DatasetUploadModal = lazy(() => import("../../components/DatasetUpload"));

const { Option } = Select;


const EditDataset: React.FC = () => {
    const [form] = Form.useForm();
    const { id } = useParams<{ id: string }>();

    const [data, setData] = useState<Column[]>([]);
    // const [fileList, setFileList] = useState<any[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    // const [tags, setTags] = useState<Tag[]>([]);
    const [loading, setLoading] = useState(false);
    // const [rows, setRows] = useState<number>(0);

    const [messageText, setMessageText] = useState('');
    const [messageDescription, setMessageDescription] = useState('');
    const [messageType, setMessageType] = useState<'success' | 'error'>('success');
    const [messageVisible, setMessageVisible] = useState(false);
    const [showUpload, setShowUpload] = useState(false);
    const [dataset, setDataset] = useState<DatasetDetails | null>(null);
    const [currentVersionId, setCurrentVersionId] = useState<number>(0);
    const [formDisabled, setFormDisabled] = useState(true);
    const [dataTypes, setDataTypes] = useState<DataType[]>([]);
    const { t } = useTranslation();

    const [searchText, setSearchText] = useState('');

    const breadcrumbs = [
            { key: "/", title: <a href="/">Home</a> },
            { key: '/datasets', title: <a href="/datasets">Datasets</a> },
            { key: `/dataset/${id}`, title: dataset?.name || 'Dataset Details' },
            { key: `/dataset/${id}/edit`, title: t('Edit') },
        ]

    const filteredData = data.filter(
      (item) =>
        item.name?.toLowerCase().includes(searchText.toLowerCase())
    );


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
        if (id) {
            getDatasetDetails(id)
                .then((data) => {
                       setDataset(data);
                       setData(data.columns);
                       setCurrentVersionId(data.version_id);
                        form.setFieldsValue({
                          datasetName: data.name,
                          description: data.description,
                          //category: data.category_id,
                          // version_code: data.version_code,
                          // category: data.category_id,
                          tags: data.tags,
                          visibility: data.is_public ? 'true' : 'false',
                          // license: data.license,
                          source: data.source,
                      });

                    const user = readUser();
                    // if the user is not the owner of the dataset, disable the form
                    if (user?.id === data.user_id) {
                        setFormDisabled(false);
                    }


                })
                .catch((error) => {
                    console.error('Error fetching dataset:', error);
                });
        }
    }, [id, form]);


    const handleDataTypeChange = (value: string, recordKey: number) => {

        setData((prevData) =>
          prevData.map((item) =>
            item.id === recordKey ? { ...item, data_type: value } : item
          )
        );
      };
    
      const handleDescriptionChange = (e: React.ChangeEvent<HTMLInputElement>, recordKey: number) => {
        const { value } = e.target;
        setData((prevData) =>
          prevData.map((item) =>
            item.id === recordKey ? { ...item, description: value } : item
          )
        );
      };

      const handleDelete = (recordId: number) => {
        
        deleteDatasetColumn(recordId)
          .then(() => {
            message.success('Column deleted successfully');
             setData((prevData) => prevData.filter((item) => item.id !== recordId));
          })
          .catch((error) => {
            console.error('Error deleting column:', error);
            message.error('Failed to delete column');
          });

       
      };

      const handleColumnUpdate = (record: Column) => {
        const updatedColumn: Column = {
          id: record.id,
          name: record.name,
          data_type: record.data_type,
          description: record.description || '',
          created_at: record.created_at,
          updated_at: new Date().toISOString(),
          dataset_file_id: record.dataset_file_id,
        };
        updateDatasetColumn(record.id, updatedColumn)
          .then(() => {
            message.success('Column updated successfully');
            setData((prevData) =>
              prevData.map((item) =>
                item.id === record.id ? { ...item, ...updatedColumn } : item
              )
            );
          })
          .catch((error) => {
            console.error('Error updating column:', error);
            message.error('Failed to update column');
          });
      };
    
    const columns = [
        {
          title: <span style={{ fontWeight: 'bold' }}>{t('Name')}</span>,
          dataIndex: 'name',
          key: 'name',
        },
        {
          title: <span style={{ fontWeight: 'bold' }}>{t('Data Type')}</span>,
          dataIndex: 'dataType',
          key: 'dataType',
          render: (text: string, record: any) => (
            <Select
              value={record.data_type}
              
              style={{ width: '100%' }}
              onChange={(value) => handleDataTypeChange(value, record.id)}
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
          title: <span style={{ fontWeight: 'bold' }}>{t('Description')}</span>,
          dataIndex: 'description',
          key: 'description',
          render: (text: string, record: any) => (
            <Input
              defaultValue={text}
              onChange={(e) => handleDescriptionChange(e, record.id)}
            />
          ),
        },
        {
            title: <span style={{ fontWeight: 'bold' }}>Action</span>,
            key: 'action',
            render: (_: any, record: any) => (
              <Space size="middle">
                <Button
                  type='primary'
                  shape="circle"
                  onClick={() => {handleColumnUpdate(record);}}
                >
                  <SaveOutlined />
                </Button>
              <Popconfirm
                title={t("Are you sure you want to delete this row?")}
                onConfirm={() => handleDelete(record.id)}
                okText={t("Yes")}
                cancelText={t("No")}
              >
                <Button type='primary' danger shape="circle"> <DeleteOutlined /> </Button>
              </Popconfirm>
              </Space>
            ),
          },
      ];

      const closeModal = () => {
        setShowUpload(false);
      }
    
      const handleVersionChange = (value: number) => {
        setCurrentVersionId(value);
        getVersionColumns(value)
            .then((columns) => {
                setData(columns);
                // setRows(columns.length);
            })
            .catch((error) => {
                console.error('Error fetching version columns:', error);
            });
    };
    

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
        setLoading(true);
        // if (fileList.length === 0) {
        //     message.error('Please upload a dataset file.');
        //     return;
        // }

        const datasetEdit: DatasetEdit = {
            id: dataset?.id || 0,
            name: values.datasetName,
            description: values.description,
            is_public: values.visibility === "true" ? true : false,
            created_at: dataset?.created_at || '',
            slug: dataset?.slug || '',
            category_id: values.category,
            // license: values.license,
            source: values.source,
            user_id: dataset?.user_id || 0,
            uid: dataset?.uid || '',
            deleted: dataset?.deleted || false,

        };

        updateDataset(dataset?.id || 0, datasetEdit)
            .then((response) => {
                console.log('Dataset updated successfully:', response);
                message.success('Dataset updated successfully!');
                setMessageText('Dataset updated successfully!');
                setMessageDescription('Your dataset has been updated successfully. You can now view it in your datasets. Do you want to add another dataset?');
                setMessageType('success');
                setMessageVisible(true);
                setLoading(false);
            })
            .catch((error) => {
                console.error('Error updating dataset:', error);
                message.error('Failed to update dataset.');
                setMessageText('Failed to update dataset.');
                setMessageDescription('There was an error updating your dataset. Please try again.');
                setMessageType('error');
                setMessageVisible(true);
                setLoading(false);
            });

    };

    return (
      <>
        <AppSubMenu customBreadcrumb={breadcrumbs} />
        <Container>
            <PageTitle title="Edit dataset" icon={<EditOutlined />} />

            { !formDisabled && (
            <Form layout="vertical" onFinish={handleSubmit}  form={form}>


<Row gutter={24} style={{ marginBottom: '20px' }}>
<Col lg={12} md={12} sm={12} xs={24}>
<Card title={<CardTitle title={t("Dataset Information")} level={5} />} style={{ width: '100%' }}>
<Form.Item
                    label={t("Dataset Name")}
                    name="datasetName"
                    rules={[{ required: true, message: t('Please enter the dataset name!') }]}
                >
                    <Input placeholder={t("Enter dataset name")} size='large'  />
                </Form.Item>

                <Form.Item
                    label={t("Description")}
                    name="description"
                    rules={[{ required: true, message: t('Please enter a description!') }]}
                >
                    <Input.TextArea rows={4} placeholder={t("Enter dataset description")}  size='large' />
                </Form.Item>

                


                <Form.Item
                    label={t("Category")}
                    name="category"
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
                        placeholder="Add tags"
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
                    <Input placeholder={t("Enter the source of the dataset (optional)" )}  size='large'/>
                </Form.Item>
</Card>
</Col>
<Col lg={12} md={12} sm={12} xs={24}>
<Card title={<CardTitle title={t("Schema Information")} level={5} />} style={{ width: '100%' }}     extra={<Button size='small'  type="primary" onClick={() => setShowUpload(true)}>{t('Add a new version')} <FileAddOutlined /></Button>}>
<div style={{ marginBottom: '20px' }}>

<Form.Item
                    label={t("Version")}
                >
                             <Select
                        placeholder={t("Select a version")}
                        style={{ width: '100%', marginBottom: '0' }}
                         size='large'
                        onChange={handleVersionChange}
                        // defaultValue={currentVersionId}
                        value={currentVersionId}
                        options={dataset?.versions.map((version) => ({
                            label: version.version_code,
                            value: version.id,
                        }))}
                    />
                </Form.Item>



<Input
  placeholder={t("Search schema by name...")}
  value={searchText}
  size='large'
  onChange={e => setSearchText(e.target.value)}
  style={{ marginBottom: 16 }}
  suffix={
        <Tooltip title={t("search schema by name")}>
          <SearchOutlined style={{ color: 'rgba(0,0,0,.45)' }} />
        </Tooltip>
      }
/>

<Table
        style={{ width: '100%' }}
      columns={columns}
      dataSource={filteredData}
      bordered
     // pagination={false}
      size="middle"
      locale={{
        emptyText: (
            <div>
              <Empty description={t("No schema information available. Please upload a file to populate the table.")} />
            </div>
          ),
      }}
    />
    </div>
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
                                    {t('Go to My Datasets')}
                                  </Button>
                                </Space>
                              )
                          }
                          closable
                        />
                        )
                    }

                    <Button  type='primary' disabled={loading}  htmlType="submit" >
                    <Space><span>{t('Update Dataset')}</span>  {loading && <Spin style={{ color: '#fff'}} indicator={<LoadingOutlined spin />} />}</Space>   
                    </Button>
                </Form.Item>
            </Form>
                )} {formDisabled &&(
                <Alert
                    message={t("You do not have permission to edit this dataset.")}
                    description="This dataset is owned by another user. If you believe this is an error, please contact support."
                    type="warning"
                    showIcon
                    style={{ marginBottom: '20px' }}
                />
            )}
            <DatasetUploadModal
                visible={showUpload}
                onOk={() => {}}
                onClose={closeModal}
                datasetId={dataset?.id || 0}
                setVisible={setShowUpload}
                />
              
        </Container>
        </>
    );
};

export default EditDataset;
