import React from 'react';
import { Card, Table, Button, Space, Typography, Progress } from 'antd';
import { EyeOutlined, LinkOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { TaskGroupItem } from '../../../types/execution';
import dayjs from 'dayjs';

const { Title } = Typography;

interface RecentTasksProps {
  data: TaskGroupItem[];
  loading?: boolean;
}

const RecentTasks: React.FC<RecentTasksProps> = ({ 
  data, 
  loading = false 
}) => {
  const navigate = useNavigate();

  const columns = [
    {
      title: '任务名称',
      dataIndex: 'task_name',
      key: 'task_name',
      width: 200,
      render: (text: string) => (
        <Typography.Text ellipsis={{ tooltip: text }} style={{ fontWeight: 500 }}>
          {text}
        </Typography.Text>
      ),
    },
    {
      title: '用例数',
      dataIndex: 'case_count',
      key: 'case_count',
      width: 80,
      render: (count: number) => (
        <span style={{ color: '#1890ff', fontWeight: 500 }}>{count}</span>
      ),
    },
    {
      title: '成功率',
      dataIndex: 'success_rate',
      key: 'success_rate',
      width: 120,
      render: (rate: number) => {
        const getColor = (rate: number) => {
          if (rate >= 90) return '#52c41a';
          if (rate >= 70) return '#faad14';
          return '#f5222d';
        };

        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Progress
              percent={rate}
              size="small"
              strokeColor={getColor(rate)}
              style={{ minWidth: 40, flex: 1 }}
              showInfo={false}
            />
            <span style={{ color: getColor(rate), fontSize: '12px', fontWeight: 500 }}>
              {rate.toFixed(0)}%
            </span>
          </div>
        );
      },
    },
    {
      title: '开始时间',
      dataIndex: 'start_time',
      key: 'start_time',
      width: 150,
      render: (time: string) => (
        <span style={{ fontSize: '12px' }}>
          {dayjs(time).format('MM-DD HH:mm')}
        </span>
      ),
    },
    {
      title: '操作',
      key: 'actions',
      width: 120,
      fixed: 'right' as const,
      render: (_: any, record: TaskGroupItem) => (
        <Space size="small">
          <Button
            type="text"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/executions/tasks`)}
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
        </Space>
      ),
    },
  ];

  return (
    <Card 
      title={
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={5} style={{ margin: 0 }}>最近执行任务</Title>
          <Button type="link" onClick={() => navigate('/executions/tasks')}>
            查看全部
          </Button>
        </div>
      }
      style={{ marginBottom: 16 }}
    >
      <Table
        columns={columns}
        dataSource={data}
        loading={loading}
        pagination={false}
        size="small"
        rowKey="task_name"
        scroll={{ x: 'max-content' }}
      />
    </Card>
  );
};

export default RecentTasks; 