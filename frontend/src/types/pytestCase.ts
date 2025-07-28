import { BaseModel } from './common';

// 测试用例基础数据
export interface PytestCaseBase {
  branch: string;
  case_id: string;
  priority: string;
  title: string;
  description: string;
  author: string;
  marks: string[];
  epic: string;
  feature: string;
  story: string;
  tp_ids: string[];
  tp_desc: string;
  tp_title: string;
}

// 测试用例完整数据
export interface PytestCase extends BaseModel, PytestCaseBase {}

// 批量创建测试用例
export interface PytestCaseBatchCreate {
  cases: PytestCaseBase[];
}

// Story信息
export interface StoryInfo {
  name: string;
  case_count: number;
}

// Feature信息
export interface FeatureInfo {
  name: string;
  case_count: number;
  stories: StoryInfo[];
}

// Epic信息
export interface EpicInfo {
  name: string;
  case_count: number;
  features: FeatureInfo[];
}

// 类别统计响应
export interface CategoryStatsResponse {
  total_cases: number;
  total_epics: number;
  total_features: number;
  total_stories: number;
  epics: EpicInfo[];
}

// 创建测试用例数据
export interface PytestCaseCreate extends PytestCaseBase {}

// 更新测试用例数据
export interface PytestCaseUpdate {
  id: number;
  updates: Partial<PytestCaseBase>;
}

// 删除测试用例数据
export interface PytestCaseDelete {
  id: number;
}

// 测试用例筛选条件
export interface PytestCaseFilter {
  branch?: string;
  priority?: string;
  author?: string;
  marks?: string[];
  epic?: string;
  feature?: string;
  story?: string;
  keyword?: string;
  created_at_start?: string;
  created_at_end?: string;
}

// 测试用例统计数据
export interface PytestCaseStats {
  total: number;
  by_priority: Record<string, number>;
  by_author: Record<string, number>;
  by_branch: Record<string, number>;
  by_epic: Record<string, number>;
  by_feature: Record<string, number>;
  recent_count: number;
}

// 优先级选项
export const PRIORITY_OPTIONS = [
  { label: 'BVT', value: 'BVT' },
  { label: 'Level1', value: 'Level1' },
  { label: 'Level2', value: 'Level2' }
] as const;

// 常用标签
export const COMMON_MARKS = [
  'smoke',
  'regression',
  'integration',
  'unit',
  'e2e',
  'api',
  'ui',
  'performance'
] as const; 