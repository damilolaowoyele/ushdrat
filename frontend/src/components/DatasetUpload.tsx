import React, { useState,lazy, useEffect } from 'react';
import { Modal, Button, Upload, UploadProps, message, Table, Card, Empty, Popconfirm, Input, Select, Form } from 'antd';
import { DeleteOutlined, UploadOutlined } from '@ant-design/icons';
import { addDatasetFile } from '../api/dataset.api';
import { getDataTypes } from '../api/data_type.api';
import { DataType } from '../types/data_type';
import { getBaseUrl } from '../services/url.service';
import { readToken } from '../services/localStorage.service';

const CardTitle = lazy(() => import("./CardTitle"));

interface DataTypeDefinition {
    name: string;
    data_type: string;
    description: string;
}

// create a props interface
interface DatasetUploadModalProps {
    visible: boolean;
    onClose: () => void;
    onOk: () => void;
    datasetId: number;
    setVisible: (visible: boolean) => void;
}

const { Dragger } = Upload;
const { Option } = Select;

const DatasetUploadModal: React.FC<DatasetUploadModalProps> = ({visible, onClose, onOk, datasetId}) => {
    
    const [fileName, setFileName] = useState('');
    const [data, setData] = useState<DataTypeDefinition[]>([]);
    // const [fileList, setFileList] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [rows, setRows] = useState<number>(0);
    const [versionCode, setVersionCode] = useState<string>('');
    const [dataTypes, setDataTypes] = useState<DataType[]>([]);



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

   const handleVersionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { value } = e.target;
        setVersionCode(value);
    };

    const handleDelete = (recordName: string) => {
    setData((prevData) => prevData.filter((item) => item.name !== recordName));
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
        

        
    const columns = [
        {
          title: 'Name',
          dataIndex: 'name',
          key: 'name',
        },
        {
          title: 'Data Type',
          dataIndex: 'data_type',
          key: 'data_type',
          render: (text: string, record: any) => (
            <Select
              value={text}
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
          title: 'Description',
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
            title: 'Action',
            key: 'action',
            render: (_: any, record: any) => (
              <Popconfirm
                title="Are you sure you want to delete this row?"
                onConfirm={() => handleDelete(record.name)}
                okText="Yes"
                cancelText="No"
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
            if (fileList.length > 1) {
                message.error('You can only upload one file.');
                return Upload.LIST_IGNORE; // Prevent the file from being added to the list
            }
            return true; // Allow the file to be uploaded
        },
        onChange(info) {
          const { status } = info.file;
          if (status !== 'uploading') {
            console.log(info.file, info.fileList);
          }
          if (status === 'done') {
            console.log('File uploaded successfully:', info);
            // set the filename on the server
            setFileName(info.file.response.file_path);
            setData(info.file.response.file_schema);
            setRows(info.file.response.rows);
            message.success(`${info.file.name} file uploaded successfully.`);
          } else if (status === 'error') {
            message.error(`${info.file.name} file upload failed.`);
          }
        },
        onDrop(e) {
          console.log('Dropped files', e.dataTransfer.files);
        },
      };


    const handleOk = () => {
     
        // You can also call the onOk function to close the modal
        // post the file to the server
        setLoading(true);
        const values = {
            filename: fileName,
            version_code: versionCode,
            schema: data,
            dataset_id: datasetId,
            rows: rows,
            columns: data
        };

        addDatasetFile(values as any)
            .then((response: any) => {
                if (response && response.message) {
                    message.success(response.message);
                    setFileName('');
                    setData([]);
                    setRows(0);
                    setVersionCode('');
                    onOk();
                }
            })
            .catch((error) => {
                message.error(error.message);
            })
            .finally(() => {
                setLoading(false);
            });

        onOk();

    };
    const handleCancel = () => {
        onClose();
    };

    return (
        <>
                  <Modal
                    title={<CardTitle title={"Add new version to dataset"} />}
                    centered
                    open={visible}
                    onOk={handleOk}
                    onCancel={handleCancel}
                    confirmLoading={loading}
                    // okButtonProps={{ disabled: !fileName || data.length === 0 || rows === 0 || versionCode === '' }}
                    okText="Add file to dataset"
                    width="60%"
                >
                                <Dragger style={{ marginBottom: '20px'}} {...props}>
                        <p className="ant-upload-drag-icon">
                        <UploadOutlined />
                        </p>
                        <p className="ant-upload-text">Click or drag file to this area to upload</p>
                        <p className="ant-upload-hint">
                        Select or drag a file to upload. Only one file is allowed at a time.
                        </p>
                    </Dragger>
                      <Form.Item
                      style={{ marginTop: '20px' }}
                             label="Version Code"
                             name="version_code"
                             rules={[{ required: true, message: 'Please enter version information' }]}
                         >
                             <Input placeholder="Enter version information" size='large' maxLength={10} onChange={handleVersionChange} />
                         </Form.Item>

                    <Card title={<CardTitle title="Schema Information" level={5} />} style={{ width: '100%' }}>
                    <Table
                            style={{ width: '100%' }}
                        columns={columns}
                        dataSource={data}
                        bordered
                        pagination={false}
                        scroll={{ y: 240 }}
                        size="middle"
                        locale={{
                            emptyText: (
                                <div>
                                <Empty description="No schema information available. Please upload a file to populate the table." />
                                </div>
                            ),
                        }}
                        />
                        </Card>
                </Modal>

    
        </>
    );
};

export default DatasetUploadModal;