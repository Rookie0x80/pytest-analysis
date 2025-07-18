import { PytestCase, PytestCaseBatchCreate } from '../types/pytestCase';
import { Execution, ExecutionBatchCreate } from '../types/execution';
import { ApiResponse, QueryFilter, PaginatedResponse, BatchCreateResponse } from '../types/common';
import { mockDataGenerator } from './data';

// 模拟网络延迟
const delay = (ms: number = 300) => new Promise(resolve => setTimeout(resolve, ms));

// 模拟API响应
const createApiResponse = <T>(data: T, message?: string): ApiResponse<T> => ({
  status: 'success',
  message,
  data,
});

// 过滤和分页工具函数
const applyFilters = <T extends Record<string, any>>(
  data: T[], 
  filter: Record<string, any>
): T[] => {
  if (!filter || Object.keys(filter).length === 0) {
    return data;
  }

  return data.filter(item => {
    return Object.entries(filter).every(([key, value]) => {
      if (value === undefined || value === null || value === '') {
        return true;
      }

      // 处理关键词搜索
      if (key === 'keyword') {
        const searchFields = ['case_id', 'title', 'author', 'description'];
        return searchFields.some(field => 
          item[field]?.toString().toLowerCase().includes(value.toString().toLowerCase())
        );
      }

      // 处理数组字段
      if (Array.isArray(item[key])) {
        if (Array.isArray(value)) {
          return value.some(v => item[key].includes(v));
        }
        return item[key].includes(value);
      }

      // 处理时间范围
      if (key.endsWith('_start')) {
        const fieldName = key.replace('_start', '');
        const itemDate = new Date(item[fieldName]);
        const filterDate = new Date(value);
        return itemDate >= filterDate;
      }

      if (key.endsWith('_end')) {
        const fieldName = key.replace('_end', '');
        const itemDate = new Date(item[fieldName]);
        const filterDate = new Date(value);
        filterDate.setHours(23, 59, 59, 999); // 设置为当天结束
        return itemDate <= filterDate;
      }

      // 处理数值范围
      if (key.endsWith('_min')) {
        const fieldName = key.replace('_min', '');
        return item[fieldName] >= value;
      }

      if (key.endsWith('_max')) {
        const fieldName = key.replace('_max', '');
        return item[fieldName] <= value;
      }

      // 普通字段匹配
      return item[key]?.toString().toLowerCase().includes(value.toString().toLowerCase());
    });
  });
};

const applySorting = <T extends Record<string, any>>(
  data: T[], 
  sort: Record<string, 'asc' | 'desc'>
): T[] => {
  if (!sort || Object.keys(sort).length === 0) {
    return data;
  }

  return [...data].sort((a, b) => {
    for (const [field, direction] of Object.entries(sort)) {
      const aValue = a[field];
      const bValue = b[field];

      if (aValue === bValue) continue;

      const comparison = aValue > bValue ? 1 : -1;
      return direction === 'desc' ? -comparison : comparison;
    }
    return 0;
  });
};

const applyPagination = <T>(
  data: T[],
  page: number = 1,
  limit: number = 10
): { items: T[]; total: number } => {
  const total = data.length;
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const items = data.slice(startIndex, endIndex);

  return { items, total };
};

