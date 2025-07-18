import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { PytestCase, PytestCaseCreate, PytestCaseBatchCreate } from '../types/pytestCase';
import { QueryFilter } from '../types/common';
import pytestCaseService from '../services/pytestCaseService';

interface PytestCaseStore {
  // 状态
  cases: PytestCase[];
  currentCase: PytestCase | null;
  loading: boolean;
  total: number;
  searchFilter: QueryFilter;
  
  // Actions
  setCases: (cases: PytestCase[]) => void;
  setCurrentCase: (case_: PytestCase | null) => void;
  setLoading: (loading: boolean) => void;
  setTotal: (total: number) => void;
  setSearchFilter: (filter: QueryFilter) => void;
  
  // 异步操作
  fetchCases: (filter?: QueryFilter) => Promise<void>;
  fetchCaseById: (id: number) => Promise<void>;
  createCase: (caseData: PytestCaseCreate) => Promise<void>;
  createCases: (casesData: PytestCaseCreate[]) => Promise<void>;
  updateCase: (id: number, updates: Partial<PytestCase>) => Promise<void>;
  deleteCase: (id: number) => Promise<void>;
  
  // 重置状态
  reset: () => void;
}

const usePytestCaseStore = create<PytestCaseStore>()(
  devtools(
    (set, get) => ({
      // 初始状态
      cases: [],
      currentCase: null,
      loading: false,
      total: 0,
      searchFilter: { page: 1, limit: 10 },
      
      // 同步操作
      setCases: (cases) => set({ cases }),
      setCurrentCase: (case_) => set({ currentCase: case_ }),
      setLoading: (loading) => set({ loading }),
      setTotal: (total) => set({ total }),
      setSearchFilter: (filter) => set({ searchFilter: filter }),
      
      // 异步操作
      fetchCases: async (filter) => {
        set({ loading: true });
        try {
          const queryFilter = filter || get().searchFilter;
          const response = await pytestCaseService.queryCases(queryFilter);
          
          if (response.data) {
            set({ 
              cases: response.data.items,
              total: response.data.total,
              searchFilter: queryFilter
            });
          }
        } catch (error) {
          console.error('Failed to fetch cases:', error);
        } finally {
          set({ loading: false });
        }
      },
      
      fetchCaseById: async (id) => {
        set({ loading: true });
        try {
          const response = await pytestCaseService.getCaseById(id);
          if (response.data) {
            set({ currentCase: response.data });
          }
        } catch (error) {
          console.error('Failed to fetch case:', error);
        } finally {
          set({ loading: false });
        }
      },
      
      createCase: async (caseData) => {
        set({ loading: true });
        try {
          const batchData: PytestCaseBatchCreate = { cases: [caseData] };
          await pytestCaseService.createCases(batchData);
          
          // 重新获取数据
          await get().fetchCases();
        } catch (error) {
          console.error('Failed to create case:', error);
        } finally {
          set({ loading: false });
        }
      },
      
      createCases: async (casesData) => {
        set({ loading: true });
        try {
          const batchData: PytestCaseBatchCreate = { cases: casesData };
          await pytestCaseService.createCases(batchData);
          
          // 重新获取数据
          await get().fetchCases();
        } catch (error) {
          console.error('Failed to create cases:', error);
        } finally {
          set({ loading: false });
        }
      },
      
      updateCase: async (id, updates) => {
        set({ loading: true });
        try {
          const response = await pytestCaseService.updateCase(id, updates);
          
          if (response.data) {
            // 更新当前用例
            const currentCase = get().currentCase;
            if (currentCase && currentCase.id === id) {
              set({ currentCase: response.data });
            }
            
            // 更新列表中的用例
            const cases = get().cases.map(case_ => 
              case_.id === id ? response.data! : case_
            );
            set({ cases });
          }
        } catch (error) {
          console.error('Failed to update case:', error);
        } finally {
          set({ loading: false });
        }
      },
      
      deleteCase: async (id) => {
        set({ loading: true });
        try {
          await pytestCaseService.deleteCase(id);
          
          // 从列表中移除
          const cases = get().cases.filter(case_ => case_.id !== id);
          set({ cases, total: get().total - 1 });
          
          // 如果删除的是当前用例，清空当前用例
          const currentCase = get().currentCase;
          if (currentCase && currentCase.id === id) {
            set({ currentCase: null });
          }
        } catch (error) {
          console.error('Failed to delete case:', error);
        } finally {
          set({ loading: false });
        }
      },
      
      reset: () => set({
        cases: [],
        currentCase: null,
        loading: false,
        total: 0,
        searchFilter: { page: 1, limit: 10 }
      })
    }),
    {
      name: 'pytest-case-store',
    }
  )
);

export default usePytestCaseStore; 