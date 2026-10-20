import React, { useEffect, useState } from "react";
import {
  Button,
  Card,
  Form,
  Input,
  Modal,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  EditOutlined,
  LockOutlined,
  PlusOutlined,
  SearchOutlined,
  UnlockOutlined,
} from "@ant-design/icons";
import { httpApi } from "../../api/http.api";
import AppSubMenu from "../../components/AppSubMenu";
import Container from "../../common/Container";
import crudService from "../../api/crud";

interface UserRole {
  id: number;
  name: string;
}

interface ManagedUser {
  id: number;
  username: string | null;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  locked: boolean;
  roles: UserRole[];
}

interface RoleOption {
  id: number;
  name: string;
}

const Users: React.FC = () => {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [roles, setRoles] = useState<RoleOption[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<ManagedUser | null>(null);
  const [form] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();


  const loadData = async () => {
    setLoading(true);
    try {
      const [usersResponse, rolesResponse] = await Promise.all([
        httpApi.get<{ items: ManagedUser[] }>("/api/v1/users"),
        httpApi.get<{ items: RoleOption[] }>("/api/v1/roles"),
      ]);
      setUsers(usersResponse.data.items);
      setRoles(rolesResponse.data.items);
    } catch {
      messageApi.error("Could not load users and roles");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const openCreate = () => {
    setSelectedUser(null);
    form.resetFields();
    setModalOpen(true);
  };

  const openEdit = (user: ManagedUser) => {
    setSelectedUser(user);
    form.setFieldsValue({
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role_ids: user.roles.map((role) => role.id),
      password: "",
    });
    setModalOpen(true);
  };

  const saveUser = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);

      const payload = {
        ...values,
        role_ids: values.role_ids ?? [],
      };

      if (!payload.password) {
        delete payload.password;
      }

      if (selectedUser) {
        await httpApi.put(
          `/api/v1/users/${selectedUser.id}`,
          payload,
        );
      } else {
        await httpApi.post("/api/v1/admin/users", payload);
      }

      messageApi.success(selectedUser ? "User updated" : "User created");
      setModalOpen(false);
      await loadData();
    } catch (error) {
      if (error && typeof error === "object" && "errorFields" in error) {
        return;
      }
      messageApi.error("Could not save user");
    } finally {
      setSaving(false);
    }
  };

  const setLocked = async (user: ManagedUser, locked: boolean) => {
    try {
      await httpApi.patch(
        `/api/v1/admin/users/${user.id}/lock`,
        { locked },
      );
      messageApi.success(locked ? "User locked" : "User unlocked");
      await loadData();
    } catch {
      messageApi.error("Could not update user access");
    }
  };

  const filteredUsers = users.filter((user) => {
    const query = search.toLowerCase();
    return [
      user.username,
      user.email,
      user.firstName,
      user.lastName,
    ].some((value) => value?.toLowerCase().includes(query));
  });

  const columns: ColumnsType<ManagedUser> = [
    {
      title: "Name",
      key: "name",
      render: (_, user) =>
        [user.firstName, user.lastName].filter(Boolean).join(" ") ||
        user.username ||
        "—",
    },
    { title: "Username", dataIndex: "username", key: "username" },
    { title: "Email", dataIndex: "email", key: "email" },
    {
      title: "Roles",
      key: "roles",
      render: (_, user) =>
        user.roles.map((role) => (
          <Tag key={role.id}>{role.name}</Tag>
        )),
    },
    {
      title: "Access",
      key: "locked",
      render: (_, user) => (
        <Switch
          checked={!user.locked}
          checkedChildren={<UnlockOutlined />}
          unCheckedChildren={<LockOutlined />}
          aria-label={user.locked ? "Unlock user" : "Lock user"}
          onChange={(enabled) => void setLocked(user, !enabled)}
        />
      ),
    },
    {
      title: "Action",
      key: "action",
      render: (_, user) => (
        <Button
          icon={<EditOutlined />}
          onClick={() => openEdit(user)}
          aria-label={`Edit ${user.username ?? user.email ?? "user"}`}
        />
      ),
    },
  ];

  return (
    <>
      {contextHolder}
      <AppSubMenu
        customBreadcrumb={[
          { key: "/", title: <a href="/">Home</a> },
          { key: "/admin/users", title: "User Management" },
        ]}
      />
    
        <Card
          title="Manage all Users"
          extra={
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
              Add user
            </Button>
          }
        >
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="Search name, username, or email"
            value={search}
            size="large"
            onChange={(event) => setSearch(event.target.value)}
            style={{  marginBottom: 16 }}
          />
          <Table
            rowKey="id"
            loading={loading}
            dataSource={filteredUsers}
            columns={columns}
            pagination={{ pageSize: 10 }}
            scroll={{ x: 760 }}
          />
        </Card>


      <Modal
        title={selectedUser ? "Edit user" : "Add user"}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => void saveUser()}
        confirmLoading={saving}
        destroyOnHidden
      >
        <Form form={form} layout="vertical">
          <Form.Item name="firstName" label="First name">
            <Input />
          </Form.Item>
          <Form.Item name="lastName" label="Last name">
            <Input />
          </Form.Item>
          <Form.Item
            name="username"
            label="Username"
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email"
            rules={[{ type: "email", required: true }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="password"
            label={selectedUser ? "New password (optional)" : "Password"}
            rules={selectedUser ? [] : [{ required: true, min: 8 }]}
          >
            <Input.Password autoComplete="new-password" />
          </Form.Item>
          <Form.Item name="role_ids" label="Roles">
            <Select
              mode="multiple"
              options={roles.map((role) => ({
                label: role.name,
                value: role.id,
              }))}
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default Users;