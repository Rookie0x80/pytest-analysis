import React from 'react';

// 通用响应模型
export interface ApiResponse<T = any> {
  status: 'success' | 'error';
  message?: string;
  data?: T;
}

// 查询过滤器
export interface QueryFilter {
  filter?: Record<string, any>;
  page?: number;
  limit?: number;
  sort?: Record<string, 'asc' | 'desc'>;
}

// 分页响应
export interface PaginatedResponse<T> {
  total: number;
  items: T[];
}

// 批量创建响应
export interface BatchCreateResponse<T> {
  created_count: number;
  failed_count: number;
  created_items: T[];
  failed_items: Array<{
    error: string;
    [key: string]: any;
  }>;
}

// 基础数据模型
export interface BaseModel {
  id: number;
  created_at: string;
  updated_at: string;
}

// 排序选项
export interface SortOption {
  field: string;
  direction: 'asc' | 'desc';
}

// 筛选选项
export interface FilterOption {
  label: string;
  value: string | number;
}

// 表格列定义
export interface TableColumn {
  key: string;
  title: string;
  dataIndex?: string;
  width?: number;
  fixed?: 'left' | 'right';
  sorter?: boolean;
  render?: (value: any, record: any) => React.ReactNode;
}

// 搜索参数
export interface SearchParams {
  keyword?: string;
  filters?: Record<string, any>;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  pageSize?: number;
} 