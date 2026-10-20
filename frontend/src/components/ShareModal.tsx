import React, { useEffect, useState } from 'react';
import { Modal, Form, Select, Button, message, Table, Tabs, Row, Col } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import { API_VERSION, httpApi } from '../api/http.api';
import { getOrgUser } from '../services/user.service';
import { getOrgTeams } from '../services/team.service';
import { Team, TeamShare, User, UserShare } from '../types/core';

const roles = [
    { label: 'Viewer', value: 1 },
    { label: 'Editor', value: 2 },
    { label: 'Admin', value: 3 },
];

type ShareModalProps = {
    visible: boolean;
    onCancel: () => void;
    item_name: string;
    item_type?: 'dataset' | 'chart' | 'dashboard';
    item_id: number;
};

const ShareModal: React.FC<ShareModalProps> = ({
    visible,
    onCancel,
    item_name,
    item_type='dataset',
    item_id
}) => {
    const [form] = Form.useForm();
    const [orgUsers, setOrgUsers] = useState<User[]>([]);
    const [orgTeams, setOrgTeams] = useState<Team[]>([]);
    const [userShares, setUserShares] = useState<UserShare[]>([]);
    const [teamShares, setTeamShares] = useState<TeamShare[]>([]);
    const [activeTab, setActiveTab] = useState('users');
     const [messageApi, contextHolder] = message.useMessage();

    const [userShare, setUserShare] = useState<UserShare>({
        item_id: item_id,
        role: 1,
        item_type: item_type,
        user_id: 0
    });
    const [teamShare, setTeamShare] = useState<TeamShare>({
        item_id: item_id,
        role: 1,
        item_type: item_type,
        team_id: 0
    });


    useEffect(() => {
        const fetchShareData = async () => {
            if (item_id === 0) return;
            const filter = `item_type=${item_type}&item_id=${item_id}`;
              httpApi.get<any>(`${API_VERSION}/shares?` + filter)
              .then(({ data }: { data: any }) => data).then(data => {

                setUserShares(data.users_share);
                setTeamShares(data.teams_share);
            });
        };
        fetchShareData();
    }, [item_id, item_type]);

    // get all the users
    useEffect(() => {
        const fetchOrgUsers = async () => {
            const users = await getOrgUser(1);
            setOrgUsers(users);
        };
        fetchOrgUsers();

    }, []);

    // get all the teams
    useEffect(() => {
        const fetchOrgTeams = async () => {
            const teams = await getOrgTeams(1);
            setOrgTeams(teams);
        };
        fetchOrgTeams();

    }, []);

    const handleRoleChange = (userId: number, role: number) => {
        setUserShares(shares =>
            shares.map(s => (s.user_id === userId ? { ...s, role } : s))
        );
    };

const userColumns = [
    { title: 'User', dataIndex: 'user_id', key: 'user_id',
        render: (user_id: number) => {
            const user = orgUsers.find(u => u.id === user_id);
            return user ? user.firstName + ' ' + user.lastName + ' [' + user.email + ']' : '';
        }
    },
    {
        title: 'Role',
        dataIndex: 'role',
        key: 'role',
        render: (role: number, record: any) => (
            <Select
                value={role}
                options={roles}
                // style={{ width: 120 }}
                onChange={newRole => handleRoleChange(record.user_id, newRole)}
            />
        ),
    },
    {
        title: 'Action',
        key: 'action',
        render: (_: any, record: any) => (
            <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
                onClick={() => {
                    // remove user share
                    setUserShares(users => users.filter(u => u.id !== record.value));
                 
                }}
            />
        ),
    },
];

const handleTeamRoleChange = (teamId: number, role: number) => {
    setTeamShares(teams =>
        teams.map(t => (t.team_id === teamId ? { ...t, role } : t))
    );
};

const teamColumns = [
    { title: 'Team', dataIndex: 'team_id', key: 'team_id',
        render: (team_id: number, record: any) => {
            const team = orgTeams.find(t => t.id === team_id);
            return team ? team.name : '';
        }
     },
    {
        title: 'Role',
        dataIndex: 'role',
        key: 'role',
        render: (role: number, record: any) => (
            <Select
                value={role}
                options={roles}
                onChange={newRole => handleTeamRoleChange(record.team_id, newRole)}
            />
        ),
    },
    {
        title: 'Action',
        key: 'action',
        render: (_: any, record: any) => (
            <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
                onClick={() => {
                    // remove team share
                    setTeamShares(teams => teams.filter(t => t.team_id !== record.team_id));
                }}
            />
        ),
    },
];

// Update handleShare to include team roles
const handleShare = async () => {
    try {
        await form.validateFields();
        const obj = {
            'shared_with_users': userShares,
            'shared_with_teams': teamShares
        };

        httpApi.post<any>(`${API_VERSION}/shares`, obj).then(data=>{
            
            messageApi.open({
                type: 'success',
                content: item_name + ' has been shared successfully!',
            });
            form.resetFields();

        }).catch(error=>{
            messageApi.open({
                type: 'error',
                content: 'There was an error sharing ' + item_name,
            });
        });

        onCancel();
    } catch (err) {
        // Validation error
    }
};


    return (
        <>
        {contextHolder}
        <Modal
            title={`Share - [${item_name}]`}
            open={visible}
            onCancel={() => {
                form.resetFields();
                // setSelectedUsers([]);
                // setSelectedTeams([]);
                onCancel();
            }}
            footer={[
                <Button key="cancel" onClick={onCancel}>
                    Cancel
                </Button>,
                <Button key="share" type="primary" onClick={handleShare}>
                    Share
                </Button>,
            ]}
        >
            <Form form={form} layout="vertical">
                <Tabs activeKey={activeTab} onChange={setActiveTab} items={[
                    {
                        key: 'users',
                        label: 'Users',
                        children: (
                            <>
                            <Row gutter={8}>
                                <Col span={14}>
                                  <Form.Item name="user_id" label="Users">
                                    <Select
                                        // mode="multiple"
                                        options={orgUsers.map(user => ({ label: user.firstName + ' ' + user.lastName + ' [' + user.email + ']', value: user.id }))}
                                        placeholder="Choose users to share with"
                                        onChange={(user_id) => {
                                            // add the user_id to userShares
                                            setUserShare({ ...userShare, user_id, item_id: item_id });
                                        }}
                                        //value={selectedUser}
                                    />
                                </Form.Item>
                                </Col>
                                <Col span={6}>
                                <Form.Item name="role" label="Role">
                                  <Select
                                    options={roles}
                                    onChange={(role) => setUserShare({ ...userShare, role: Number(role) })}
                                  />
                                </Form.Item>
                                </Col>
                                <Col>
                                    <Button type="primary" style={{ marginTop: 30 }} onClick={
                                        () => {
                                            //check if the user already exists in the list
                                            const exists = userShares.some(s => s.user_id === userShare.user_id);
                                            if (exists) {
                                                return message.error('User already added');
                                            }
                                            // add user share
                                            if (userShare.user_id && userShare.role && userShare.item_id) {
                                                setUserShares([...userShares, userShare]);
                                            }
                                        }
                                    }>
                                        Add
                                    </Button>
                                </Col>
                            </Row>
                              
                                <Table
                                    dataSource={userShares}
                                    columns={userColumns}
                                    rowKey="user_id"
                                    pagination={false}
                                    size="small"
                                    style={{ marginBottom: 16 }}
                                />
                            </>
                        ),
                    },
                    {
                        key: 'teams',
                        label: 'Teams',
                        children: (
                            <>
                             <Row gutter={8}>
                                <Col span={14}>
                                <Form.Item name="team_id" label="Teams">
                                    <Select
                                        options={
                                            orgTeams.map(team => ({ label: team.name, value: team.id }))
                                        }
                                        placeholder="Choose teams to share with"
                                        // onChange={handleTeamSelect}
                                        onChange={
                                            (value) => {
                                               
                                                setTeamShare({ ...teamShare, team_id: value, item_id: item_id });
                                            }
                                        }
                                        value={teamShare.team_id}
                                    />
                                </Form.Item>
                                       </Col>
                                <Col span={6}>
                                <Form.Item name="role" label="Role">
                                  <Select
                                    options={roles}
                                    onChange={(role) => setTeamShare({ ...teamShare, role: Number(role) })}
                                  />
                                </Form.Item>
                                </Col>
                                <Col>
                                    <Button type="primary" style={{ marginTop: 30 }} onClick={
                                        () => {
                                            //check if the user already exists in the list
                                            const exists = teamShares.some(s => s.team_id === teamShare.team_id);
                                            if (exists) {
                                                return message.error('Team already added');
                                            }
                                            // add team share
                                            if (teamShare.team_id && teamShare.role && teamShare.item_id) {
                                                setTeamShares([...teamShares, teamShare]);
                                            }
                                        }
                                    }>
                                        Add
                                    </Button>
                                </Col>
                            </Row>
                                <Table
                                    dataSource={teamShares}
                                    columns={teamColumns}
                                    rowKey="value"
                                    pagination={false}
                                    size="small"
                                />
                            </>
                        ),
                    },
                ]} />
            </Form>
           
        </Modal>
        </>
    );
};

export default ShareModal;