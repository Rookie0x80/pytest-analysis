import { post } from '../utils/request';
import { 
  PytestCase, 
  PytestCaseBatchCreate,
  CategoryStatsResponse
} from '../types/pytestCase';
import { ApiResponse, QueryFilter, PaginatedResponse, BatchCreateResponse } from '../types/common';
import { config } from '../utils/config';
import { mockApi } from '../mock/api';
import { get } from '../utils/request';

// 测试用例API服务
const pytestCaseService = {
  // 创建测试用例
  createCases: (data: PytestCaseBatchCreate): Promise<ApiResponse<BatchCreateResponse<PytestCase>>> => {
    if (config.useMock) {
      return mockApi.pytestCases.create(data);
    }
    return post('/pytest_cases/create', data);
  },

  // 查询测试用例
  queryCases: (params: QueryFilter): Promise<ApiResponse<PaginatedResponse<PytestCase>>> => {
    if (config.useMock) {
      return mockApi.pytestCases.query(params);
    }
    return post('/pytest_cases/query', params);
  },

  // 获取单个测试用例
  getCaseById: async (id: number): Promise<ApiResponse<PytestCase>> => {
    if (config.useMock) {
      const result = await mockApi.pytestCases.query({ filter: { id } });
      if (result.data && result.data.items.length > 0) {
        return {
          status: 'success',
          data: result.data.items[0]
        };
      } else {
        throw new Error('Case not found');
      }
    }
    return post('/pytest_cases/query', { filter: { id } });
  },

  // 更新测试用例
  updateCase: (id: number, updates: Partial<PytestCase>): Promise<ApiResponse<PytestCase>> => {
    if (config.useMock) {
      return mockApi.pytestCases.update(id, updates);
    }
    return post('/pytest_cases/update', { id, updates });
  },

  // 删除测试用例
  deleteCase: (id: number): Promise<ApiResponse<void>> => {
    if (config.useMock) {
      return mockApi.pytestCases.delete(id);
    }
    return post('/pytest_cases/delete', { id });
  },
  
  // 计算测试用例统计信息
  calculateStats: async (): Promise<{
    total: number;
    by_priority: Record<string, number>;
    by_author: Record<string, number>;
    by_branch: Record<string, number>;
    by_epic: Record<string, number>;
  }> => {
    try {
      if (config.useMock) {
        // 使用mock数据统计
        return await mockApi.pytestCases.calculateStats();
      }
      
      // 获取全部数据
      const response = await post<PaginatedResponse<PytestCase>>('/pytest_cases/query', {});
      const cases = response.data?.items || [];
      const total = response.data?.total || 0;
      
      // 初始化统计对象
      const stats = {
        total: total,
        by_priority: {} as Record<string, number>,
        by_author: {} as Record<string, number>,
        by_branch: {} as Record<string, number>,
        by_epic: {} as Record<string, number>,
      };
      
      // 统计数据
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
    } catch (error) {
      console.error('Failed to calculate case stats:', error);
      return {
        total: 0,
        by_priority: {},
        by_author: {},
        by_branch: {},
        by_epic: {},
      };
    }
  },

  // 获取用例类别统计
  getCategoryStats: async (): Promise<ApiResponse<CategoryStatsResponse>> => {
    if (config.useMock) {
      // TODO: 实现mock数据
      return {
        status: 'success',
        data: {
          total_cases: 0,
          total_epics: 0,
          total_features: 0,
          total_stories: 0,
          epics: []
        }
      };
    }
    return get('/pytest_cases/category_stats');
  }
};

export default pytestCaseService; 