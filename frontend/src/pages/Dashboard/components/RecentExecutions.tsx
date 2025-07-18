import React from 'react';
import { Card, Table, Button, Space, Typography } from 'antd';
import { EyeOutlined, LinkOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { Execution } from '../../../types/execution';
import StatusTag from '../../../components/Common/StatusTag';
import dayjs from 'dayjs';

const { Title } = Typography;

interface RecentExecutionsProps {
  data: Execution[];
  loading?: boolean;
}

const RecentExecutions: React.FC<RecentExecutionsProps> = ({ 
  data, 
  loading = false 
}) => {
  const navigate = useNavigate();

  const columns = [
    {
      title: '用例ID',
      dataIndex: 'pytest_case_id',
      key: 'pytest_case_id',
      width: 300,
      render: (text: string) => (
        <Typography.Text ellipsis={{ tooltip: text }}>
          {text}
        </Typography.Text>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => (
        <StatusTag status={status} type="execution" />
      ),
    },
    {
      title: '开始时间',
      dataIndex: 'start_time',
      key: 'start_time',
      width: 180,
      render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: '执行时长',
      dataIndex: 'duration',
      key: 'duration',
      width: 120,
      render: (duration: number) => duration ? `${duration.toFixed(2)}s` : '-',
    },
    {
      title: '操作',
      key: 'actions',
      width: 150,
      fixed: 'right' as const,
      render: (_: any, record: Execution) => (
        <Space size="small">
          <Button
            type="text"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/executions/${record.id}`)}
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
          <Title level={5} style={{ margin: 0 }}>最近执行记录</Title>
          <Button type="link" onClick={() => navigate('/executions')}>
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
        rowKey="id"
        scroll={{ x: 'max-content' }}
      />
    </Card>
  );
};

export default RecentExecutions; 