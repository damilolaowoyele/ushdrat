import React, { useEffect, useState } from "react";
import { InboxOutlined, PlusOutlined } from '@ant-design/icons';
import MetadataLayout from "../../components/MetadataLayout";
import InputControl from "../../common/InputControl";
import { message, Button, Card, Modal, Upload, UploadFile, UploadProps, TableProps, Table } from "antd";
import { NewPasswordData, setNewPassword, updateProfile } from "../../api/auth.api";
import { readUser, persistUser } from "../../services/localStorage.service";
import { User } from "../../types/core";
import Container from "../../common/Container";
import AppSubMenu from "../../components/AppSubMenu";
import { MappingColumn, OrgMapping } from "../../types/data_source";
import crudService from "../../api/crud";
import SelectControl from "../../common/SelectControl";
import { ExcelSheetInfo, getExcelSheetNames, getExcelSheetsAndColumns } from "../../utils/fileUtils";

const { Dragger } = Upload;
const MAX_SIZE_MB = 5;

const MappingsPage: React.FC = () => {

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const user = readUser();

    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [organisationMappings, setOrganisationMappings] = useState<OrgMapping[]>([]);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [fileList, setFileList] = useState<UploadFile[]>([]);
    const [uploading, setUploading] = useState(false);
    const [mapping, setMapping] = useState<OrgMapping | null>(null); 
    const [sheets, setSheets] = useState<ExcelSheetInfo[]>([]);
    const [selectedSheet, setSelectedSheet] = useState<string | null>(null);
    const [selectedMapping, setSelectedMapping] = useState<OrgMapping | null>(null);
    const [columnsModalVisible, setColumnsModalVisible] = useState(false);
    const [editMode, setEditMode] = useState<boolean>(false);
    const [sheetColumns, setSheetColumns] = useState<string[]>([]);
    
    const orgMappingService =  React.useMemo(() => crudService<OrgMapping>(`/api/v1/organisation-mappings`), []);

    const breadcrumbs = [
        { key: "/", title: <a href="/">Home</a> },
        { key: "/account", title: <a href="/account">Metadata</a> },
        { key: "#", title: "Mappings" },
    ];

    useEffect(() => {
        setLoading(true);
        const queryString = `?page=${page}&pageSize=${pageSize}`;
        orgMappingService.getAll(queryString)
            .then((data) => {
                setOrganisationMappings(data.items);
                setLoading(false);
            })
            .catch((err) => {
                setError(err.message || "Failed to fetch organisation mappings");
                setLoading(false);
            });
    }, [orgMappingService, page, pageSize]);


     const uploadProps: UploadProps = {
        multiple: false,
        maxCount: 1,
        fileList,
        // Return false to stop antd from auto-uploading; we upload on OK instead
        beforeUpload: (file) => {
        if (file.size / 1024 / 1024 > MAX_SIZE_MB) {
            message.error(`File must be smaller than ${MAX_SIZE_MB}MB.`);
            return Upload.LIST_IGNORE;
        }

        const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
         if (ext === '.xls' || ext === '.xlsx') {
                getExcelSheetsAndColumns(file).then((excelInfo) => {
                 console.log('Excel sheets:', excelInfo);
                 setSheets(excelInfo); // Set all sheet names
              }).catch((error) => {
                console.error('Error reading Excel file:', error);
              });
         }

        return false;
        },
        onChange: ({ fileList: newList }) => setFileList(newList.slice(-1)),
        onRemove: () => setFileList([]),
        // accept: ".csv,.xlsx,.json", // uncomment to restrict file types
    };


    const handleOk = async () => {
        const file = fileList[0]?.originFileObj;
        if (!file) {
        message.warning("Please select a file first.");
        return;
        }

        if (!mapping?.name) {
            message.warning("Please enter a mapping name.");
            return;
        }

        if (!mapping?.master_facility_columns) {
            message.warning("Please select a master facility column.");
            return;
        }

        
    
        try {
            setUploading(true);
    
            const formData = new FormData();
            formData.append("file", file);
            formData.append("json", JSON.stringify(mapping));
            formData.append("sheet_name", selectedSheet || "");

            orgMappingService.postFile(formData).then((response) => {
                message.success(`${file.name} uploaded successfully.`);
                setIsModalVisible(false);
                if (editMode) {
                    setEditMode(false);
                    // update the organisation mappings list after editing
                    setOrganisationMappings((prev) =>
                        prev.map((item) =>
                            item.id === selectedMapping?.id ? { ...item, ...response } : item
                        )
                    );
                }
                else{
                    setOrganisationMappings((prev) => [...prev, response]);
                }
                setSelectedMapping(null);
            }).catch(() => {
                message.error("Upload failed. Please try again.");
            });
            

        
        } catch (err) {
        message.error("Upload failed. Please try again.");
        } finally {
        setUploading(false);
        }
    };

    const columns: TableProps<OrgMapping>['columns'] = [
        {
            title: 'Name',
            dataIndex: 'name',
            key: 'name',
        },
        {
            title: 'Master Facility Column',
            dataIndex: 'master_facility_columns',
            key: 'master_facility_columns',
        },
        {
            title: 'Created At',
            dataIndex: 'created_at',
            key: 'created_at',
            render: (_, record: OrgMapping) => (
                <span>{record.created_at ? new Date(record.created_at).toLocaleString() : ''}</span>
            )
        },
        {
            title: 'Created By',
            dataIndex: 'created_by',
            key: 'created_by',
            render: (_, record: OrgMapping) => (
                <span>{record.created_user?.firstName} {record.created_user?.lastName}</span>
            )
        },
         {
            title: 'Updated At',
            dataIndex: 'updated_at',
            key: 'updated_at',
            render: (_, record: OrgMapping) => (
                <span>{record.updated_at ? new Date(record.updated_at).toLocaleString() : ''}</span>
            )
        },
        {
            title: 'Updated By',
            dataIndex: 'updated_by',
            key: 'updated_by',
            render: (_, record: OrgMapping) => (
                <span>{record.updated_user?.firstName} {record.updated_user?.lastName}</span>
            )
        },
        {
            title: 'Columns',
            key: 'column_definitions',
            render: (_, record: OrgMapping) => (
                <Button type="primary" onClick={() => {
                    setSelectedMapping(record);
                    setColumnsModalVisible(true);
                }}>Show Columns</Button>
            ),
        },
        {
            title: 'Action',
            render: (_, record: OrgMapping) => (
                <Button  onClick={() => {
                    setEditMode(true);
                    setIsModalVisible(true);
                    setMapping(record);
                }}>
                   Update 
                </Button>
            ),
            key: 'action',
        }
    ];

    const columnDefinitionColumns: TableProps<MappingColumn>["columns"] = [
    {
        title: "Column Name",
        dataIndex: "name",
        key: "name",
    },
    {
        title: "Data Type",
        dataIndex: "data_type",
        key: "data_type",
    },
    ];


  return (
    <>
      <AppSubMenu customBreadcrumb={breadcrumbs} />
      <Card 
        title="Mappings" 
        styles={{ body: { padding: 0}, header: {paddingLeft: 15}}}
        extra={<Button type="primary" icon={<PlusOutlined />} 
        onClick={() => setIsModalVisible(true)}>Add Mapping</Button>}>
            <Table<OrgMapping>  rowKey="id" columns={columns} dataSource={organisationMappings} />
      </Card>

      <Modal
        title={editMode ? "Update Mapping" : "Add Mapping"}
        open={isModalVisible}
        onOk={handleOk}
        onCancel={() => setIsModalVisible(false)}
            okText="Upload"
      okButtonProps={{ disabled: fileList.length === 0, loading: uploading }}
      cancelButtonProps={{ disabled: uploading }}
      >
         <Dragger {...uploadProps}>
        <p className="ant-upload-drag-icon">
          <InboxOutlined />
        </p>
        <p className="ant-upload-text">Click or drag a file to this area</p>
        <p className="ant-upload-hint">
          Single file only, up to {MAX_SIZE_MB}MB.
        </p>
      </Dragger>

      <InputControl
        style={{ marginTop: 16 }}
        size="large"
        label="Mapping Name"
        value={mapping?.name || ""}
        onChange={(e) => setMapping(prev => prev ? { ...prev, name: e.target.value } : { name: e.target.value } as OrgMapping)}
      />

          {sheets.length > 0 && (
                        <SelectControl
                            placeholder={("Select a sheet")}
                            label="Excel Sheets"
                            style={{ width: '100%' }}
                            size='large'
                            onChange={(value) => {
                                setSelectedSheet(value as string);
                                // load sheet columns for the selected sheet
                                const selectedSheetInfo = sheets.find(sheet => sheet.name === value);
                                setSheetColumns(selectedSheetInfo?.columns || []);
                            }}
                            options={sheets.map((sheet) => ({
                                label: sheet.name,
                                value: sheet.name,
                            }))}
                        />
                    )}

                    {sheets.length > 0 && (
                        <SelectControl
                            placeholder={("Select a Column")}
                            label="Master Facility Column"
                            style={{ width: '100%' }}
                            size='large'
                            onChange={(value) => {
                                setMapping(prev => prev ? { ...prev, master_facility_columns: value as string } : { master_facility_columns: value as string } as OrgMapping);
                            }}
                            options={sheetColumns.map((column) => ({
                                label: column,
                                value: column ,
                            }))}
                        />
                    )}
      </Modal>
    <Modal
        title={`Columns${selectedMapping ? `: ${selectedMapping.name}` : ""}`}
        open={columnsModalVisible}
        onCancel={() => {
            setColumnsModalVisible(false);
            setSelectedMapping(null);
        }}
        footer={null}
        width={700}
        >
        <Table<MappingColumn>
            rowKey="name"
            style={{ paddingTop: 10 }}
            columns={columnDefinitionColumns}
            dataSource={selectedMapping?.column_definitions ?? []}
            bordered
        />
        </Modal>
    </>
  );
};

export default MappingsPage;