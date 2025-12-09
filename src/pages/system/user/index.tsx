import { PlusOutlined } from '@ant-design/icons';
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import { PageContainer, ProTable, ModalForm, ProFormText, ProFormSelect } from '@ant-design/pro-components';
import { App, Button, Popconfirm, Tag, Space } from 'antd';
import React, { useRef, useState } from 'react';
import { getUserList, createUser, updateUser, deleteUser, resetUserPassword } from '@/services/ant-design-pro/user';

const roleOptions = [
  { label: '超级管理员', value: 'admin' },
  { label: '普通管理员', value: 'manager' },
  { label: '普通用户', value: 'user' },
];

const statusOptions = [
  { label: '正常', value: 1 },
  { label: '禁用', value: 0 },
];

const UserList: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const { message } = App.useApp();
  const [createModalOpen, setCreateModalOpen] = useState<boolean>(false);
  const [editModalOpen, setEditModalOpen] = useState<boolean>(false);
  const [resetPwdModalOpen, setResetPwdModalOpen] = useState<boolean>(false);
  const [currentRow, setCurrentRow] = useState<API.UserItem>();

  const handleDelete = async (id: number) => {
    try {
      const res = await deleteUser(id);
      if (res.success) {
        message.success('删除成功');
        actionRef.current?.reload();
      } else {
        message.error('删除失败');
      }
    } catch (error) {
      message.error('删除失败');
    }
  };

  const columns: ProColumns<API.UserItem>[] = [
    {
      title: 'ID',
      dataIndex: 'userid',
      width: 60,
      search: false,
    },
    {
      title: '用户名',
      dataIndex: 'username',
      width: 120,
    },
    {
      title: '昵称',
      dataIndex: 'name',
      width: 120,
      search: false,
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      width: 180,
      search: false,
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      width: 120,
      search: false,
    },
    {
      title: '角色',
      dataIndex: 'access',
      width: 120,
      valueType: 'select',
      fieldProps: {
        options: roleOptions,
      },
      render: (_, record) => {
        const roleMap: Record<string, { color: string; text: string }> = {
          admin: { color: 'red', text: '超级管理员' },
          manager: { color: 'blue', text: '普通管理员' },
          user: { color: 'green', text: '普通用户' },
        };
        const role = roleMap[record.access] || { color: 'default', text: record.access };
        return <Tag color={role.color}>{role.text}</Tag>;
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 80,
      valueType: 'select',
      fieldProps: {
        options: statusOptions,
      },
      render: (_, record) => (
        <Tag color={record.status === 1 ? 'success' : 'error'}>
          {record.status === 1 ? '正常' : '禁用'}
        </Tag>
      ),
    },
    {
      title: '操作',
      valueType: 'option',
      width: 200,
      render: (_, record) => [
        <a
          key="edit"
          onClick={() => {
            setCurrentRow(record);
            setEditModalOpen(true);
          }}
        >
          编辑
        </a>,
        <a
          key="resetPwd"
          onClick={() => {
            setCurrentRow(record);
            setResetPwdModalOpen(true);
          }}
        >
          重置密码
        </a>,
        <Popconfirm
          key="delete"
          title="确定要删除该用户吗？"
          onConfirm={() => handleDelete(record.userid)}
        >
          <a style={{ color: 'red' }}>删除</a>
        </Popconfirm>,
      ],
    },
  ];

  return (
    <PageContainer>
      <ProTable<API.UserItem>
        headerTitle="用户列表"
        actionRef={actionRef}
        rowKey="userid"
        search={{
          labelWidth: 120,
        }}
        toolBarRender={() => [
          <Button
            type="primary"
            key="primary"
            onClick={() => setCreateModalOpen(true)}
          >
            <PlusOutlined /> 新建用户
          </Button>,
        ]}
        request={async (params) => {
          const { current, pageSize, username, access, status } = params;
          const res = await getUserList({
            current,
            pageSize,
            username,
            role: access,
            status,
          });
          return {
            data: res.data || [],
            success: res.success,
            total: res.total || 0,
          };
        }}
        columns={columns}
        pagination={{
          defaultPageSize: 10,
        }}
      />

      {/* 新建用户 */}
      <ModalForm
        title="新建用户"
        width={400}
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        onFinish={async (values) => {
          try {
            const res = await createUser(values as any);
            if (res.success) {
              message.success('创建成功');
              setCreateModalOpen(false);
              actionRef.current?.reload();
              return true;
            }
            message.error('创建失败');
            return false;
          } catch (error) {
            message.error('创建失败');
            return false;
          }
        }}
      >
        <ProFormText
          name="username"
          label="用户名"
          rules={[
            { required: true, message: '请输入用户名' },
            { min: 3, max: 50, message: '用户名长度为3-50个字符' },
          ]}
        />
        <ProFormText.Password
          name="password"
          label="密码"
          rules={[
            { required: true, message: '请输入密码' },
            { min: 6, max: 50, message: '密码长度为6-50个字符' },
          ]}
        />
        <ProFormText name="nickname" label="昵称" />
        <ProFormText name="email" label="邮箱" rules={[{ type: 'email', message: '请输入正确的邮箱格式' }]} />
        <ProFormText name="phone" label="手机号" />
        <ProFormSelect
          name="role"
          label="角色"
          options={roleOptions}
          rules={[{ required: true, message: '请选择角色' }]}
        />
        <ProFormSelect
          name="status"
          label="状态"
          options={statusOptions}
          initialValue={1}
        />
      </ModalForm>

      {/* 编辑用户 */}
      <ModalForm
        title="编辑用户"
        width={400}
        open={editModalOpen}
        onOpenChange={setEditModalOpen}
        initialValues={currentRow}
        modalProps={{
          destroyOnClose: true,
        }}
        onFinish={async (values) => {
          if (!currentRow?.userid) return false;
          try {
            const res = await updateUser(currentRow.userid, {
              nickname: values.nickname,
              email: values.email,
              phone: values.phone,
              role: values.access,
              status: values.status,
            });
            if (res.success) {
              message.success('更新成功');
              setEditModalOpen(false);
              actionRef.current?.reload();
              return true;
            }
            message.error('更新失败');
            return false;
          } catch (error) {
            message.error('更新失败');
            return false;
          }
        }}
      >
        <ProFormText name="username" label="用户名" disabled />
        <ProFormText name="name" label="昵称" />
        <ProFormText name="email" label="邮箱" rules={[{ type: 'email', message: '请输入正确的邮箱格式' }]} />
        <ProFormText name="phone" label="手机号" />
        <ProFormSelect
          name="access"
          label="角色"
          options={roleOptions}
          rules={[{ required: true, message: '请选择角色' }]}
        />
        <ProFormSelect
          name="status"
          label="状态"
          options={statusOptions}
        />
      </ModalForm>

      {/* 重置密码 */}
      <ModalForm
        title="重置密码"
        width={400}
        open={resetPwdModalOpen}
        onOpenChange={setResetPwdModalOpen}
        modalProps={{
          destroyOnClose: true,
        }}
        onFinish={async (values) => {
          if (!currentRow?.userid) return false;
          try {
            const res = await resetUserPassword(currentRow.userid, { password: values.password });
            if (res.success) {
              message.success('密码重置成功');
              setResetPwdModalOpen(false);
              return true;
            }
            message.error('密码重置失败');
            return false;
          } catch (error) {
            message.error('密码重置失败');
            return false;
          }
        }}
      >
        <ProFormText.Password
          name="password"
          label="新密码"
          rules={[
            { required: true, message: '请输入新密码' },
            { min: 6, max: 50, message: '密码长度为6-50个字符' },
          ]}
        />
        <ProFormText.Password
          name="confirmPassword"
          label="确认密码"
          rules={[
            { required: true, message: '请确认密码' },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('password') === value) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error('两次输入的密码不一致'));
              },
            }),
          ]}
        />
      </ModalForm>
    </PageContainer>
  );
};

export default UserList;
