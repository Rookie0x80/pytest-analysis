import React, { useEffect, useState } from 'react';
import { 
  Typography, 
  Button, 
  Space, 
  Modal, 
  Row,
  Col,
  Input
} from 'antd';
import { 
  EyeOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import SearchFilter from '../../components/Common/SearchFilter';
import DataTable from '../../components/Common/DataTable';
import StatusTag from '../../components/Common/StatusTag';
import CategoryTree from './components/CategoryTree';
import { PytestCase } from '../../types/pytestCase';
import { TableColumn, FilterOption } from '../../types/common';
import usePytestCaseStore from '../../stores/pytestCaseStore';

const { Title } = Typography;

// 分类选择状态
interface CategorySelection {
  epic?: string;
  feature?: string;
  story?: string;
}

const TestCases: React.FC = () => {
  const {
    cases,
    loading,
    total,
    searchFilter,
    fetchCases,
  } = usePytestCaseStore();

  // 当前分类选择状态
  const [categorySelection, setCategorySelection] = useState<CategorySelection>({});
  // 当前搜索条件状态
  const [searchConditions, setSearchConditions] = useState<Record<string, any>>({});
  // 分支筛选状态
  const [branchFilter, setBranchFilter] = useState<string>('develop');
  // 重置触发器
  const [resetTrigger, setResetTrigger] = useState(0);

  useEffect(() => {
    // 初始化时使用默认分支进行搜索
    fetchCases({
      filter: { branch: 'develop' },
      page: 1,
      limit: searchFilter.limit,
    });
  }, [fetchCases]);

  // 搜索字段配置 (移除分支字段)
  const searchFields = [
    {
      key: 'keyword',
      label: '关键词',
      type: 'input' as const,
      placeholder: '搜索用例ID、标题、作者',
    },
    {
      key: 'priority',
      label: '优先级',
      type: 'select' as const,
      options: [
        { label: 'BVT', value: 'BVT' },
        { label: 'Level1', value: 'Level1' },
        { label: 'Level2', value: 'Level2' },
      ] as FilterOption[],
    },
    {
      key: 'created_date',
      label: '创建时间',
      type: 'dateRange' as const,
    },
  ];

  // 表格列配置
  const columns: TableColumn[] = [
    {
      key: 'priority',
      title: '优先级',
      dataIndex: 'priority',
      width: 100,
      render: (priority: string) => (
        <StatusTag status={priority} type="priority" />
      ),
    },
    {
      key: 'epic',
      title: '一级分类',
      dataIndex: 'epic',
      width: 100,
    },
    {
      key: 'feature',
      title: '二级分类',
      dataIndex: 'feature',
      width: 100,
    },
    {
      key: 'title',
      title: '标题',
      dataIndex: 'title',
      width: 300,
    },
    {
      key: 'tp_ids',
      title: 'TP平台用例ID',
      dataIndex: 'tp_ids',
      width: 120,
      render: (tp_ids: string[]) => {
        if (!tp_ids || tp_ids.length === 0) {
          return <span style={{ color: '#999' }}>-</span>;
        }
        return (
          <Button
            type="link"
            size="small"
            onClick={() => handleViewTpIds(tp_ids)}
            style={{ padding: 0, height: 'auto' }}
          >
            {tp_ids.length} 个
          </Button>
        );
      },
    },
    {
      key: 'case_id',
      title: 'pytest用例ID',
      dataIndex: 'case_id',
      width: 200,
      render: (text: string) => (
        <span style={{ fontFamily: 'monospace', fontSize: '12px' }}>
          {text}
        </span>
      ),
    },
    {
      key: 'author',
      title: '作者',
      dataIndex: 'author',
      width: 120,
    },
    {
      key: 'branch',
      title: '代码分支',
      dataIndex: 'branch',
      width: 100,
    },
    {
      key: 'actions',
      title: '操作',
      fixed: 'right',
      width: 150,
      render: (_: any, record: PytestCase) => (
        <Space size="small">
          <Button
            type="text"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleView(record)}
          >
            查看
          </Button>
        </Space>
      ),
    },
  ];

  // 合并筛选条件 (包含分支筛选)
  const mergeFilters = (categoryFilter: CategorySelection, searchFilter: Record<string, any>, branch: string): Record<string, any> => {
    const mergedFilter: Record<string, any> = { ...searchFilter };
    
    // 添加分支筛选
    if (branch) {
      mergedFilter.branch = branch;
    }
    
    if (categoryFilter.epic) {
      mergedFilter.epic = categoryFilter.epic;
    }
    if (categoryFilter.feature) {
      mergedFilter.feature = categoryFilter.feature;
    }
    if (categoryFilter.story) {
      mergedFilter.story = categoryFilter.story;
    }
    
    return mergedFilter;
  };

  // 执行查询
  const executeSearch = (categoryFilter: CategorySelection, searchFilter: Record<string, any>, branch: string = branchFilter) => {
    const filter = mergeFilters(categoryFilter, searchFilter, branch);
    
    fetchCases({
      filter,
      page: 1,
      limit: searchFilter.limit,
    });
  };

  // 处理分类选择
  const handleCategorySelect = (epic?: string, feature?: string, story?: string) => {
    const newCategorySelection: CategorySelection = {};
    
    if (epic) {
      newCategorySelection.epic = epic;
    }
    if (feature) {
      newCategorySelection.feature = feature;
    }
    if (story) {
      newCategorySelection.story = story;
    }

    setCategorySelection(newCategorySelection);
    executeSearch(newCategorySelection, searchConditions, branchFilter);
  };

  // 搜索处理
  const handleSearch = (values: Record<string, any>) => {
    const newSearchConditions: Record<string, any> = {};
    
    // 处理关键词搜索
    if (values.keyword) {
      newSearchConditions.keyword = values.keyword;
    }
    
    // 处理其他筛选条件
    Object.keys(values).forEach(key => {
      if (key !== 'keyword' && values[key]) {
        newSearchConditions[key] = values[key];
      }
    });

    setSearchConditions(newSearchConditions);
    executeSearch(categorySelection, newSearchConditions, branchFilter);
  };

  // 处理分支筛选变化
  const handleBranchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newBranch = e.target.value;
    setBranchFilter(newBranch);
    executeSearch(categorySelection, searchConditions, newBranch);
  };

  // 重置搜索条件（保留分类选择和分支筛选）
  const handleResetSearch = () => {
    setSearchConditions({});
    executeSearch(categorySelection, {}, branchFilter);
  };

  // 完全重置（清除所有条件，分支重置为develop）
  const handleResetAll = () => {
    setCategorySelection({});
    setSearchConditions({});
    setBranchFilter('develop');
    setResetTrigger(prev => prev + 1); // 触发CategoryTree重置
    fetchCases({
      filter: { branch: 'develop' },
      page: 1,
      limit: searchFilter.limit,
    });
  };

  // 分页处理
  const handlePageChange = (page: number, pageSize: number) => {
    const filter = mergeFilters(categorySelection, searchConditions, branchFilter);
    
    fetchCases({
      filter,
      page,
      limit: pageSize,
    });
  };

  // 查看TP平台用例ID列表
  const handleViewTpIds = (tp_ids: string[]) => {
    Modal.info({
      title: 'TP平台用例ID列表',
      width: 600,
      content: (
        <div style={{ marginTop: 16 }}>
          <div style={{ marginBottom: 8 }}>
            <strong>总数：</strong>{tp_ids.length} 个
          </div>
          <div style={{ marginBottom: 8 }}>
            <strong>ID列表：</strong>
          </div>
          <div 
            style={{ 
              maxHeight: 300, 
              overflow: 'auto', 
              border: '1px solid #d9d9d9',
              borderRadius: 4,
              padding: 8,
              backgroundColor: '#fafafa'
            }}
          >
            {tp_ids.map((id, index) => (
              <div 
                key={index} 
                style={{ 
                  fontFamily: 'monospace', 
                  fontSize: '12px',
                  padding: '2px 0',
                  borderBottom: index < tp_ids.length - 1 ? '1px solid #e8e8e8' : 'none'
                }}
              >
                {id}
              </div>
            ))}
          </div>
        </div>
      ),
    });
  };

  // 查看用例
  const handleView = (record: PytestCase) => {
    Modal.info({
      title: `用例详情 - ${record.case_id}`,
      width: 800,
      content: (
        <div style={{ marginTop: 16 }}>
          <div style={{ marginBottom: 8 }}>
            <strong>标题：</strong>{record.title}
          </div>
          <div style={{ marginBottom: 8 }}>
            <strong>描述：</strong>{record.description}
          </div>
          <div style={{ marginBottom: 8 }}>
            <strong>作者：</strong>{record.author}
          </div>
          <div style={{ marginBottom: 8 }}>
            <strong>优先级：</strong>
            <StatusTag status={record.priority} type="priority" />
          </div>
          <div style={{ marginBottom: 8 }}>
            <strong>分支：</strong>{record.branch}
          </div>
          <div style={{ marginBottom: 8 }}>
            <strong>分类：</strong>{record.epic} / {record.feature} / {record.story}
          </div>
          <div style={{ marginBottom: 8 }}>
            <strong>标签：</strong>
            <Space wrap>
              {record.marks?.map(mark => (
                <StatusTag 
                  key={mark} 
                  status={mark} 
                  type="custom" 
                  customColor="#108ee9"
                  customText={mark}
                />
              ))}
            </Space>
          </div>
          <div style={{ marginBottom: 8 }}>
            <strong>TP平台ID：</strong>
            {record.tp_ids && record.tp_ids.length > 0 ? (
              <Button
                type="link"
                size="small"
                onClick={() => handleViewTpIds(record.tp_ids || [])}
                style={{ padding: 0, height: 'auto' }}
              >
                {record.tp_ids.length} 个，点击查看
              </Button>
            ) : '-'}
          </div>
          <div style={{ marginBottom: 8 }}>
            <strong>TP标题：</strong>{record.tp_title}
          </div>
          <div>
            <strong>TP描述：</strong>{record.tp_desc}
          </div>
        </div>
      ),
    });
  };

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', padding: '24px' }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: 16,
        flexShrink: 0
      }}>
        <Title level={2} style={{ margin: 0 }}>测试用例</Title>
        <Button 
          icon={<ReloadOutlined />}
          onClick={handleResetAll}
          type="default"
        >
          重置所有筛选
        </Button>
      </div>

      {/* 分支筛选区域 */}
      <div style={{ marginBottom: 16, flexShrink: 0 }}>
        <Space align="center">
          <span style={{ fontSize: '14px', color: '#666' }}>分支：</span>
          <Input
            value={branchFilter}
            onChange={handleBranchChange}
            placeholder="输入分支名称"
            style={{ width: 200 }}
            allowClear
          />
        </Space>
      </div>

      <Row gutter={16} style={{ height: 0, flex: 1 }}>
        {/* 左侧分类树 */}
        <Col span={4}>
          <CategoryTree 
            onSelect={handleCategorySelect}
            loading={loading}
            resetTrigger={resetTrigger}
          />
        </Col>
        
        {/* 右侧表格区域 */}
        <Col span={20}>
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            {/* 搜索筛选区域 */}
            <div style={{ marginBottom: 16 }}>
              <SearchFilter
                fields={searchFields}
                onSearch={handleSearch}
                onReset={handleResetSearch}
                loading={loading}
              />
            </div>

            {/* 数据表格 */}
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <DataTable
                columns={columns}
                data={cases}
                loading={loading}
                total={total}
                current={searchFilter.page}
                pageSize={searchFilter.limit}
                onPageChange={handlePageChange}
                style={{ height: '100%' }}
              />
            </div>
          </div>
        </Col>
      </Row>
    </div>
  );
};

export default TestCases; 