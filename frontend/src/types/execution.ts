import { BaseModel } from './common';

// 执行记录基础数据
export interface ExecutionBase {
  pytest_case_id: string;
  task_name: string;
  status: string;
  start_time: string;
  end_time?: string;
  duration?: number;
  report_url?: string;
  devops_url?: string;
}

// 执行记录完整数据
export interface Execution extends BaseModel, ExecutionBase {}

// 创建执行记录数据
export interface ExecutionCreate extends ExecutionBase {}

// 更新执行记录数据
export interface ExecutionUpdate {
  id: number;
  updates: Partial<ExecutionBase>;
}

// 删除执行记录数据
export interface ExecutionDelete {
  id: number;
}

// 批量创建执行记录数据
export interface ExecutionBatchCreate {
  executions: ExecutionCreate[];
}

// 任务分组项
export interface TaskGroupItem {
  task_name: string;
  report_url?: string;
  devops_url?: string;
  case_count: number;
  start_time: string;
  end_time?: string;
  failed_count: number;
  success_rate: number;
}

// 任务分组查询响应
export interface TaskGroupResponse {
  total: number;
  items: TaskGroupItem[];
}

// 执行记录筛选条件
export interface ExecutionFilter {
  pytest_case_id?: string;
  task_name?: string;
  status?: string | string[];
  start_time_start?: string;
  start_time_end?: string;
  duration_min?: number;
  duration_max?: number;
}

// 执行记录统计数据
export interface ExecutionStats {
  total: number;
  by_status: Record<string, number>;
  success_rate: number;
  avg_duration: number;
  today_count: number;
  recent_success_rate: number;
}

// 执行状态选项
export const EXECUTION_STATUS_OPTIONS = [
  { label: '通过', value: 'passed', color: '#52c41a' },
  { label: '失败', value: 'failed', color: '#f5222d' },
  { label: '跳过', value: 'skipped', color: '#faad14' },
  { label: '错误', value: 'error', color: '#ff4d4f' },
  { label: '等待', value: 'waiting', color: '#1890ff' },
  { label: '运行中', value: 'running', color: '#13c2c2' }
] as const;

// 获取状态颜色
export const getStatusColor = (status: string): string => {
  const option = EXECUTION_STATUS_OPTIONS.find(opt => opt.value === status);
  return option?.color || '#d9d9d9';
}; 