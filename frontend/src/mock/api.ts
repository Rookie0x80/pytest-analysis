import { PytestCase, PytestCaseBatchCreate } from '../types/pytestCase';
import { Execution, ExecutionBatchCreate, TaskGroupResponse, TaskGroupItem } from '../types/execution';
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

    // 查询任务分组
    queryTaskGroups: async (params: QueryFilter): Promise<ApiResponse<TaskGroupResponse>> => {
      await delay();

      let executions = mockDataGenerator.getExecutions();

      // 应用筛选
      if (params.filter) {
        executions = applyFilters(executions, params.filter);
      }

      // 按 task_name 和 report_url 分组
      const groups = new Map<string, Execution[]>();
      
      executions.forEach(execution => {
        const groupKey = `${execution.task_name}|${execution.report_url || ''}`;
        if (!groups.has(groupKey)) {
          groups.set(groupKey, []);
        }
        groups.get(groupKey)!.push(execution);
      });

      // 计算分组统计信息
      const groupItems: TaskGroupItem[] = Array.from(groups.entries()).map(([groupKey, executions]) => {
        const [task_name, report_url] = groupKey.split('|');
        const case_count = executions.length;
        const failed_count = executions.filter(e => e.status === 'failed').length;
        const success_count = executions.filter(e => e.status === 'passed').length;
        const success_rate = case_count > 0 ? (success_count / case_count) * 100 : 0;
        
        const start_times = executions.map(e => new Date(e.start_time)).sort((a, b) => a.getTime() - b.getTime());
        const end_times = executions.map(e => e.end_time ? new Date(e.end_time) : null).filter(Boolean).sort((a, b) => b!.getTime() - a!.getTime());
        
        return {
          task_name,
          report_url: report_url || undefined,
          case_count,
          start_time: start_times[0].toISOString(),
          end_time: end_times.length > 0 ? end_times[0]!.toISOString() : undefined,
          failed_count,
          success_rate: Math.round(success_rate * 100) / 100
        };
      });

      // 应用排序
      let sortedItems = groupItems;
      if (params.sort) {
        sortedItems = applySorting(groupItems, params.sort);
      } else {
        // 默认按开始时间倒序
        sortedItems = applySorting(groupItems, { start_time: 'desc' });
      }

      // 应用分页
      const result = applyPagination(sortedItems, params.page, params.limit);

      const response: TaskGroupResponse = {
        total: result.total,
        items: result.items
      };

      return createApiResponse(response, 'Task groups query successful');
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

    // 获取执行统计信息
    stats: async (): Promise<ApiResponse<{
      total: number;
      by_status: Record<string, number>;
      success_rate: number;
      avg_duration: number;
      today_count: number;
    }>> => {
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

      return createApiResponse(stats, 'Stats fetched successfully');
    },

    // 计算统计信息 (向后兼容)
    calculateStats: async () => {
      const response = await mockApi.executions.stats();
      return response.data || {
        total: 0,
        by_status: {},
        success_rate: 0,
        avg_duration: 0,
        today_count: 0
      };
    },

    // 获取任务分组统计信息
    taskGroupsStats: async (): Promise<ApiResponse<{
      total_tasks: number;
      total_cases: number;
      avg_success_rate: number;
      failed_tasks: number;
      today_tasks: number;
      avg_duration: number;
    }>> => {
      await delay(100);

      const executions = mockDataGenerator.getExecutions();
      
      // 按 task_name 和 report_url 分组
      const groups = new Map<string, Execution[]>();
      
      executions.forEach(execution => {
        const groupKey = `${execution.task_name}|${execution.report_url || ''}`;
        if (!groups.has(groupKey)) {
          groups.set(groupKey, []);
        }
        groups.get(groupKey)!.push(execution);
      });

      // 计算统计信息
      const groupItems = Array.from(groups.values());
      const totalTasks = groupItems.length;
      const totalCases = executions.length;
      const failedTasks = groupItems.filter(group => 
        group.some(execution => execution.status === 'failed')
      ).length;

      // 计算平均成功率（基于任务级别）
      let avgSuccessRate = 0;
      if (totalTasks > 0) {
        const successRates = groupItems.map(group => {
          const passedCount = group.filter(e => e.status === 'passed').length;
          return (passedCount / group.length) * 100;
        });
        avgSuccessRate = successRates.reduce((sum, rate) => sum + rate, 0) / successRates.length;
      }

      // 今日任务数
      const today = new Date().toISOString().split('T')[0];
      const todayTasks = groupItems.filter(group => 
        group.some(execution => execution.start_time.startsWith(today))
      ).length;

      // 平均任务执行时长（分钟）
      let avgDuration = 0;
      const completedGroups = groupItems.filter(group => 
        group.every(execution => execution.end_time)
      );
      
      if (completedGroups.length > 0) {
        const durations = completedGroups.map(group => {
          const startTimes = group.map(e => new Date(e.start_time).getTime());
          const endTimes = group.map(e => new Date(e.end_time!).getTime());
          const minStart = Math.min(...startTimes);
          const maxEnd = Math.max(...endTimes);
          return (maxEnd - minStart) / 1000; // 秒
        });
        avgDuration = durations.reduce((sum, d) => sum + d, 0) / durations.length;
      }

      const stats = {
        total_tasks: totalTasks,
        total_cases: totalCases,
        avg_success_rate: Math.round(avgSuccessRate * 100) / 100,
        failed_tasks: failedTasks,
        today_tasks: todayTasks,
        avg_duration: Math.round(avgDuration * 100) / 100
      };

      return createApiResponse(stats, 'Task groups stats fetched successfully');
    }
  }
}; 