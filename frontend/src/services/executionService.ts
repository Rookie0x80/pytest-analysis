import { post } from '../utils/request';
import { 
  Execution,
  ExecutionBatchCreate,
  TaskGroupResponse
} from '../types/execution';
import { ApiResponse, QueryFilter, PaginatedResponse, BatchCreateResponse } from '../types/common';
import { config } from '../utils/config';
import { mockApi } from '../mock/api';
import { get } from '../utils/request';

// 执行记录API服务
const executionService = {
  // 创建执行记录
  createExecutions: (data: ExecutionBatchCreate): Promise<ApiResponse<BatchCreateResponse<Execution>>> => {
    if (config.useMock) {
      return mockApi.executions.create(data);
    }
    return post('/executions/create', data);
  },

  // 查询执行记录
  queryExecutions: (params: QueryFilter): Promise<ApiResponse<PaginatedResponse<Execution>>> => {
    if (config.useMock) {
      return mockApi.executions.query(params);
    }
    return post('/executions/query', params);
  },

  // 查询任务分组
  queryTaskGroups: (params: QueryFilter): Promise<ApiResponse<TaskGroupResponse>> => {
    if (config.useMock) {
      return mockApi.executions.queryTaskGroups(params);
    }
    return post('/executions/task-groups', params);
  },

  // 获取单个执行记录
  getExecutionById: async (id: number): Promise<ApiResponse<Execution>> => {
    if (config.useMock) {
      const result = await mockApi.executions.query({ filter: { id } });
      if (result.data && result.data.items.length > 0) {
        return {
          status: 'success',
          data: result.data.items[0]
        };
      } else {
        throw new Error('Execution not found');
      }
    }
    return post('/executions/query', { filter: { id } });
  },

  // 更新执行记录
  updateExecution: (id: number, updates: Partial<Execution>): Promise<ApiResponse<Execution>> => {
    if (config.useMock) {
      return mockApi.executions.update(id, updates);
    }
    return post('/executions/update', { id, updates });
  },

  // 删除执行记录
  deleteExecution: (id: number): Promise<ApiResponse<void>> => {
    if (config.useMock) {
      return mockApi.executions.delete(id);
    }
    return post('/executions/delete', { id });
  },

  // 根据用例ID获取执行记录
  getExecutionsByCaseId: (caseId: string): Promise<ApiResponse<PaginatedResponse<Execution>>> => {
    if (config.useMock) {
      return mockApi.executions.query({ filter: { pytest_case_id: caseId } });
    }
    return post('/executions/query', { filter: { pytest_case_id: caseId } });
  },

  // 获取最近的执行记录
  getRecentExecutions: (limit: number = 10): Promise<ApiResponse<PaginatedResponse<Execution>>> => {
    if (config.useMock) {
      return mockApi.executions.getRecent(limit);
    }
    return post('/executions/query', { 
      limit,
      sort: { created_at: 'desc' }
    });
  },

  // 计算执行统计信息
  calculateStats: async (): Promise<{
    total: number;
    by_status: Record<string, number>;
    success_rate: number;
    avg_duration: number;
    today_count: number;
  }> => {
    try {
      if (config.useMock) {
        const result = await mockApi.executions.calculateStats();
        return result || {
          total: 0,
          by_status: {},
          success_rate: 0,
          avg_duration: 0,
          today_count: 0
        };
      }
      
      const response = await get('/executions/stats');
      return response.data || {
        total: 0,
        by_status: {},
        success_rate: 0,
        avg_duration: 0,
        today_count: 0
      };
    } catch (error) {
      console.error('Failed to calculate stats:', error);
      return {
        total: 0,
        by_status: {},
        success_rate: 0,
        avg_duration: 0,
        today_count: 0
      };
    }
  },

  // 获取执行统计信息
  stats: (): Promise<ApiResponse<{
    total: number;
    by_status: Record<string, number>;
    success_rate: number;
    avg_duration: number;
    today_count: number;
  }>> => {
    if (config.useMock) {
      return mockApi.executions.stats();
    }
    return get('/executions/stats');
  },

  // 获取任务分组统计信息
  taskGroupsStats: (): Promise<ApiResponse<{
    total_tasks: number;
    total_cases: number;
    avg_success_rate: number;
    failed_tasks: number;
    today_tasks: number;
    avg_duration: number;
  }>> => {
    if (config.useMock) {
      return mockApi.executions.taskGroupsStats();
    }
    return get('/executions/task-groups/stats');
  }
};

export default executionService; 