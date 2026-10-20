import React, { useEffect, useState } from "react";
import type { TableProps } from "antd";
import { Table, Modal, Form, Input, Select, Switch } from "antd";
import { Button, Card, Space } from "antd";
import { DataElement, PeriodType } from "../../types/data_source";
import AppSubMenu from "../../components/AppSubMenu";
import { PlusOutlined } from "@ant-design/icons";
import crudService from "../../api/crud";
import { readUser } from "../../services/localStorage.service";


const DataelementsPage: React.FC = () => {

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const user = readUser();
    const [message, setMessage] = useState<string | null>(null);
    const [dataelements, setDataelements] = useState<DataElement[]>([]);
    const [periodTypes, setPeriodTypes] = useState<PeriodType[]>([]);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [form] = Form.useForm<DataElement>();
    const [saving, setSaving] = useState(false);

    const breadcrumbs = [
        { key: "/", title: <a href="/">Home</a> },
        { key: "/account", title: <a href="/account">Metadata</a> },
        { key: "#", title: "Data Elements" },
    ];

    const dataelementService = React.useMemo(() => crudService<DataElement>(`/api/v1/data-elements`), []);
    const periodService = React.useMemo(() => crudService<PeriodType>(`/api/v1/period_types`), []);

    useEffect(() => {
        setLoading(true);
        dataelementService.getAll()
            .then((response) =>{
                setDataelements(response.items);
            })
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));

        periodService.getAll()
            .then((response) => {
                setPeriodTypes(response.items);
            })
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, [dataelementService, periodService]);



    const handleCreate = async (values: DataElement) => {
        try {
            setSaving(true);

            const created = await dataelementService.create(values);
            setDataelements((current) => [created, ...current]);

            form.resetFields();
            setIsModalVisible(false);
        } catch (err: any) {
            setError(err.message || "Failed to create data element");
        } finally {
            setSaving(false);
        }
    };


    const columns: TableProps<DataElement>['columns'] = [
  {
    title: 'Name',
    dataIndex: 'name',
    key: 'name',
    render: (text) => <a>{text}</a>,
  },
  {
    title: 'Description',
    dataIndex: 'description',
    key: 'description',
  },
  {
    title: 'Period Type',
    dataIndex: 'period_type_id',
    key: 'period_type_id',
    render: (_, record) => (
      <span>{record.period_type?.name || '-'}</span>
    ),
  },
  {
    title: 'Created At',
    key: 'created_at',
    dataIndex: 'created_at',
    render: (created_at) => (
      <span>{created_at ? new Date(created_at).toLocaleString() : '-'}</span>
    ),
  },
  {
    title: 'Last Synced At',
    key: 'last_synced_at',
    dataIndex: 'last_synced_at',
    render: (last_synced_at) => (
      <span>{last_synced_at ? new Date(last_synced_at).toLocaleString() : '-'}</span>
    ),
  },
  {
    title: 'Is Active',
    key: 'is_active',
    dataIndex: 'is_active',
   render: (is_active, record: DataElement) => (
    // <Tag color={is_active ? "green" : "red"} variant="outlined">
    //     {is_active ? "Yes" : "No"}
    // </Tag>

     <Switch
        checked={is_active}
        checkedChildren="Yes"
        unCheckedChildren="No"
        onChange={(checked) => {
        // handle status change
          dataelementService.update(record.id as number, { ...record, is_active: checked });
          setDataelements((current) =>
            current.map((item) =>
              item.id === record.id ? { ...item, is_active: checked } : item
            )
          );
        }}
    />
    ),
  },
  {
    title: 'Action',
    key: 'action',
    render: (_, record) => (
      <Space>
        <Button>Edit</Button>
      </Space>
    ),
  },
];



  return (
    <>
      <AppSubMenu customBreadcrumb={breadcrumbs} />
      <>
  

      <Card 
        title="Data Elements"
        styles={{ body: { padding: 0}, header: {paddingLeft: 15}}}
        extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalVisible(true)}>Add Data Element</Button>}
      >
   
        <Table<DataElement> columns={columns} dataSource={dataelements} />
      


      </Card>
    
      </>

   <Modal
  title="Add Data Element"
  open={isModalVisible}
  onOk={() => form.submit()}
  onCancel={() => {
    form.resetFields();
    setIsModalVisible(false);
  }}
  confirmLoading={saving}
>
  <Form
    form={form}
    layout="vertical"
    onFinish={handleCreate}
  >
    <Form.Item
      label="Name"
      name="name"
      rules={[{ required: true, message: "Please enter a name" }]}
    >
      <Input placeholder="Enter data element name" size="large" />
    </Form.Item>

    <Form.Item
      label="Description"
      name="description"
    >
      <Input.TextArea
        rows={4}
        placeholder="Enter a description"
        size="large"
      />
    </Form.Item>

    <Form.Item
      label="Period Type"
      name="period_type_id"
      rules={[{ required: true, message: "Please select a period type" }]}
    >
      <Select
        placeholder="Select a period type"
        size="large"
        options={periodTypes.map((periodType) => ({
          label: periodType.name,
          value: periodType.id,
        }))}
      />
    </Form.Item>

     <Form.Item
      label="Source Identifier"
      name="data_source_id"
      rules={[{ message: "Please enter a source identifier" }]}
    >
      <Input placeholder="Enter source identifier" size="large" />
    </Form.Item>
  </Form>
</Modal>
    </>
  );
};

export default DataelementsPage;