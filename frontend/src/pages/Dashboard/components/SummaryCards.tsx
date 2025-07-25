import React from 'react';
import { Card, Col, Row, Statistic } from 'antd';
import { 
  FileTextOutlined, 
  PlayCircleOutlined, 
  CheckCircleOutlined, 
  ClockCircleOutlined,
  ProjectOutlined,
  FieldTimeOutlined
} from '@ant-design/icons';

interface SummaryData {
  totalCases: number;
  totalExecutions: number;
  successRate: number;
  todayExecutions: number;
  avgDuration: number;
}

interface TaskSummaryData {
  totalTasks: number;
  avgSuccessRate: number;
  todayTasks: number;
  avgDuration: number;
}

interface SummaryCardsProps {
  data: SummaryData;
  taskData: TaskSummaryData;
  loading?: boolean;
}

const SummaryCards: React.FC<SummaryCardsProps> = ({ 
  data, 
  taskData, 
  loading = false 
}) => {
  const caseCards = [
    {
      title: '总用例数',
      value: data.totalCases,
      icon: <FileTextOutlined style={{ color: '#1890ff' }} />,
      color: '#1890ff',
    },
    {
      title: '总执行次数',
      value: data.totalExecutions,
      icon: <PlayCircleOutlined style={{ color: '#52c41a' }} />,
      color: '#52c41a',
    },
    {
      title: '成功率',
      value: data.successRate,
      suffix: '%',
      precision: 1,
      icon: <CheckCircleOutlined style={{ color: '#faad14' }} />,
      color: '#faad14',
    },
    {
      title: '今日执行',
      value: data.todayExecutions,
      icon: <ClockCircleOutlined style={{ color: '#f5222d' }} />,
      color: '#f5222d',
    },
    {
      title: '平均执行时长',
      value: data.avgDuration,
      suffix: '秒',
      precision: 2,
      icon: <FieldTimeOutlined style={{ color: '#722ed1' }} />,
      color: '#722ed1',
    },
  ];

  const taskCards = [
    {
      title: '执行任务数',
      value: taskData.totalTasks,
      icon: <PlayCircleOutlined style={{ color: '#52c41a' }} />,
      color: '#52c41a',
    },
    {
      title: '成功率',
      value: taskData.avgSuccessRate,
      suffix: '%',
      precision: 1,
      icon: <CheckCircleOutlined style={{ color: '#faad14' }} />,
      color: '#faad14',
    },
    {
      title: '今日执行',
      value: taskData.todayTasks,
      icon: <ClockCircleOutlined style={{ color: '#f5222d' }} />,
      color: '#f5222d',
    },
    {
      title: '平均执行时长',
      value: taskData.avgDuration,
      suffix: '秒',
      precision: 1,
      icon: <FieldTimeOutlined style={{ color: '#722ed1' }} />,
      color: '#722ed1',
    },
  ];

  return (
    <div>
      {/* 用例维度统计 */}
      <div style={{ marginBottom: 24 }}>
        <h3 style={{ marginBottom: 16, color: '#262626', fontSize: '16px' }}>
          <FileTextOutlined style={{ marginRight: 8, color: '#1890ff' }} />
          用例维度统计
        </h3>
        <Row gutter={16}>
          {caseCards.map((card, index) => (
            <Col xs={24} sm={12} md={8} lg={6} xl={4} xxl={4} key={`case-${index}`}>
              <Card 
                loading={loading} 
                style={{ 
                  borderTop: `3px solid ${card.color}`,
                  marginBottom: 16 
                }}
              >
                <Statistic
                  title={card.title}
                  value={card.value}
                  suffix={card.suffix}
                  precision={card.precision}
                  prefix={card.icon}
                  valueStyle={{ color: card.color }}
                />
              </Card>
            </Col>
          ))}
        </Row>
      </div>

      {/* 任务维度统计 */}
      <div style={{ marginBottom: 24 }}>
        <h3 style={{ marginBottom: 16, color: '#262626', fontSize: '16px' }}>
          <ProjectOutlined style={{ marginRight: 8, color: '#722ed1' }} />
          任务维度统计
        </h3>
        <Row gutter={16}>
          {taskCards.map((card, index) => (
            <Col xs={24} sm={12} md={6} key={`task-${index}`}>
              <Card 
                loading={loading} 
                style={{ 
                  borderTop: `3px solid ${card.color}`,
                  marginBottom: 16 
                }}
              >
                <Statistic
                  title={card.title}
                  value={card.value}
                  suffix={card.suffix}
                  precision={card.precision}
                  prefix={card.icon}
                  valueStyle={{ color: card.color }}
                />
              </Card>
            </Col>
          ))}
        </Row>
      </div>
    </div>
  );
};

export default SummaryCards; 