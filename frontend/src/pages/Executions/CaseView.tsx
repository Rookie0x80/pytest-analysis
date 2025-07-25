import React, { useEffect, useState } from 'react';
import { 
  Typography, 
  Button, 
  Space, 
  Modal, 
  Statistic,
  Row,
  Col,
  Card,
} from 'antd';
import { 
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

const CaseView: React.FC = () => {
  const {
    executions,
    loading,
    total,
    searchFilter,
    fetchExecutions,
  } = useExecutionStore();

  const [stats, setStats] = useState({
    total: 0,
    by_status: {} as Record<string, number>,
    success_rate: 0,
    avg_duration: 0,
    today_count: 0,
  });

  // 排序状态管理
  const [sortField, setSortField] = useState<string>('end_time');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    fetchExecutions({
      sort: { [sortField]: sortOrder }
    });
    loadStats();
  }, [fetchExecutions]);

  // 加载统计数据
  const loadStats = async () => {
    try {
      const statsData = await executionService.calculateStats();
      setStats(statsData);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  // 排序变化处理
  const handleSortChange = (field: string, order: 'asc' | 'desc'): void => {
    setSortField(field);
    setSortOrder(order);
    fetchExecutions({
      ...searchFilter,
      sort: { [field]: order }
    });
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
      key: 'task_name',
      label: '任务名称',
      type: 'input' as const,
      placeholder: '搜索任务名称',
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
      width: 250,
      render: (text: string) => (
        <span style={{ fontFamily: 'monospace', fontSize: '12px' }}>
          {text}
        </span>
      ),
    },
    {
      key: 'task_name',
      title: '任务名称',
      dataIndex: 'task_name',
      width: 150,
      render: (text: string) => (
        <span style={{ fontWeight: 500 }}>{text}</span>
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
      sorter: true,
      render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      key: 'end_time',
      title: '结束时间',
      dataIndex: 'end_time',
      width: 180,
      sorter: true,
      render: (time: string) => time ? dayjs(time).format('YYYY-MM-DD HH:mm:ss') : '-',
    },
    {
      key: 'duration',
      title: '执行时长',
      dataIndex: 'duration',
      width: 120,
      sorter: true,
      render: (duration: number) => {
        if (!duration) return '-';
        
        const totalSeconds = Math.floor(duration);
        
        if (totalSeconds < 60) {
          // 不足一分钟时显示xx秒
          return `${totalSeconds}秒`;
        } else if (totalSeconds < 3600) {
          // 超过一分钟不足一小时时显示xx分xx秒
          const minutes = Math.floor(totalSeconds / 60);
          const seconds = totalSeconds % 60;
          return `${minutes}分${seconds}秒`;
        } else {
          // 超过一小时时显示xx时xx分xx秒
          const hours = Math.floor(totalSeconds / 3600);
          const minutes = Math.floor((totalSeconds % 3600) / 60);
          const seconds = totalSeconds % 60;
          return `${hours}时${minutes}分${seconds}秒`;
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

    // 处理任务名称搜索
    if (values.task_name) {
      filter.task_name = values.task_name;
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
      sort: { [sortField]: sortOrder }
    });
  };

  // 重置搜索
  const handleReset = () => {
    fetchExecutions({
      page: 1,
      limit: searchFilter.limit,
      sort: { [sortField]: sortOrder }
    });
  };

  // 分页处理
  const handlePageChange = (page: number, pageSize: number) => {
    fetchExecutions({
      ...searchFilter,
      page,
      limit: pageSize,
      sort: { [sortField]: sortOrder }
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
            <strong>任务名称：</strong>
            <span>{record.task_name}</span>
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

  // 刷新数据
  const handleRefresh = () => {
    fetchExecutions({
      sort: { [sortField]: sortOrder }
    });
    loadStats();
  };

  return (
    <div>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: 24 
      }}>
        <Title level={3} style={{ margin: 0 }}>用例视角</Title>
        <Space>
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
        onSortChange={(field, order) => {
          if (field && order) {
            const sortOrder = order === 'ascend' ? 'asc' : 'desc';
            handleSortChange(field, sortOrder);
          }
        }}
        style={{ marginTop: 16 }}
      />
    </div>
  );
};

export default CaseView; 