// Mock API 服务
export const mockApi = {
  // 测试用例相关API
  pytestCases: {
    create: async (data: PytestCaseBatchCreate): Promise<ApiResponse<BatchCreateResponse<PytestCase>>> => {
      await delay();
      
      const createdItems: PytestCase[] = [];
      const failedItems: any[] = [];

      data.cases.forEach(caseData => {
        try {
          // 检查用例ID是否已存在
          const existing = mockDataGenerator.getCases().find(c => c.case_id === caseData.case_id);
          if (existing) {
            failedItems.push({
              case_id: caseData.case_id,
              error: 'Case already exists'
            });
            return;
          }

          const newCase = mockDataGenerator.addCase(caseData);
          createdItems.push(newCase);
        } catch (error) {
          failedItems.push({
            case_id: caseData.case_id,
            error: 'Failed to create case'
          });
        }
      });

      const response: BatchCreateResponse<PytestCase> = {
        created_count: createdItems.length,
        failed_count: failedItems.length,
        created_items: createdItems,
        failed_items: failedItems
      };

      const message = failedItems.length > 0 
        ? `${createdItems.length} cases created, ${failedItems.length} failed`
        : `${createdItems.length} cases created successfully`;

      return createApiResponse(response, message);
    },

    query: async (params: QueryFilter): Promise<ApiResponse<PaginatedResponse<PytestCase>>> => {
      await delay();

      let data = mockDataGenerator.getCases();

      // 应用筛选
      if (params.filter) {
        data = applyFilters(data, params.filter);
      }

      // 应用排序
      if (params.sort) {
        data = applySorting(data, params.sort);
      }

      // 应用分页
      const result = applyPagination(data, params.page, params.limit);

      return createApiResponse(result, 'Query successful');
    },

    update: async (id: number, updates: Partial<PytestCase>): Promise<ApiResponse<PytestCase>> => {
      await delay();

      const updatedCase = mockDataGenerator.updateCase(id, updates);
      if (!updatedCase) {
        throw new Error('Case not found');
      }

      return createApiResponse(updatedCase, 'Case updated');
    },

    delete: async (id: number): Promise<ApiResponse<void>> => {
      await delay();

      const success = mockDataGenerator.deleteCase(id);
      if (!success) {
        throw new Error('Case not found');
      }

      return createApiResponse(undefined, 'Case deleted');
    },

    // 计算统计信息
    calculateStats: async () => {
      await delay(100);

      const cases = mockDataGenerator.getCases();
      const stats = {
        total: cases.length,
        by_priority: {} as Record<string, number>,
        by_author: {} as Record<string, number>,
        by_branch: {} as Record<string, number>,
        by_epic: {} as Record<string, number>,
      };

      cases.forEach(item => {
        // 按优先级统计
        if (item.priority) {
          stats.by_priority[item.priority] = (stats.by_priority[item.priority] || 0) + 1;
        }

        // 按作者统计
        if (item.author) {
          stats.by_author[item.author] = (stats.by_author[item.author] || 0) + 1;
        }

        // 按分支统计
        if (item.branch) {
          stats.by_branch[item.branch] = (stats.by_branch[item.branch] || 0) + 1;
        }

        // 按Epic统计
        if (item.epic) {
          stats.by_epic[item.epic] = (stats.by_epic[item.epic] || 0) + 1;
        }
      });

      return stats;
    }
  },

  // 执行记录相关API
  executions: {
    create: async (data: ExecutionBatchCreate): Promise<ApiResponse<BatchCreateResponse<Execution>>> => {
      await delay();
      
      const createdItems: Execution[] = [];
      const failedItems: any[] = [];

      data.executions.forEach(executionData => {
        try {
          const newExecution = mockDataGenerator.addExecution(executionData);
          createdItems.push(newExecution);
        } catch (error) {
          failedItems.push({
            pytest_case_id: executionData.pytest_case_id,
            error: 'Failed to create execution'
          });
        }
      });

      const response: BatchCreateResponse<Execution> = {
        created_count: createdItems.length,
        failed_count: failedItems.length,
        created_items: createdItems,
        failed_items: failedItems
      };

      const message = failedItems.length > 0 
        ? `${createdItems.length} executions created, ${failedItems.length} failed`
        : `${createdItems.length} executions created successfully`;

      return createApiResponse(response, message);
    },

    query: async (params: QueryFilter): Promise<ApiResponse<PaginatedResponse<Execution>>> => {
      await delay();

      let data = mockDataGenerator.getExecutions();

      // 应用筛选
      if (params.filter) {
        data = applyFilters(data, params.filter);
      }

      // 应用排序
      if (params.sort) {
        data = applySorting(data, params.sort);
      } else {
        // 默认按创建时间倒序
        data = applySorting(data, { created_at: 'desc' });
      }

      // 应用分页
      const result = applyPagination(data, params.page, params.limit);

      return createApiResponse(result, 'Query successful');
    },

    update: async (id: number, updates: Partial<Execution>): Promise<ApiResponse<Execution>> => {
      await delay();

      const updatedExecution = mockDataGenerator.updateExecution(id, updates);
      if (!updatedExecution) {
        throw new Error('Execution not found');
      }

      return createApiResponse(updatedExecution, 'Execution updated');
    },

    delete: async (id: number): Promise<ApiResponse<void>> => {
      await delay();

      const success = mockDataGenerator.deleteExecution(id);
      if (!success) {
        throw new Error('Execution not found');
      }

      return createApiResponse(undefined, 'Execution deleted');
    },

    // 获取最近执行记录
    getRecent: async (limit: number = 10): Promise<ApiResponse<PaginatedResponse<Execution>>> => {
      await delay();

      const data = mockDataGenerator.getExecutions().slice(0, limit);
      const result = { items: data, total: data.length };

      return createApiResponse(result, 'Query successful');
    },

    // 计算统计信息
    calculateStats: async () => {
      await delay(100);

      const executions = mockDataGenerator.getExecutions();
      const today = new Date().toISOString().split('T')[0];
      const todayExecutions = executions.filter(item => 
        item.created_at && item.created_at.startsWith(today)
      );

      const stats = {
        total: executions.length,
        by_status: {} as Record<string, number>,
        success_rate: 0,
        avg_duration: 0,
        today_count: todayExecutions.length,
      };

      let totalDuration = 0;
      let durationCount = 0;
      let successCount = 0;

      executions.forEach(item => {
        // 按状态统计
        if (item.status) {
          stats.by_status[item.status] = (stats.by_status[item.status] || 0) + 1;
        }

        // 成功率计算
        if (item.status === 'passed') {
          successCount++;
        }

        // 平均耗时计算
        if (item.duration && item.duration > 0) {
          totalDuration += item.duration;
          durationCount++;
        }
      });

      // 计算成功率
      if (executions.length > 0) {
        stats.success_rate = (successCount / executions.length) * 100;
      }

      // 计算平均耗时
      if (durationCount > 0) {
        stats.avg_duration = totalDuration / durationCount;
      }

      return stats;
    }
  }
}; 