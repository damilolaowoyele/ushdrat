import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, Select, Popconfirm, message, Col, Row, Typography, notification, Space } from 'antd';
import AccountLayout from '../../components/AccountLayout';
import { PlusOutlined, SearchOutlined } from '@ant-design/icons';
import crudService from '../../api/crud';
import { CustomRole, Team, TeamUser, User, TeamUserInvite } from '../../types/core';
import { BreadcrumbContext } from '../../context/BreadCrumbContext';
import { useParams } from 'react-router-dom';

const { Option } = Select;
const { Title } = Typography;



const TeamPage: React.FC = () => {

    const [isModalVisible, setIsModalVisible] = useState(false);
    const [editingMember, setEditingMember] = useState<TeamUser | null>();
    const [form] = Form.useForm();
    const [api, contextHolder] = notification.useNotification();
    const [team, setTeam] = useState<Team | null>(null);
    const [teamUsers, setTeamUsers] = useState<TeamUser[]>([]);
    const [customRoles, setCustomRoles] = useState<CustomRole[]>([]);
    // get the id from the url
    const { id } = useParams<{ id: string }>();
    const teamService = React.useMemo(() => crudService<Team>('/api/v1/teams'), []); 
    const teamUserService = React.useMemo(() => crudService<TeamUser>(`/api/v1/team_users`), []);
    const userService = React.useMemo(() => crudService<User>(`/api/v1/users`), []);
    const customRoleService = React.useMemo(() => crudService<CustomRole>(`/api/v1/custom_roles`), []);
    const teamUserInviteService = React.useMemo(() => crudService<TeamUserInvite>(`/api/v1/team_user_invites`), []);

    const [searchUsers, setSearchUsers] = useState<User[]>([]);
    const [inviteModalVisible, setInviteModalVisible] = useState(false);
    const [inviteForm] = Form.useForm();
    const [inviting, setInviting] = useState(false);


    const [userSearchValue, setUserSearchValue] = useState<string>();

    useEffect(() => {
        customRoleService.getAll().then((res) => {
            setCustomRoles(res.items);
        });
    }, [customRoleService]);

    const handleSearch = (newValue: string) => {

        userService.getAll(`search=email:${newValue}`).then((res) => {
            setSearchUsers(res.items);
        });
    };

    const handleChange = (newValue: string) => {
        setUserSearchValue(newValue);
    };

    const { setBreadcrumb } = React.useContext(BreadcrumbContext);
    
    React.useEffect(() => {
        setBreadcrumb([
        { key: "/", title: <a href="/">Home</a> },
        { key: '/teams', title: <a href="/teams">Teams</a> },
        { key: `/teams/${team?.id}`, title: team?.name || 'Team' },
        ]);
    }, [setBreadcrumb, team]);

    useEffect(() => {
        
        if (id) {
            const filter = `team_id:${id}`;
            teamUserService.getAll(`filter=${filter}`).then((data) => {
                setTeamUsers(data.items);
            });
        }
    }, [id, teamUserService]);

    const handleInviteUser = () => {
        inviteForm
            .validateFields()
            .then(values => {
                setInviting(true);
                // Replace this with your invite API call
                // Example: teamUserService.invite({ email: values.email, team_id: team?.id })

                teamUserInviteService.create({
                    email: values.email,
                    team_id: team?.id,
                    user_role: values.user_role
                }).then(() => {
                    api.success({
                        message: 'Invitation sent',
                        description: `Successfully sent invitation to ${values.email}`,
                        duration: 5,
                    });
                    inviteForm.resetFields();
                }).catch((error) => {
                    api.error({
                        message: 'Failed to send invitation',
                        description: `Could not send invitation to ${values.email}: ${error.message}`,
                        duration: 5,
                    });
                }).finally(() => {
                    setInviting(false);
                    setInviteModalVisible(false);
                });

            })
            .catch(() => {});
    };


    useEffect(() => {
        if (id) {
            teamService.getById(id).then(setTeam);
        }
    }, [id, teamService]);

    const showAddModal = () => {
        setEditingMember(null);
        form.resetFields();
        setIsModalVisible(true);
    };

    const showEditModal1 = (record: TeamUser) => {
        setEditingMember(record);
        form.setFieldsValue(record);
        setIsModalVisible(true);
    };

    const getTeamUser = (id: number, replace: boolean = false) => {
        teamUserService.getById(id).then((data) => {
            setEditingMember(data);
            if (!replace) {
                // add to teamUsers
                setTeamUsers([...teamUsers, data]);
            }
            else{
                // update teamUsers
                setTeamUsers(teamUsers.map(m => (m.id === id ? { ...m, ...data } : m)));
            }
        });
    };

    const showEditModal = (record: TeamUser) => {

        setEditingMember(record);
        form.setFieldsValue({
            ...record,
            user_id: record.user?.id, // set value to user id
        });
        setUserSearchValue(record.user?.id ? String(record.user.id) : undefined); // set Select value to user id
        // Ensure the current user is in the options
        if (record.user && !searchUsers.some(u => u.id === record.user?.id)) {
            setSearchUsers([record.user, ...searchUsers]);
        }
        setIsModalVisible(true);
    };

    const handleDelete = (id: number) => {
        teamUserService.remove(id).then(() => {
            setTeamUsers(teamUsers.filter(member => member.id !== id));
            api.success({
                message: 'Member removed',
                description: `Successfully removed member with ID ${id}`,
                duration: 5,
            });
        }).catch(() => {
            api.error({
                message: 'Failed to remove member',
                description: `Could not remove member with ID ${id}`,
                duration: 5,
            });
        });
    };

    const handleOk = () => {
        form
            .validateFields()
            .then(values => {
                if (editingMember) {
                    // console.log('Editing member:', editingMember);
                    // update values in editingMember
                    editingMember.user_id = values.user_id;
                    editingMember.user_role = values.user_role;
                

                teamUserService.update(editingMember.id as number, editingMember).then(() => {
                    getTeamUser(editingMember.id as number, true);
                    api.success({
                        message: 'Member updated',
                        description: `Successfully updated member ${editingMember.user?.email}`,
                        duration: 5,
                    });
                }).catch(() => {
                    api.error({
                        message: 'Failed to update member',
                        description: `Could not update member ${editingMember.user?.email}`,
                        duration: 5,
                    });
                });
                } else {


                    const newMember = { ...values, team_id: team?.id };
                    teamUserService.create(newMember).then((createdMember) => {
                        // setTeamUsers([...teamUsers, createdMember]);
                        getTeamUser(createdMember.id as number);
                         api.success({
                            message: 'Member added',
                            description: `Successfully added member ${newMember.user?.email}`,
                            duration: 5,
                        });
                    }).catch(() => {
                        api.error({
                            message: 'Failed to add member',
                            description: `Could not add member ${newMember.user?.email}`,
                            duration: 5,
                        });
                    });
                   
                }
                setIsModalVisible(false);
                form.resetFields();
            })
            .catch(() => {});
    };

    const columns = [
        {
        title: 'Name',
        key: 'user.lastName',
        render: (_: any, record: TeamUser) => record.user ? `${record.user.lastName} ${record.user.firstName}` : ''
        },
        {
            title: 'Email',
            key: 'user.email',
            render: (_: any, record: TeamUser) => record.user?.email || ''
            },
        { title: 'Role', dataIndex: 'user_role', key: 'user_role', 
            render: (_: any, record: TeamUser) => record.role?.name || ''
         },
        {
            title: 'Action',
            key: 'action',
            render: (_: any, record: TeamUser) => (
                <Space>
                    <Button type="default" onClick={() => showEditModal(record)}>
                        Edit
                    </Button>
                    <Popconfirm
                        title="Remove this member?"
                        onConfirm={() => {
                            if (typeof record.id === 'number') {
                                handleDelete(record.id);
                            } else {
                                message.error('Invalid member id');
                            }
                        }}
                    >
                        <Button type="default" danger>
                            Remove
                        </Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return (
         <AccountLayout selectedKey="teams">
      {contextHolder}
    
            <Row align="middle" justify="space-between" style={{ width: '100%' }}>
                <Col flex="auto">
                   <Title level={3}>Team Members</Title>
                </Col>
                <Col>
                    <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => {  showAddModal() }}
                    style={{ marginLeft: 16 }}
                    >
                    New Member
                    </Button>
                      <Button
                        type="default"
                        style={{ marginLeft: 8 }}
                        onClick={() => setInviteModalVisible(true)}
                    >
                        Invite User
                    </Button>
                </Col>
                </Row>
                <Row>
                    <Col span={24}>
                    <div style={{ margin: '10px 0' }}>
            <Input
              style={{ borderRadius: 10 }}
              placeholder="Search members"
              size="large"
              suffix={<SearchOutlined style={{ color: 'rgba(0,0,0,.45)' }} />}
              // value={searchTerm}
              // onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
                    </Col>
                </Row>
        <div>
          
            <Table columns={columns} dataSource={teamUsers} pagination={false} />

            <Modal
                title={editingMember ? 'Edit Member' : 'Add Member'}
                open={isModalVisible}
                onOk={handleOk}
                onCancel={() => setIsModalVisible(false)}
                okText={editingMember ? 'Update' : 'Add'}
            >
                <Form form={form} layout="vertical">
                    <Form.Item
                        name="user_id"
                        label="User"
                        rules={[{ required: true, message: 'Please select a user' }]}
                    >
                       <Select
                        showSearch
                        size='large'
                        value={userSearchValue}
                        placeholder={'Search members'}
                        defaultActiveFirstOption={false}
                        suffixIcon={null}
                        filterOption={false}
                        onSearch={handleSearch}
                        onChange={handleChange}
                        notFoundContent={null}
                        options={
                            searchUsers.map((user) => ({
                                value: user.id,
                                label: user.email,
                            }))}
                        />
                    </Form.Item>

                    <Form.Item
                        name="user_role"
                        label="Role"
                        rules={[{ required: true, message: 'Please select a role' }]}
                    >
                        <Select size='large'>
                            {customRoles.map(role => (
                                <Option value={role.id} key={role.id}>
                                    {role.name}
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>
                </Form>
            </Modal>

            <Modal
                title="Invite User"
                open={inviteModalVisible}
                onOk={handleInviteUser}
                onCancel={() => setInviteModalVisible(false)}
                okText="Send Invite"
                confirmLoading={inviting}
            >
                <Form form={inviteForm} layout="vertical">
                    <Form.Item
                        name="email"
                        label="User Email"
                        rules={[
                            { required: true, message: 'Please enter an email address' },
                            { type: 'email', message: 'Please enter a valid email address' },
                        ]}
                    >
                        <Input placeholder="user@example.com" size='large' />
                    </Form.Item>

                     <Form.Item
                        name="user_role"
                        label="Role"
                        rules={[{ required: true, message: 'Please select a role' }]}
                    >
                        <Select size='large'>
                            {customRoles.map(role => (
                                <Option value={role.id} key={role.id}>
                                    {role.name}
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>
                </Form>
            </Modal>


        </div>
        </AccountLayout>
    );
};

export default TeamPage;