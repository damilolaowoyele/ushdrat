import React, { useState, useEffect } from 'react';
import {
  Button,
  Switch,
  Table,
  Input,
  Form,
  Modal,
  Row,
  Col,
  notification,
  Alert,
  Typography,
} from 'antd';
import { ColumnProps } from 'antd/es/table';
import {
  CheckOutlined,
  CloseOutlined,
  EditOutlined,
  PlusOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { Team } from '../../types/core';
import { useTranslation } from 'react-i18next';
import crudService from '../../api/crud';
import AccountLayout from '../../components/AccountLayout';
import AppSubMenu from '../../components/AppSubMenu';
import Container from '../../common/Container';

const { Title } = Typography;

const Teams: React.FC = () => {
  const { t } = useTranslation();

  const [teams, setTeams] = useState<Team[]>([]);
  const [visible, setVisible] = useState(false);
  const [form] = Form.useForm();
  const [api, contextHolder] = notification.useNotification();
  const [showError, setShowError] = useState(false);
  const [editVisible, setEditVisible] = useState(false);
  const [showEditError, setShowEditError] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<Team>();

  const [searchTerm, setSearchTerm] = useState('');
  const [filteredTeams, setFilteredTeams] = useState<Team[]>([]);

  const breadcrumbs = [
    { key: "/", title: <a href="/">Home</a> },
    { key: "/account", title: <a href="/account">Account</a> },
    { key: "/account/teams", title: "Teams" },
  ];

  useEffect(() => {
    setFilteredTeams(
      teams.filter(team =>
        team.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }, [teams, searchTerm]);

  const teamService = React.useMemo(() => crudService<Team>('/api/v1/teams'), []);  

  useEffect(() => {
  if (editVisible && selectedTeam) {
    form.setFieldsValue({ name: selectedTeam.name });
  }
}, [editVisible, selectedTeam, form]);


  const openCreateNotification = () => {
    api.open({
      message: t('Team Added'),
      description: t('You have successfully added a new team to your account.'),
      duration: 5,
    });
  };

  const openEditNotification = () => {
    api.open({
      message: t('Team Updated'),
      description: t('The information of the team was updated successfully.'),
      duration: 5,
    });
  };


  const handleCreate = () => {
    setShowError(false);
    form.validateFields().then(values => {
      const team: Team = {
        name: values.name,
      };
      // form.resetFields();
      teamService.create(team)
        .then(response => {
          if (response) {
            setTeams([...teams, response]);
            openCreateNotification();
            setVisible(false);
          }
        })
        .catch(() => {
          setShowError(true);
        });
    });
  };

  const handleEdit = () => {
    setShowEditError(false);
    form.validateFields().then(values => {

      if (!selectedTeam) {
        return;
      }

      selectedTeam.name = values.name;
      selectedTeam.updated_at = selectedTeam.created_at;
      selectedTeam.updated_by = selectedTeam.created_by;

      teamService.update(selectedTeam.id ? selectedTeam.id : 0, selectedTeam)
        .then(response => {
          if (response) {
            setTeams(
              teams.map(tm => {
                if (selectedTeam.id === tm.id) {
                  return {
                    ...tm,
                    ...selectedTeam,
                  };
                }
                return tm;
              }),
            );
            openEditNotification();
            setEditVisible(false);
          }
        })
        .catch(() => {
          setShowEditError(true);
        });
    });
  };

  useEffect(() => {
    // Fetch teams data from API and set it to state
    const fetchTeams = async () => {
      teamService.getAll()
        .then(response => response.items)
        .then(data => {
          setTeams(data);
        });
    };
    fetchTeams();
  }, []);

  const columns: ColumnProps<Team>[] = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      // render: (text: string) => <a>{text}</a>,
      render: (text: string, team: Team) => (
        <Link to={`/teams/${team.id}`}>{text}</Link>
        // <Link to="team">{text}</Link>
      ),
    },
    // {
    //   title: 'Members',
    //   dataIndex: 'members',
    //   key: 'members',
    //   // render: (members: string[]) => members.join(', '),
    // },
    {
      title: 'Active',
      dataIndex: 'active',
      key: 'active',
      align: 'right',
      render: (active: boolean, team: Team) => (
        <Switch
          checked={active}
          checkedChildren={<CheckOutlined />}
          unCheckedChildren={<CloseOutlined />}
          onChange={(checked: boolean) => {
            // Update the team's active status in the state
            teamService.update(team.id ? team.id : 0, { ...team, active: checked }).then(() => {
            team.active = checked;
            setTeams(prevTeams =>
              prevTeams.map(prevTeam =>
                prevTeam.id === team.id
                  ? { ...prevTeam, active: checked }
                  : prevTeam,
              ),
            );
          })
          .catch(() => {
            team.active = !checked;
            setTeams(prevTeams =>
              prevTeams.map(prevTeam =>
                prevTeam.id === team.id
                  ? { ...prevTeam, active: !checked }
                  : prevTeam,
              ),
            );
          });
          }}
        />
      ),
    },

    {
      title: 'Action',
      dataIndex: 'operation',
      key: 'operation',
      align: 'right',
      render: (text, record: Team) => (
        <Button
          size="small"
          onClick={() => {
            setSelectedTeam(record);
            setEditVisible(true);
          }}
        >
          <EditOutlined />
          {t('Edit')}
        </Button>
      ),
    },
  ];

  return (
    <>
    <AppSubMenu customBreadcrumb={breadcrumbs} />
    <Container>
          <AccountLayout selectedKey="teams">
      {contextHolder}
    
            <Row align="middle" justify="space-between" style={{ width: '100%' }}>
                <Col flex="auto">
                   <Title level={3}>Teams</Title>
                </Col>
                <Col>
                    <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => {  setVisible(true); form.resetFields(); }}
                    style={{ marginLeft: 16 }}
                    >
                    New Team
                    </Button>
                </Col>
                </Row>
      <Row>
        <Col span={24}>
          <div style={{ margin: '10px 0' }}>
            <Input
              style={{ borderRadius: 10 }}
              placeholder="Search teams"
              size="large"
              suffix={<SearchOutlined style={{ color: 'rgba(0,0,0,.45)' }} />}
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="main-body">
            <Table
              pagination={{ position: ['bottomCenter'] }}
              dataSource={filteredTeams}
              columns={columns}
              rowKey="id"
            />
          </div>
        </Col>
      </Row>

      <Modal
        open={visible}
        title="Add a New Team"
        okText="Ok"
        onCancel={() => {
          setVisible(false);
        }}
        onOk={handleCreate}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            style={{ borderRadius: 10 }}
            label="Name"
            name="name"
            rules={[
              {
                required: true,
                message: 'Please input the name of the team',
              },
            ]}
          >
            <Input className="input-round" />
          </Form.Item>

          {showError && (
            <Alert
              message={t('Error Creating Team')}
              description={t(
                'There was an error creating the team. Please try again. If the problem persists, please contact support.',
              )}
              type="error"
              style={{ borderRadius: 5 }}
            />
          )}
        </Form>
      </Modal>

      <Modal
        open={editVisible}
        title="Edit Team"
        okText="Update"
        onCancel={() => {
          setEditVisible(false);
        }}
        onOk={handleEdit}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            style={{ borderRadius: 10 }}
            label="Name"
            name="name"
            rules={[
              {
                required: true,
                message: 'Please input the name of the team',
              },
            ]}
          >
            <Input className="input-round" />
          </Form.Item>

          {showEditError && (
            <Alert
              message={t('Error Updating Team Information')}
              description={t(
                'There was an error updating the information of the team. Please try again. If the problem persists, please contact support.',
              )}
              type="error"
              style={{ borderRadius: 5 }}
            />
          )}
        </Form>
      </Modal>
    </AccountLayout>
    </Container>
    </>
  );
};

export default Teams;
