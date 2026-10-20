import React, { useEffect, useState } from "react";
import MetadataLayout from "../../components/MetadataLayout";
import InputControl from "../../common/InputControl";
import { Alert, Button, Card, Col, Row, Spin, Tree, Input, Form, Select } from "antd";
import { NewPasswordData, setNewPassword, updateProfile } from "../../api/auth.api";
import { readUser, persistUser } from "../../services/localStorage.service";
import { User } from "../../types/core";
import { OrganisationUnit, OrganisationUnitLevel } from "../../types/data_source";
import Container from "../../common/Container";
import AppSubMenu from "../../components/AppSubMenu";
import crudService from "../../api/crud";
import { DataNode, TreeProps } from "antd/es/tree";
import { SearchOutlined } from "@ant-design/icons";
import TextArea from "antd/es/input/TextArea";




const OrganisationUnitPage: React.FC = () => {

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [organisationUnits, setOrganisationUnits] = useState<OrganisationUnit[]>([]);
    const [selectedOrganisationUnit, setSelectedOrganisationUnit] = useState<OrganisationUnit | null>(null);
    const [organisationUnitLevels, setOrganisationUnitLevels] = useState<OrganisationUnitLevel[]>([]);
    const [searchValue, setSearchValue] = useState("");
    const organisationUnitService = React.useMemo(() => crudService<OrganisationUnit>(`/api/v1/organisation-units`), []);
    const organisationUnitLevelService = React.useMemo(() => crudService<OrganisationUnitLevel>(`/api/v1/organisation-unit-levels`), []);

    const [form] = Form.useForm<OrganisationUnit>();
  
    const user = readUser();

    const [message, setMessage] = useState<string | null>(null);

    const breadcrumbs = [
        { key: "/", title: <a href="/">Home</a> },
        { key: "/account", title: <a href="/account">Metadata</a> },
        { key: "#", title: "Organisation Units" },
    ];

    useEffect(() => {
        setLoading(true);

        organisationUnitService
            .getAllUnpaginated()
            .then((items) => {
                setOrganisationUnits(items);
            })
            .catch((err) => {
                setError(err.message || "Failed to load organisation units");
            })
            .finally(() => {
                setLoading(false);
            });
    }, [organisationUnitService]);

    useEffect(() => {
        setLoading(true);

        organisationUnitLevelService
            .getAll()
            .then((items) => {
                setOrganisationUnitLevels(items.items);
            })
            .catch((err) => {
                setError(err.message || "Failed to load organisation unit levels");
            })
            .finally(() => {
                setLoading(false);
            });
    }, [organisationUnitLevelService]);

    
    const toTreeNode = (unit: OrganisationUnit): DataNode => ({
    key: String(unit.id),
    title: unit.name,
    children: unit.children?.map(toTreeNode),
    });

    const treeData: DataNode[] = organisationUnits.map(toTreeNode);

    useEffect(() => {
    if (selectedOrganisationUnit) {
        form.setFieldsValue(selectedOrganisationUnit);
    } else {
        form.resetFields();
    }
    }, [selectedOrganisationUnit, form]);


    const filterTree = (nodes: DataNode[], query: string): DataNode[] => {
        const normalizedQuery = query.trim().toLowerCase();

        if (!normalizedQuery) {
            return nodes;
        }

        return nodes.reduce<DataNode[]>((filtered, node) => {
            const title = String(node.title).toLowerCase();
            const children = node.children
            ? filterTree(node.children, normalizedQuery)
            : [];

            if (title.includes(normalizedQuery) || children.length > 0) {
            filtered.push({
                ...node,
                children,
            });
            }

            return filtered;
        }, []);
    };

    const filteredTreeData = filterTree(treeData, searchValue);

    const onSelect: TreeProps['onSelect'] = (selectedKeys, info) => {
    console.log('selected', selectedKeys, info);

    organisationUnitService.getById(Number(selectedKeys[0]))
        .then((unit) => {
            setSelectedOrganisationUnit(unit);
            // update form fields with the selected organisation unit's details
            
        })
        .catch((err) => {
            setError(err.message || "Failed to load organisation unit details");
        });
  };


  return (
    <>
      <AppSubMenu customBreadcrumb={breadcrumbs} />
       {error && <Alert type="error" title={error} />}
      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col span={8}>
        <Card title="Organisation Units">
           

            
            {!loading && !error && (
                <Input
                    allowClear
                    suffix={<SearchOutlined />}
                    size="large"
                    placeholder="Search organisation units"
                    value={searchValue}
                    onChange={(event) => setSearchValue(event.target.value)}
                    style={{ marginBottom: 16 }}
                />
            )}

            {loading ? (
                <Spin />
            ) : (
               <div
                style={{
                    width: "100%",
                    overflowX: "auto",
                    overflowY: "auto",
                    height: "70vh",
                }}
                >
                <Tree
                    treeData={filteredTreeData}
                    blockNode
                    showLine
                    style={{
                        width: "max-content",
                        minWidth: "100%",
                    }}
                    onSelect={onSelect}
                />
                </div>
            )}
        </Card>
        </Col>

        <Col span={16}>
        <Card title="Organisation Unit Details">
            {/* Details of the selected organisation unit will go here */}
            {selectedOrganisationUnit ? (
                <div>
                      <Form
                      form={form}
                            name={`organisationUnit-${selectedOrganisationUnit.id}`}
                            layout="vertical"
                            initialValues={selectedOrganisationUnit}
                            // onFinish={onFinish}
                            // onFinishFailed={onFinishFailed}
                            autoComplete="off"
                        >
                        <Form.Item
                            label="Name of Organisation Unit"
                            name="name"
                            rules={[{ required: true, message: 'Please input the name of the organisation unit!' }]}
                        >
                         <Input size="large" />
                        </Form.Item>

                        <Form.Item
                            label="Organisation Unit Code"
                            name="organisation_unit_code"
                            rules={[{  message: 'Please input the organisation unit code!' }]}
                        >
                         <Input size="large" />
                        </Form.Item>

                        <Form.Item
                            label="Description"
                            name="description"
                            rules={[{  message: 'Please input the description of the organisation unit!' }]}
                            >
                            <TextArea size="large" /> 
                        </Form.Item>

                        <Form.Item
                            label="Level"
                            name="level_id"
                            rules={[{  message: 'Please input the level of the organisation unit!' }]}
                        > 
                            <Select disabled size="large"  options={organisationUnitLevels.map((level) => {
                                return { label: level.name, value: level.id };
                            })} />
                        </Form.Item>

                        {/* properties of the organisation unit can be added here */}
                        {selectedOrganisationUnit.props?.map((prop, index) => (
                            <Form.Item
                                key={prop.id}
                                label={prop.attribute?.name}
                                name={["props", index, "value"]} 
                            >
                                <Input size="large" />
                            </Form.Item>
                        ))}

           
{/* 
                        <Form.Item label={null}>
                        <Button type="primary" htmlType="submit">
                            Submit
                        </Button>
                        </Form.Item> */}
                    </Form>
                </div>
            ) : (
                <p>Please select an organisation unit to see the details.</p>
            )}
        </Card>
        </Col>
      </Row>
    </>
  );
};

export default OrganisationUnitPage;