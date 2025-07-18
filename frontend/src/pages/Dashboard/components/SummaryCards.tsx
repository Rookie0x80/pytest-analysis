import React from 'react';
import { Card, Col, Row, Statistic } from 'antd';
import { 
  FileTextOutlined, 
  PlayCircleOutlined, 
  CheckCircleOutlined, 
  ClockCircleOutlined 
} from '@ant-design/icons';

interface SummaryData {
  totalCases: number;
  totalExecutions: number;
  successRate: number;
  todayExecutions: number;
}

interface SummaryCardsProps {
  data: SummaryData;
  loading?: boolean;
}

const SummaryCards: React.FC<SummaryCardsProps> = ({ data, loading = false }) => {
  const cards = [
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
  ];

  return (
    <Row gutter={16}>
      {cards.map((card, index) => (
        <Col xs={24} sm={12} md={6} key={index}>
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
  );
};

export default SummaryCards; 