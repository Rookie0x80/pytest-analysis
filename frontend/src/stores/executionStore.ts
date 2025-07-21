import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { Execution, ExecutionCreate, ExecutionBatchCreate, TaskGroupItem } from '../types/execution';
import { QueryFilter } from '../types/common';
import executionService from '../services/executionService';

interface ExecutionStore {
  // 状态
  executions: Execution[];
  currentExecution: Execution | null;
  taskGroups: TaskGroupItem[];
  loading: boolean;
  taskGroupsLoading: boolean;
  total: number;
  taskGroupsTotal: number;
  searchFilter: QueryFilter;
  taskGroupsFilter: QueryFilter;
  
  // Actions
  setExecutions: (executions: Execution[]) => void;
  setCurrentExecution: (execution: Execution | null) => void;
  setTaskGroups: (taskGroups: TaskGroupItem[]) => void;
  setLoading: (loading: boolean) => void;
  setTaskGroupsLoading: (loading: boolean) => void;
  setTotal: (total: number) => void;
  setTaskGroupsTotal: (total: number) => void;
  setSearchFilter: (filter: QueryFilter) => void;
  setTaskGroupsFilter: (filter: QueryFilter) => void;
  
  // 异步操作
  fetchExecutions: (filter?: QueryFilter) => Promise<void>;
  fetchTaskGroups: (filter?: QueryFilter) => Promise<void>;
  fetchExecutionById: (id: number) => Promise<void>;
  fetchExecutionsByCaseId: (caseId: string) => Promise<void>;
  fetchRecentExecutions: (limit?: number) => Promise<void>;
  createExecution: (executionData: ExecutionCreate) => Promise<void>;
  createExecutions: (executionsData: ExecutionCreate[]) => Promise<void>;
  updateExecution: (id: number, updates: Partial<Execution>) => Promise<void>;
  deleteExecution: (id: number) => Promise<void>;
  
  // 重置状态
  reset: () => void;
  resetTaskGroups: () => void;
}

