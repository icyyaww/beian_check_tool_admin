import { PlusOutlined } from '@ant-design/icons';
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import {
  PageContainer,
  ProTable,
  ModalForm,
  ProFormText,
  ProFormSelect,
  ProFormTextArea,
  ProFormDigit,
} from '@ant-design/pro-components';
import { App, Button, Popconfirm, Tag } from 'antd';
import React, { useRef, useState } from 'react';
import {
  getAliveRuleList,
  createAliveRule,
  updateAliveRule,
  deleteAliveRule,
} from '@/services/ant-design-pro/aliveRule';

const fieldOptions = [
  { label: 'body (响应体)', value: 'body' },
  { label: 'header (响应头)', value: 'header' },
  { label: 'title (页面标题)', value: 'title' },
  { label: 'url (URL)', value: 'url' },
];

const aliveResultOptions = [
  { label: '存活', value: 1 },
  { label: '死亡', value: 0 },
];

const statusOptions = [
  { label: '启用', value: 1 },
  { label: '禁用', value: 0 },
];

const AliveRuleList: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const { message } = App.useApp();
  const [createModalOpen, setCreateModalOpen] = useState<boolean>(false);
  const [editModalOpen, setEditModalOpen] = useState<boolean>(false);
  const [currentRow, setCurrentRow] = useState<API.AliveRuleItem>();

  const handleDelete = async (id: number) => {
    try {
      const res = await deleteAliveRule(id);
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

  const columns: ProColumns<API.AliveRuleItem>[] = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 60,
      search: false,
    },
    {
      title: '状态码',
      dataIndex: 'statusCode',
      width: 100,
      render: (_, record) => (
        <Tag color="blue">{record.statusCode || '任意'}</Tag>
      ),
    },
    {
      title: '匹配字段',
      dataIndex: 'field',
      width: 120,
      valueType: 'select',
      fieldProps: {
        options: fieldOptions,
      },
      render: (_, record) => {
        const fieldMap: Record<string, string> = {
          body: '响应体',
          header: '响应头',
          title: '页面标题',
          url: 'URL',
        };
        return <Tag>{fieldMap[record.field] || record.field || '任意'}</Tag>;
      },
    },
    {
      title: '正则表达式',
      dataIndex: 'regex',
      width: 200,
      search: false,
      ellipsis: true,
      render: (_, record) => (
        <code style={{ fontSize: 12 }}>{record.regex || '-'}</code>
      ),
    },
    {
      title: '存活结果',
      dataIndex: 'aliveResult',
      width: 100,
      search: false,
      render: (_, record) => (
        <Tag color={record.aliveResult === 1 ? 'success' : 'error'}>
          {record.aliveResult === 1 ? '存活' : '死亡'}
        </Tag>
      ),
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      width: 80,
      search: false,
      sorter: true,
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
        <Tag color={record.status === 1 ? 'success' : 'default'}>
          {record.status === 1 ? '启用' : '禁用'}
        </Tag>
      ),
    },
    {
      title: '描述',
      dataIndex: 'description',
      width: 200,
      search: false,
      ellipsis: true,
    },
    {
      title: '操作',
      valueType: 'option',
      width: 120,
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
        <Popconfirm
          key="delete"
          title="确定要删除该规则吗？"
          onConfirm={() => handleDelete(record.id)}
        >
          <a style={{ color: 'red' }}>删除</a>
        </Popconfirm>,
      ],
    },
  ];

  return (
    <PageContainer>
      <ProTable<API.AliveRuleItem>
        headerTitle="存活规则列表"
        actionRef={actionRef}
        rowKey="id"
        search={{
          labelWidth: 120,
        }}
        toolBarRender={() => [
          <Button
            type="primary"
            key="primary"
            onClick={() => setCreateModalOpen(true)}
          >
            <PlusOutlined /> 新建规则
          </Button>,
        ]}
        request={async (params) => {
          const { current, pageSize, statusCode, field, status } = params;
          const res = await getAliveRuleList({
            current,
            pageSize,
            statusCode,
            field,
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

      {/* 新建规则 */}
      <ModalForm
        title="新建存活规则"
        width={500}
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        initialValues={{
          aliveResult: 1,
          status: 1,
          priority: 0,
        }}
        onFinish={async (values) => {
          try {
            const res = await createAliveRule(values as any);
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
          name="statusCode"
          label="状态码"
          placeholder="如：200 或 200,301,302"
          tooltip="多个状态码用逗号分隔，留空表示匹配任意状态码"
        />
        <ProFormSelect
          name="field"
          label="匹配字段"
          options={fieldOptions}
          placeholder="选择要匹配的字段"
          tooltip="选择要用正则匹配的内容字段"
        />
        <ProFormTextArea
          name="regex"
          label="正则表达式"
          placeholder="如：备案号|ICP"
          tooltip="用于匹配的正则表达式"
          fieldProps={{
            rows: 2,
          }}
        />
        <ProFormSelect
          name="aliveResult"
          label="存活结果"
          options={aliveResultOptions}
          rules={[{ required: true, message: '请选择存活结果' }]}
          tooltip="当规则匹配时，判定为存活还是死亡"
        />
        <ProFormDigit
          name="priority"
          label="优先级"
          min={0}
          max={9999}
          tooltip="数字越大优先级越高，优先匹配"
        />
        <ProFormSelect
          name="status"
          label="状态"
          options={statusOptions}
        />
        <ProFormTextArea
          name="description"
          label="描述"
          placeholder="规则描述"
          fieldProps={{
            rows: 2,
          }}
        />
      </ModalForm>

      {/* 编辑规则 */}
      <ModalForm
        title="编辑存活规则"
        width={500}
        open={editModalOpen}
        onOpenChange={setEditModalOpen}
        initialValues={currentRow}
        modalProps={{
          destroyOnClose: true,
        }}
        onFinish={async (values) => {
          if (!currentRow?.id) return false;
          try {
            const res = await updateAliveRule(currentRow.id, values as any);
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
        <ProFormText
          name="statusCode"
          label="状态码"
          placeholder="如：200 或 200,301,302"
          tooltip="多个状态码用逗号分隔，留空表示匹配任意状态码"
        />
        <ProFormSelect
          name="field"
          label="匹配字段"
          options={fieldOptions}
          placeholder="选择要匹配的字段"
          tooltip="选择要用正则匹配的内容字段"
        />
        <ProFormTextArea
          name="regex"
          label="正则表达式"
          placeholder="如：备案号|ICP"
          tooltip="用于匹配的正则表达式"
          fieldProps={{
            rows: 2,
          }}
        />
        <ProFormSelect
          name="aliveResult"
          label="存活结果"
          options={aliveResultOptions}
          rules={[{ required: true, message: '请选择存活结果' }]}
          tooltip="当规则匹配时，判定为存活还是死亡"
        />
        <ProFormDigit
          name="priority"
          label="优先级"
          min={0}
          max={9999}
          tooltip="数字越大优先级越高，优先匹配"
        />
        <ProFormSelect
          name="status"
          label="状态"
          options={statusOptions}
        />
        <ProFormTextArea
          name="description"
          label="描述"
          placeholder="规则描述"
          fieldProps={{
            rows: 2,
          }}
        />
      </ModalForm>
    </PageContainer>
  );
};

export default AliveRuleList;
