import { post } from '../utils/request';
import { 
  Execution,
  ExecutionBatchCreate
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
        // 使用mock数据统计
        return await mockApi.executions.calculateStats();
      }
      
      // 获取全部数据
      const response = await post<PaginatedResponse<Execution>>('/executions/query', {});
      const executions = response.data?.items || [];
      const total = response.data?.total || 0;
      
      // 获取今天的数据
      const today = new Date().toISOString().split('T')[0];
      const todayExecutions = executions.filter(item => 
        item.created_at && item.created_at.startsWith(today)
      );
      
      // 初始化统计对象
      const stats = {
        total: total,
        by_status: {} as Record<string, number>,
        success_rate: 0,
        avg_duration: 0,
        today_count: todayExecutions.length,
      };
      
      let totalDuration = 0;
      let durationCount = 0;
      let successCount = 0;
      
      // 统计数据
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
    } catch (error) {
      console.error('Failed to calculate execution stats:', error);
      return {
        total: 0,
        by_status: {},
        success_rate: 0,
        avg_duration: 0,
        today_count: 0,
      };
    }
  },

  // 获取统计信息（新接口）
  stats: async (): Promise<{
    total: number;
    by_status: Record<string, number>;
    success_rate: number;
    avg_duration: number;
    today_count: number;
  }> => {
    if (config.useMock) {
      // 使用mock数据统计
      return await mockApi.executions.calculateStats();
    }
    const result = await get('/executions/stats');
    return result.data;
  }
};

export default executionService; 