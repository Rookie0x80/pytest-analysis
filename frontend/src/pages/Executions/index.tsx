import React, { useEffect, useState } from 'react';
import { 
  Typography, 
  Button, 
  Space, 
  Modal, 
  message,
  Statistic,
  Row,
  Col,
  Card,
  Popconfirm 
} from 'antd';
import { 
  DeleteOutlined,
  EyeOutlined,
  LinkOutlined,
  ReloadOutlined 
} from '@ant-design/icons';
import SearchFilter from '../../components/Common/SearchFilter';
import DataTable from '../../components/Common/DataTable';
import StatusTag from '../../components/Common/StatusTag';
import { Execution } from '../../types/execution';
import { TableColumn, FilterOption } from '../../types/common';
import useExecutionStore from '../../stores/executionStore';
import executionService from '../../services/executionService';
import dayjs from 'dayjs';

const { Title } = Typography;

const Executions: React.FC = () => {
  const {
    executions,
    loading,
    total,
    searchFilter,
    fetchExecutions,
    deleteExecution
  } = useExecutionStore();

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    by_status: {} as Record<string, number>,
    success_rate: 0,
    avg_duration: 0,
    today_count: 0,
  });

  useEffect(() => {
    fetchExecutions();
    loadStats();
  }, [fetchExecutions]);

  // 加载统计数据
  const loadStats = async () => {
    try {
      const statsData = await executionService.stats();
      setStats(statsData);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  // 搜索字段配置
  const searchFields = [
    {
      key: 'pytest_case_id',
      label: '用例ID',
      type: 'input' as const,
      placeholder: '搜索用例ID',
    },
    {
      key: 'status',
      label: '执行状态',
      type: 'select' as const,
      options: [
        { label: '通过', value: 'passed' },
        { label: '失败', value: 'failed' },
        { label: '跳过', value: 'skipped' },
        { label: '错误', value: 'error' },
        { label: '等待', value: 'waiting' },
        { label: '运行中', value: 'running' },
      ] as FilterOption[],
    },
    {
      key: 'duration_range',
      label: '执行时长(秒)',
      type: 'input' as const,
      placeholder: '如: 10-60',
    },
    {
      key: 'date_range',
      label: '执行时间',
      type: 'dateRange' as const,
    },
  ];

  // 表格列配置
  const columns: TableColumn[] = [
    {
      key: 'pytest_case_id',
      title: '用例ID',
      dataIndex: 'pytest_case_id',
      width: 300,
      render: (text: string) => (
        <span style={{ fontFamily: 'monospace', fontSize: '12px' }}>
          {text}
        </span>
      ),
    },
    {
      key: 'status',
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: string) => (
        <StatusTag status={status} type="execution" />
      ),
    },
    {
      key: 'start_time',
      title: '开始时间',
      dataIndex: 'start_time',
      width: 180,
      render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      key: 'end_time',
      title: '结束时间',
      dataIndex: 'end_time',
      width: 180,
      render: (time: string) => time ? dayjs(time).format('YYYY-MM-DD HH:mm:ss') : '-',
    },
    {
      key: 'duration',
      title: '执行时长',
      dataIndex: 'duration',
      width: 120,
      render: (duration: number) => {
        if (!duration) return '-';
        if (duration < 60) {
          return `${duration.toFixed(2)}s`;
        } else if (duration < 3600) {
          return `${(duration / 60).toFixed(1)}m`;
        } else {
          return `${(duration / 3600).toFixed(1)}h`;
        }
      },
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
      width: 200,
      render: (_: any, record: Execution) => (
        <Space size="small">
          <Button
            type="text"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleView(record)}
          >
            详情
          </Button>
          {record.report_url && (
            <Button
              type="text"
              size="small"
              icon={<LinkOutlined />}
              onClick={() => window.open(record.report_url, '_blank')}
            >
              报告
            </Button>
          )}
          {record.devops_url && (
            <Button
              type="text"
              size="small"
              icon={<LinkOutlined />}
              onClick={() => window.open(record.devops_url, '_blank')}
            >
              DevOps
            </Button>
          )}
          <Popconfirm
            title="确认删除"
            description="确定要删除这条执行记录吗？"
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
    
    // 处理用例ID搜索
    if (values.pytest_case_id) {
      filter.pytest_case_id = values.pytest_case_id;
    }
    
    // 处理状态筛选
    if (values.status) {
      filter.status = values.status;
    }

    // 处理时长范围
    if (values.duration_range) {
      const range = values.duration_range.split('-');
      if (range.length === 2) {
        filter.duration_min = parseFloat(range[0]);
        filter.duration_max = parseFloat(range[1]);
      }
    }

    // 处理日期范围
    if (values.date_range && values.date_range.length === 2) {
      filter.start_time_start = values.date_range[0].format('YYYY-MM-DD');
      filter.start_time_end = values.date_range[1].format('YYYY-MM-DD');
    }

    fetchExecutions({
      filter,
      page: 1,
      limit: searchFilter.limit,
    });
  };

  // 重置搜索
  const handleReset = () => {
    fetchExecutions({
      page: 1,
      limit: searchFilter.limit,
    });
  };

  // 分页处理
  const handlePageChange = (page: number, pageSize: number) => {
    fetchExecutions({
      ...searchFilter,
      page,
      limit: pageSize,
    });
  };

  // 查看详情
  const handleView = (record: Execution) => {
    Modal.info({
      title: `执行详情 - ID: ${record.id}`,
      width: 800,
      content: (
        <div style={{ marginTop: 16 }}>
          <div style={{ marginBottom: 8 }}>
            <strong>用例ID：</strong>
            <span style={{ fontFamily: 'monospace' }}>{record.pytest_case_id}</span>
          </div>
          <div style={{ marginBottom: 8 }}>
            <strong>执行状态：</strong>
            <StatusTag status={record.status} type="execution" />
          </div>
          <div style={{ marginBottom: 8 }}>
            <strong>开始时间：</strong>
            {dayjs(record.start_time).format('YYYY-MM-DD HH:mm:ss')}
          </div>
          <div style={{ marginBottom: 8 }}>
            <strong>结束时间：</strong>
            {record.end_time ? dayjs(record.end_time).format('YYYY-MM-DD HH:mm:ss') : '未结束'}
          </div>
          <div style={{ marginBottom: 8 }}>
            <strong>执行时长：</strong>
            {record.duration ? `${record.duration.toFixed(2)}秒` : '未知'}
          </div>
          <div style={{ marginBottom: 8 }}>
            <strong>报告URL：</strong>
            {record.report_url ? (
              <a href={record.report_url} target="_blank" rel="noopener noreferrer">
                {record.report_url}
              </a>
            ) : '无'}
          </div>
          <div style={{ marginBottom: 8 }}>
            <strong>DevOps URL：</strong>
            {record.devops_url ? (
              <a href={record.devops_url} target="_blank" rel="noopener noreferrer">
                {record.devops_url}
              </a>
            ) : '无'}
          </div>
          <div>
            <strong>创建时间：</strong>
            {dayjs(record.created_at).format('YYYY-MM-DD HH:mm:ss')}
          </div>
        </div>
      ),
    });
  };

  // 删除记录
  const handleDelete = async (id: number) => {
    try {
      await deleteExecution(id);
      message.success('删除成功');
      // 重新加载统计数据
      loadStats();
    } catch (error) {
      message.error('删除失败');
    }
  };

  // 刷新数据
  const handleRefresh = () => {
    fetchExecutions();
    loadStats();
  };

  // 批量删除
  const handleBatchDelete = () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请选择要删除的记录');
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
        <Title level={2}>执行记录</Title>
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
            icon={<ReloadOutlined />}
            onClick={handleRefresh}
          >
            刷新
          </Button>
        </Space>
      </div>

      {/* 统计卡片 */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="总执行次数"
              value={stats.total}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="成功率"
              value={stats.success_rate}
              precision={1}
              suffix="%"
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="平均耗时"
              value={stats.avg_duration}
              precision={2}
              suffix="秒"
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="今日执行"
              value={stats.today_count}
              valueStyle={{ color: '#f5222d' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 状态分布 */}
      <Card title="状态分布" size="small" style={{ marginBottom: 16 }}>
        <Space wrap>
          {Object.entries(stats.by_status).map(([status, count]) => (
            <div key={status} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <StatusTag status={status} type="execution" />
              <span>{count}</span>
            </div>
          ))}
        </Space>
      </Card>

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
        data={executions}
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

export default Executions; 