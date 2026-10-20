import React, { lazy, useEffect, useState } from 'react';
import { Form, Input, Upload, message, UploadProps, Select, Button, Spin, Space, Row, Col, Table, Popconfirm, Card, Empty, Alert, Modal } from 'antd';
import { DeleteOutlined, InfoCircleOutlined, LoadingOutlined, UploadOutlined } from '@ant-design/icons';
import { httpApi } from '../../api/http.api';
import { useTranslation } from 'react-i18next';
import AppSubMenu from '../../components/AppSubMenu';
import crudService from '../../api/crud';
import { DataElement, MappingColumn, OrgMapping, DataElementMapping } from '../../types/data_source';
import { ExcelSheetInfo, getExcelSheetsAndColumns } from '../../utils/fileUtils';
import SelectControl from '../../common/SelectControl';
import { DataElementMappingModal } from '../../components/DataEmentMappingModal';

const CardTitle = lazy(() => import("../../components/CardTitle"));
const { Dragger } = Upload;



interface PostDataValues {
    org_mapping_id: number;
    master_facility_id_column: string;
    data_file_org_column: string;
    mapping_org_column: string;
    sheet_name?: string;
    period_column: string;
    mappings: DataElementMapping[];
}


const NewFileDatasource: React.FC = () => {
    const allowedExtensions = [
      '.csv', '.xls', '.xlsx'
    ];
    const [form] = Form.useForm();
    const [messageApi, contextHolder] = message.useMessage();
    const [fileName, setFileName] = useState('');
    const [data, setData] = useState<DataElementMapping[]>([]);
    const [loading, setLoading] = useState(false);
    const [rows, setRows] = useState<number>(0);
    const [messageText, setMessageText] = useState('');
    const [messageDescription, setMessageDescription] = useState('');
    const [messageType, setMessageType] = useState<'success' | 'error'>('success');
    const [messageVisible, setMessageVisible] = useState(false);
    const [uploadingFile, setUploadingFile] = useState(false);
    const [mappings, setMappings] = useState<OrgMapping[]>([]);
    const [mapColumns, setMapColumns] = useState<MappingColumn[]>([]);
    const [dataelements, setDataelements] = useState<DataElement[]>([]);
    const [excelInfo, setExcelInfo] = useState<ExcelSheetInfo[] | null>(null);
    const [selectedSheet, setSelectedSheet] = useState<ExcelSheetInfo | null>(null);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const [dataElementMap, setDataElementMap] = useState<DataElementMapping>({
      source_column_name: '',
      data_element: undefined,
    });

    const { t } = useTranslation();

    const breadcrumbs = [
        { key: "/", title: <a href="/">Home</a> },
        { key: '/datasets', title: <a href="/datasets">Datasets</a> },
        { key: `/new-dataset`, title: 'New Dataset' },
      ]

      const mappingService = crudService<OrgMapping>('/api/v1/organisation-mappings');
       const dataelementService = React.useMemo(() => crudService<DataElement>(`/api/v1/data-elements`), []);
    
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
      }, []);



    
      const handleDescriptionChange = (e: React.ChangeEvent<HTMLInputElement>, recordKey: string) => {
        const { value } = e.target;
        setData((prevData) =>
          prevData.map((item) =>
            item.source_column_name === recordKey ? { ...item, data_element: value } : item
          )
        );
      };

      const handleDelete = (recordName: string) => {
        setData((prevData) => prevData.filter((item) => item.source_column_name !== recordName));
      };
    
    const columns = [
        {
          title:t ('Name'),
          dataIndex: 'source_column_name',
          key: 'source_column_name',
        },
        {
          title: t('Data Element'),
          dataIndex: 'data_element',
          key: 'data_element',
          render: (text: string, record: any) => (
            <Select
              defaultValue={text}
              value={record.data_element}
              style={{ width: '100%' }}
              onChange={(value) => handleDescriptionChange({ target: { value } } as React.ChangeEvent<HTMLInputElement>, record.source_column_name)}
              allowClear
              options={dataelements.map((map) => ({ label: map.name, value: map.id }))}
            >
              
            </Select>
          ),
        },
   
        {
            title: t('Action'),
            key: 'action',
            render: (_: any, record: any) => (
              <Popconfirm
                title={t("Are you sure you want to delete this row?")}
                onConfirm={() => handleDelete(record.source_column_name)}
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

             if (ext === '.xls' || ext === '.xlsx') {
                getExcelSheetsAndColumns(file).then((excelInfo) => {
                 console.log('Excel sheets:', excelInfo);
                 setExcelInfo(excelInfo); // Set the first sheet's info as default
                 // setSheets(excelInfo.map(sheet => sheet.name)); // Set all sheet names
              }).catch((error) => {
                console.error('Error reading Excel file:', error);
              });
              
            }
            setUploadedFile(file);
            setUploadingFile(false);
            return false; // Allow the file to be uploaded
        },
        // onChange(info) {
        //   const { status } = info.file;
        //   if (status !== 'uploading') {
        //     // console.log(info.file, info.fileList);
        //   }
        //   if (status === 'done') {
        //     // console.log('File uploaded successfully:', info);
        //     // set the filename on the server
        //     setFileName(info.file.response.file_path);
        //     setData(info.file.response.file_schema);
        //     setRows(info.file.response.rows);
        //     message.success(`${info.file.name} file uploaded successfully.`);
        //     setUploadingFile(false);
        //   } else if (status === 'error') {
        //     messageApi.error(`${info.file.name} file upload failed. Check the file format and try again.`);
        //     // get the error message from the server
        //     const errorMessage = info.file.response?.error || 'Unknown error';
        //     console.log('File upload error:', errorMessage);
        //     setUploadingFile(false);
        //   }
          
        // },
        onDrop(e) {
          // console.log('Dropped files', e.dataTransfer.files);
        },
      };


    const handleSubmit = (values: PostDataValues) => {
      setMessageDescription('');
      setMessageText('');

        setLoading(true);

        if (!uploadedFile) {
            message.error('No file uploaded.');
            setLoading(false);
            return;
        }

        values.mappings = data;

        const payload = new FormData();
        payload.append('file', uploadedFile as File);
        payload.append('json', JSON.stringify(values));
        // Send the form data to the server
        httpApi.post('/api/v1/file-datasource', payload, {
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
            <Card title={t("Upload data from file")} styles={{ body: { } }}>
    

            
            <Form layout="vertical" onFinish={handleSubmit} form={form}>
            
         
      <Row gutter={24} style={{ marginBottom: '20px' }}>
          <Col lg={12} md={12} sm={12} xs={24}>
          <Card style={{ marginBottom: 10 }} styles={{ body: { padding: '10px' } }}>
                 <Dragger style={{ marginBottom: '0px'}} {...props}>
                <p className="ant-upload-drag-icon">
                        <UploadOutlined />
                        </p>
                        <p className="ant-upload-text">{t("Click or drag file to this area to upload")}</p>
                        <p className="ant-upload-hint">
                        {t('Select or drag a file to upload. Only one file is allowed at a time.')}
                        </p>
                        <p>
                        {t('Supported file formats: CSV and Excel')}
                        </p>
                    </Dragger>
          </Card>
              <Card title={<CardTitle title={t("Organisation Mapping Configuration")} level={5} />} style={{ width: '100%' }}>

           

              
                <Form.Item
                    label={t("Mappings")}
                    name="org_mapping_id"
                    // initialValue={mappings.length > 0 ? mappings[0].id : undefined}
                    rules={[{ required: true, message: t('Please select an organisation mapping!') }]}
                >
                   <Select
                        placeholder={t("Select an organisation mapping")}
                        style={{ width: '100%' }}
                          size='large'
                        options={mappings.map((mapping) => ({
                            label: mapping.name,
                            value: mapping.id,
                        }))}

                        onChange={(value) => {
                           const selectedMapping = mappings.find(
                              (mapping) => mapping.id === value
                            );

                           

                            setMapColumns(selectedMapping?.column_definitions ?? []);
                        }}
                      
                    />
            
                </Form.Item>

                <Form.Item
                    label={t("Master Facility ID Column")}
                    name="master_facility_id_column"
                    rules={[{ required: true, message: t('Please select a master facility ID column ') }]}
                >
                   <Select
                        placeholder={t("Select column for mapping")}
                        style={{ width: '100%' }}
                          size='large'
                        options={mapColumns.map((mapping) => ({
                            label: mapping.name,
                            value: mapping.name,
                        }))}

                      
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
                          size='large'
                        options={mapColumns.map((mapping) => ({
                            label: mapping.name,
                            value: mapping.name,
                        }))}

                      
                    />
            
                </Form.Item>


                <Form.Item
                    label={t("Which column from the data file do you want to use?")}
                    name="data_file_org_column"
                    rules={[{ required: true, message: t('Please select a column for the data file!') }]}
                >
                   <Select
                        placeholder={t("Select column for mapping")}
                        style={{ width: '100%' }}
                          size='large'
                         options={selectedSheet?.columns.map((col) => ({
                                label: col,
                                value: col,
                            }))}

                      
                    />
            
                </Form.Item>



              
                </Card>
            </Col>
              <Col lg={12} md={12} sm={12} xs={24}>
                <Card title={<CardTitle title={t("Schema Information")} level={5} />} style={{ width: '100%' }}>
                  {excelInfo && excelInfo.length > 0 && (
                     <Form.Item  
                     rules={[{ required: true, message: t('Please select the data sheet') }]} label={t("Select Data Sheet")}
                     name="sheet_name">
                         
                         <Select
                            placeholder={t("Select a sheet")}
   
                            allowClear
                            size='large'
                            onChange={(value) => {
                                setSelectedSheet(excelInfo.find(sheet => sheet.name === value) || null);
                                setData([]); // Clear the data when a new sheet is selected
                                // map the columns of the selected sheet to the table
                                if (selectedSheet) {
                                    const columns = selectedSheet.columns.map(col => ({
                                        source_column_name: col,

                                    }));

                                  // setData(columns);
                                }
                            }}
                            options={excelInfo.map((sheet) => ({
                                label: sheet.name,
                                value: sheet.name,
                            }))}
                        />
                    </Form.Item>
                       
                    )}

              {selectedSheet && selectedSheet.columns.length > 0 && (
                  <Form.Item  
                     rules={[{ required: true, message: t('Please select the period column') }]} label={t("Period Column")}
                     name="period_column">
                     <Select
                            placeholder={("Select a period column")}
                         
                            size='large'
                      
                            options={selectedSheet.columns.map((col) => ({
                                label: col,
                                value: col,
                            }))}
                        />
                        </Form.Item>
              )}

              <Button type="primary" style={{ marginBottom: '10px' }} onClick={() => setIsModalVisible(true)}>
                Add Data Element
              </Button>

     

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
                                <Space orientation="vertical">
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

                    <Button disabled={loading || uploadingFile  || !data?.length} type='primary' htmlType="submit">
                    <Space><span>{t('Submit Dataset')}</span>  {loading && <Spin style={{ color: '#fff'}} indicator={<LoadingOutlined spin />} />}</Space>   
                    </Button>
                </Form.Item>
            </Form>
        </Card>

        <DataElementMappingModal
          open={isModalVisible}
          onAdd={(mapping) => {
            setData((current) => [...current, mapping]);
            //setIsModalVisible(false);
          }}
          columnOptions={excelInfo?.flatMap((sheet) => sheet.columns).map((column) => ({ label: column, value: column })) ?? []}
          dataelements={dataelements}
          onClose={() => setIsModalVisible(false)}
        />


        <Modal
          title={t("Data Element Mapping")}
          // open={isModalVisible}
          // onCancel={() => setIsModalVisible(false)}
          okText={t("Add Data Element")}
          onOk={() => {
            console.log("Data Element Mapping:", dataElementMap);
           if (dataElementMap?.source_column_name) {
            // add to the list of mapped data elements
             setData((current) => [
               ...current,
               dataElementMap,
             ]);
             //setIsModalVisible(false);
             setDataElementMap({
              source_column_name: '',
              data_element: '',
             });
           }
          }}

        >

           <Alert icon={<InfoCircleOutlined />} title="Data Element Mapping" description="Please select the columns that represent a data element that you want to import. Note that if the appropriate data element is not selected, this may result in incomplete or incorrect data being imported. Also not that if the data element is not indicated, a new one will be created automatically" type="info" />
            <br />

          <SelectControl
            label={t("Data field")}
            style={{ width: "100%" }}
            onChange={(value) => {
              setDataElementMap((current) => ({
                ...current,
                source_column_name: value as string,
              }));
            }}
            size="large"
            allowClear
            options={
              excelInfo?.flatMap((sheet) =>
                sheet.columns.map((column) => ({
                  label: column,
                  value: column,
                }))
              ) ?? []
            }
          />

           <SelectControl
              label={t("Corresponding Data Element")}
              style={{ width: "100%" }}
              onChange={(value) => {
                setDataElementMap((current) => ({
                  ...current,
                  data_element: value as string,
                }));
              }}
              size="large"
              allowClear
              options={dataelements.map((element) => ({
                label: element.name,
                value: element.id as number,
              }))}
            />
          
        </Modal>
   
      </>
  
    );
};

export default NewFileDatasource;