const useExecutionStore = create<ExecutionStore>()(
  devtools(
    (set, get) => ({
      // 初始状态
      executions: [],
      currentExecution: null,
      taskGroups: [],
      loading: false,
      taskGroupsLoading: false,
      total: 0,
      taskGroupsTotal: 0,
      searchFilter: { page: 1, limit: 10 },
      taskGroupsFilter: { page: 1, limit: 10 },
      
      // 同步操作
      setExecutions: (executions) => set({ executions }),
      setCurrentExecution: (execution) => set({ currentExecution: execution }),
      setTaskGroups: (taskGroups) => set({ taskGroups }),
      setLoading: (loading) => set({ loading }),
      setTaskGroupsLoading: (loading) => set({ taskGroupsLoading: loading }),
      setTotal: (total) => set({ total }),
      setTaskGroupsTotal: (total) => set({ taskGroupsTotal: total }),
      setSearchFilter: (filter) => set({ searchFilter: filter }),
      setTaskGroupsFilter: (filter) => set({ taskGroupsFilter: filter }),
      
      // 异步操作
      fetchExecutions: async (filter) => {
        set({ loading: true });
        try {
          const queryFilter = filter || get().searchFilter;
          const response = await executionService.queryExecutions(queryFilter);
          
          if (response.data) {
            set({ 
              executions: response.data.items,
              total: response.data.total,
              searchFilter: queryFilter
            });
          }
        } catch (error) {
          console.error('Failed to fetch executions:', error);
        } finally {
          set({ loading: false });
        }
      },

      fetchTaskGroups: async (filter) => {
        set({ taskGroupsLoading: true });
        try {
          const queryFilter = filter || get().taskGroupsFilter;
          const response = await executionService.queryTaskGroups(queryFilter);
          
          if (response.data) {
            set({ 
              taskGroups: response.data.items,
              taskGroupsTotal: response.data.total,
              taskGroupsFilter: queryFilter
            });
          }
        } catch (error) {
          console.error('Failed to fetch task groups:', error);
        } finally {
          set({ taskGroupsLoading: false });
        }
      },
      
      fetchExecutionById: async (id) => {
        set({ loading: true });
        try {
          const response = await executionService.getExecutionById(id);
          if (response.data) {
            set({ currentExecution: response.data });
          }
        } catch (error) {
          console.error('Failed to fetch execution:', error);
        } finally {
          set({ loading: false });
        }
      },
      
      fetchExecutionsByCaseId: async (caseId) => {
        set({ loading: true });
        try {
          const response = await executionService.getExecutionsByCaseId(caseId);
          if (response.data) {
            set({ 
              executions: response.data.items,
              total: response.data.total
            });
          }
        } catch (error) {
          console.error('Failed to fetch executions by case ID:', error);
        } finally {
          set({ loading: false });
        }
      },
      
      fetchRecentExecutions: async (limit = 10) => {
        set({ loading: true });
        try {
          const response = await executionService.getRecentExecutions(limit);
          if (response.data) {
            set({ 
              executions: response.data.items,
              total: response.data.total
            });
          }
        } catch (error) {
          console.error('Failed to fetch recent executions:', error);
        } finally {
          set({ loading: false });
        }
      },
      
      createExecution: async (executionData) => {
        set({ loading: true });
        try {
          const batchData: ExecutionBatchCreate = { executions: [executionData] };
          await executionService.createExecutions(batchData);
          
          // 重新获取数据
          await get().fetchExecutions();
        } catch (error) {
          console.error('Failed to create execution:', error);
        } finally {
          set({ loading: false });
        }
      },
      
      createExecutions: async (executionsData) => {
        set({ loading: true });
        try {
          const batchData: ExecutionBatchCreate = { executions: executionsData };
          await executionService.createExecutions(batchData);
          
          // 重新获取数据
          await get().fetchExecutions();
        } catch (error) {
          console.error('Failed to create executions:', error);
        } finally {
          set({ loading: false });
        }
      },
      
      updateExecution: async (id, updates) => {
        set({ loading: true });
        try {
          const response = await executionService.updateExecution(id, updates);
          
          if (response.data) {
            // 更新当前执行记录
            const currentExecution = get().currentExecution;
            if (currentExecution && currentExecution.id === id) {
              set({ currentExecution: response.data });
            }
            
            // 更新列表中的执行记录
            const executions = get().executions.map(execution => 
              execution.id === id ? response.data! : execution
            );
            set({ executions });
          }
        } catch (error) {
          console.error('Failed to update execution:', error);
        } finally {
          set({ loading: false });
        }
      },
      
      deleteExecution: async (id) => {
        set({ loading: true });
        try {
          await executionService.deleteExecution(id);
          
          // 从列表中移除
          const executions = get().executions.filter(execution => execution.id !== id);
          set({ executions, total: get().total - 1 });
          
          // 如果删除的是当前执行记录，清空当前执行记录
          const currentExecution = get().currentExecution;
          if (currentExecution && currentExecution.id === id) {
            set({ currentExecution: null });
          }
        } catch (error) {
          console.error('Failed to delete execution:', error);
        } finally {
          set({ loading: false });
        }
      },
      
      reset: () => set({
        executions: [],
        currentExecution: null,
        taskGroups: [],
        loading: false,
        taskGroupsLoading: false,
        total: 0,
        taskGroupsTotal: 0,
        searchFilter: { page: 1, limit: 10 },
        taskGroupsFilter: { page: 1, limit: 10 }
      }),

      resetTaskGroups: () => set({
        taskGroups: [],
        taskGroupsLoading: false,
        taskGroupsTotal: 0,
        taskGroupsFilter: { page: 1, limit: 10 }
      })
    }),
    {
      name: 'execution-store',
    }
  )
);

export default useExecutionStore; 