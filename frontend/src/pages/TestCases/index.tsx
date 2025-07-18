import React, { useEffect, useState } from 'react';
import { 
  Typography, 
  Button, 
  Space, 
  Modal, 
  message,
  Popconfirm 
} from 'antd';
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined,
  EyeOutlined 
} from '@ant-design/icons';
import SearchFilter from '../../components/Common/SearchFilter';
import DataTable from '../../components/Common/DataTable';
import StatusTag from '../../components/Common/StatusTag';
import { PytestCase } from '../../types/pytestCase';
import { TableColumn, FilterOption } from '../../types/common';
import usePytestCaseStore from '../../stores/pytestCaseStore';
import dayjs from 'dayjs';

const { Title } = Typography;

const TestCases: React.FC = () => {
  const {
    cases,
    loading,
    total,
    searchFilter,
    fetchCases,
    deleteCase
  } = usePytestCaseStore();

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);

  useEffect(() => {
    fetchCases();
  }, [fetchCases]);

  // 搜索字段配置
  const searchFields = [
    {
      key: 'keyword',
      label: '关键词',
      type: 'input' as const,
      placeholder: '搜索用例ID、标题、作者',
    },
    {
      key: 'branch',
      label: '分支',
      type: 'select' as const,
      options: [
        { label: 'main', value: 'main' },
        { label: 'develop', value: 'develop' },
        { label: 'release', value: 'release' },
      ] as FilterOption[],
    },
    {
      key: 'priority',
      label: '优先级',
      type: 'select' as const,
      options: [
        { label: '高', value: 'high' },
        { label: '中', value: 'medium' },
        { label: '低', value: 'low' },
      ] as FilterOption[],
    },
    {
      key: 'author',
      label: '作者',
      type: 'input' as const,
      placeholder: '输入作者名称',
    },
    {
      key: 'epic',
      label: 'Epic',
      type: 'input' as const,
      placeholder: '输入Epic名称',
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
      key: 'case_id',
      title: '用例ID',
      dataIndex: 'case_id',
      width: 200,
      render: (text: string) => (
        <span style={{ fontFamily: 'monospace', fontSize: '12px' }}>
          {text}
        </span>
      ),
    },
    {
      key: 'title',
      title: '标题',
      dataIndex: 'title',
      width: 300,
    },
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
      key: 'author',
      title: '作者',
      dataIndex: 'author',
      width: 120,
    },
    {
      key: 'branch',
      title: '分支',
      dataIndex: 'branch',
      width: 100,
    },
    {
      key: 'epic',
      title: 'Epic',
      dataIndex: 'epic',
      width: 150,
    },
    {
      key: 'marks',
      title: '标签',
      dataIndex: 'marks',
      width: 200,
      render: (marks: string[]) => (
        <Space size={4} wrap>
          {marks?.slice(0, 3).map(mark => (
            <StatusTag 
              key={mark} 
              status={mark} 
              type="custom" 
              customColor="#108ee9"
              customText={mark}
            />
          ))}
          {marks?.length > 3 && (
            <span style={{ color: '#999', fontSize: '12px' }}>
              +{marks.length - 3}
            </span>
          )}
        </Space>
      ),
    },
    {
      key: 'created_at',
      title: '创建时间',
      dataIndex: 'created_at',
      width: 180,
      render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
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
          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确认删除"
            description="确定要删除这个测试用例吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button
              type="text"
              size="small"
              danger
              icon={<DeleteOutlined />}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // 搜索处理
  const handleSearch = (values: Record<string, any>) => {
    const filter: Record<string, any> = {};
    
    // 处理关键词搜索
    if (values.keyword) {
      filter.keyword = values.keyword;
    }
    
    // 处理其他筛选条件
    Object.keys(values).forEach(key => {
      if (key !== 'keyword' && values[key]) {
        filter[key] = values[key];
      }
    });

    fetchCases({
      filter,
      page: 1,
      limit: searchFilter.limit,
    });
  };

  // 重置搜索
  const handleReset = () => {
    fetchCases({
      page: 1,
      limit: searchFilter.limit,
    });
  };

  // 分页处理
  const handlePageChange = (page: number, pageSize: number) => {
    fetchCases({
      ...searchFilter,
      page,
      limit: pageSize,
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
            <strong>TP平台ID：</strong>{record.tp_ids?.join(', ')}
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

  // 编辑用例
  const handleEdit = (_record: PytestCase) => {
    message.info('编辑功能开发中...');
  };

  // 删除用例
  const handleDelete = async (id: number) => {
    try {
      await deleteCase(id);
      message.success('删除成功');
    } catch (error) {
      message.error('删除失败');
    }
  };

  // 新建用例
  const handleCreate = () => {
    message.info('新建功能开发中...');
  };

  // 批量删除
  const handleBatchDelete = () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请选择要删除的用例');
      return;
    }
    message.info('批量删除功能开发中...');
  };

  return (
    <div>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: 24 
      }}>
        <Title level={2}>测试用例</Title>
        <Space>
          {selectedRowKeys.length > 0 && (
            <Button 
              danger 
              onClick={handleBatchDelete}
            >
              批量删除 ({selectedRowKeys.length})
            </Button>
          )}
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            onClick={handleCreate}
          >
            新建用例
          </Button>
        </Space>
      </div>

      {/* 搜索筛选区域 */}
      <SearchFilter
        fields={searchFields}
        onSearch={handleSearch}
        onReset={handleReset}
        loading={loading}
      />

      {/* 数据表格 */}
      <DataTable
        columns={columns}
        data={cases}
        loading={loading}
        total={total}
        current={searchFilter.page}
        pageSize={searchFilter.limit}
        onPageChange={handlePageChange}
        rowSelection={{
          selectedRowKeys,
          onChange: setSelectedRowKeys,
        }}
        style={{ marginTop: 16 }}
      />
    </div>
  );
};

export default TestCases; 