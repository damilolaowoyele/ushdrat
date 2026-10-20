import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, Popconfirm, message, Space, Typography, Col, Row, Alert } from 'antd';
import { PlusOutlined, DeleteOutlined, EyeInvisibleOutlined, InfoCircleOutlined } from '@ant-design/icons';
import AccountLayout from "../../components/AccountLayout";
import crudService from '../../api/crud';
import { UserToken } from '../../types/core';
import { readUser } from '../../services/localStorage.service';
import { data } from 'react-router-dom';
import { t } from 'i18next';
import moment from 'moment';
import Container from '../../common/Container';
import AppSubMenu from '../../components/AppSubMenu';

const { Title } = Typography;
const { Paragraph } = Typography;



const UserTokens: React.FC = () => {
    const [tokens, setTokens] = useState<UserToken[]>([]);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [form] = Form.useForm();
    const [modal, contextHolder] = Modal.useModal();
    const [alert, setAlert] = useState<string | null>(null);
    const [alertType, setAlertType] = useState<"success" | "error">("success");

    const tokenService = crudService<UserToken>('/api/v1/user_tokens');

    const breadcrumbs = [
        { key: "/", title: <a href="/">Home</a> },
        { key: "/account", title: <a href="/account">Account</a> },
        { key: "/account/tokens", title: "Tokens" },
    ];

    useEffect(() => {
        // const querystring = user ? `filter=user_id:${user.id}` : '';
        tokenService.getAll().then(data => {
            setTokens(data.items);
        });
    }, []);


    const showModal = () => {
        setIsModalVisible(true);
        form.resetFields();
        setAlert(null);
        // setAlertType();
    };

    const handleCancel = () => {
        setIsModalVisible(false);
        form.resetFields();
    };

    const handleAddToken = () => {
        form
            .validateFields()
            .then(values => {

               tokenService.create({
                   ...values
               }).then(response => {
                    setTokens([...tokens, response]);
                });
                        // setTokens([...tokens, newToken]);
                setIsModalVisible(false);
                form.resetFields();
                setAlert('Token created');
                setAlertType("success");
            })
            .catch(() => {
                setAlert('Failed to create token');
                setAlertType("error");
            });
    };

    const handleDelete = (id: number) => {
        tokenService.remove(id).then(() => {
            setTokens(tokens.filter(token => token.id !== id));
            setAlert('Your token has been deleted');
            setAlertType("success");
        }).catch(() => {
            setAlert('Failed to delete token');
            setAlertType("error");
        });
    };

    const handleReveal = (id: number) => {

        const token = tokens.find(t => t.id === id);
        if (token) {
            // setRevealedToken(token.token);
            modal.info({
                title: "Your Access Token",
                content: (
                    <div>
                        <Input.TextArea value={token.token} readOnly autoSize={{ minRows: 2 }} />
                        <Paragraph type="warning" style={{ marginTop: 8 }}>
                            {t('Please keep your token secure. Do not share it with anyone.')}
                        </Paragraph>
                    </div>
                ),
                // onOk: () => setRevealedToken(null),
                okText: 'Close',
            });
        }
    };

    const columns = [
        {
            title: 'Name',
            dataIndex: 'name',
            key: 'name',
        },
        {
            title: 'Token',
            dataIndex: 'value',
            key: 'value',
            render: (_: string, record: UserToken) => (
                <Button
                    icon={<EyeInvisibleOutlined />}
                    onClick={() => handleReveal(record.id)}
                    size="small"
                >
                    Reveal
                </Button>
            ),
        },
        {
            title: 'Date Created',
            dataIndex: 'created_at',
            key: 'created_at',
             render: (text: string) => moment(text).format('YYYY-MM-DD HH:mm:ss'),
        },
        {
            title: 'Actions',
            key: 'actions',
            render: (_: any, record: UserToken) => (
                <Popconfirm
                    title="Are you sure to delete this token?"
                    onConfirm={() => handleDelete(record.id)}
                    okText="Yes"
                    cancelText="No"
                >
                    <Button icon={<DeleteOutlined />} danger size="small" />
                </Popconfirm>
            ),
        },
    ];

    return (
        <>
        <AppSubMenu customBreadcrumb={breadcrumbs} />
        <Container>
        <AccountLayout selectedKey="user-tokens">
            {contextHolder}
        <div>
            <Space direction="vertical" style={{ width: '100%' }} size="large">
                <Title level={3}>User Tokens</Title>
            <Row align="middle" justify="space-between" style={{ width: '100%' }}>
                <Col flex="auto">
                    <Paragraph type="secondary" style={{ margin: 0 }}>
                    Your access tokens allow you to authenticate with the API. <b>Keep them secure</b> and never share them. Anyone with your token can access your account.
                    <br /> <InfoCircleOutlined /> <strong>Do not share your tokens with anyone.</strong> If you believe your token has been compromised, delete it immediately and create a new one.
                    </Paragraph>
                </Col>
                <Col>
                    <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    size="small"
                    onClick={showModal}
                    style={{ marginLeft: 16 }}
                    >
                    New Token
                    </Button>
                </Col>
                </Row>
                <Table
                    columns={columns}
                    dataSource={tokens}
                    pagination={false}
                    rowKey="id"
                />
            </Space>
            <Modal
                title="Create New Token"
                visible={isModalVisible}
                onOk={handleAddToken}
                onCancel={handleCancel}
                okText="Create"
            >
                <Form form={form} layout="vertical">
                    <Form.Item
                        label="Token Name"
                        name="name"
                        rules={[{ required: true, message: 'Please input the token name!' }]}
                    >
                        <Input placeholder="Enter token name" />
                    </Form.Item>
                    {alert && <Alert message={alert} type={alertType} showIcon />}
                </Form>
            </Modal>
        </div>
        </AccountLayout>
        </Container>
        </>
    );
};

export default UserTokens;