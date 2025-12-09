// @ts-ignore
/* eslint-disable */
import { request } from '@umijs/max';

/** 获取用户列表 GET /api/users */
export async function getUserList(
  params: {
    current?: number;
    pageSize?: number;
    username?: string;
    role?: string;
    status?: number;
  },
  options?: { [key: string]: any },
) {
  return request<{
    success: boolean;
    data: API.UserItem[];
    total: number;
  }>('/api/users', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  });
}

/** 获取单个用户 GET /api/users/:id */
export async function getUser(id: number, options?: { [key: string]: any }) {
  return request<{
    success: boolean;
    data: API.UserItem;
  }>(`/api/users/${id}`, {
    method: 'GET',
    ...(options || {}),
  });
}

/** 创建用户 POST /api/users */
export async function createUser(
  data: {
    username: string;
    password: string;
    nickname?: string;
    email?: string;
    phone?: string;
    role: string;
    status?: number;
  },
  options?: { [key: string]: any },
) {
  return request<{
    success: boolean;
    data: API.UserItem;
  }>('/api/users', {
    method: 'POST',
    data,
    ...(options || {}),
  });
}

/** 更新用户 PUT /api/users/:id */
export async function updateUser(
  id: number,
  data: {
    nickname?: string;
    email?: string;
    phone?: string;
    role?: string;
    status?: number;
  },
  options?: { [key: string]: any },
) {
  return request<{
    success: boolean;
    data: API.UserItem;
  }>(`/api/users/${id}`, {
    method: 'PUT',
    data,
    ...(options || {}),
  });
}

/** 删除用户 DELETE /api/users/:id */
export async function deleteUser(id: number, options?: { [key: string]: any }) {
  return request<{
    success: boolean;
  }>(`/api/users/${id}`, {
    method: 'DELETE',
    ...(options || {}),
  });
}

/** 重置用户密码 PUT /api/users/:id/password */
export async function resetUserPassword(
  id: number,
  data: { password: string },
  options?: { [key: string]: any },
) {
  return request<{
    success: boolean;
  }>(`/api/users/${id}/password`, {
    method: 'PUT',
    data,
    ...(options || {}),
  });
}
