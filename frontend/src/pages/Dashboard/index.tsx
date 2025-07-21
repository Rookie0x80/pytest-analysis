import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Typography, Spin } from 'antd';
import SummaryCards from './components/SummaryCards';
import RecentExecutions from './components/RecentExecutions';
import { Execution } from '../../types/execution';
import pytestCaseService from '../../services/pytestCaseService';
import executionService from '../../services/executionService';

const { Title } = Typography;

interface DashboardData {
  totalCases: number;
  totalExecutions: number;
  successRate: number;
  todayExecutions: number;
}

const Dashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [summaryData, setSummaryData] = useState<DashboardData>({
    totalCases: 0,
    totalExecutions: 0,
    successRate: 0,
    todayExecutions: 0,
  });
  const [recentExecutions, setRecentExecutions] = useState<Execution[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // 并行获取数据
      const [caseStats, executionStats, recentData] = await Promise.all([
        pytestCaseService.calculateStats(),
        executionService.stats(),
        executionService.getRecentExecutions(10),
      ]);

      // 设置统计数据
      setSummaryData({
        totalCases: caseStats.total,
        totalExecutions: executionStats.data?.total || 0,
        successRate: executionStats.data?.success_rate || 0,
        todayExecutions: executionStats.data?.today_count || 0,
      });

      // 设置最近执行记录
      if (recentData.data) {
        setRecentExecutions(recentData.data.items);
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Title level={2}>仪表盘</Title>
      </div>
      
      {/* 统计卡片 */}
      <SummaryCards data={summaryData} loading={loading} />
      
      {/* 最近执行记录 */}
      <RecentExecutions data={recentExecutions} loading={loading} />
      
      {/* 图表区域 */}
      <Row gutter={16}>
        <Col xs={24} lg={12}>
          <Card 
            title="执行趋势" 
            style={{ marginBottom: 16 }}
          >
            <div style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Typography.Text type="secondary">
                图表功能开发中...
              </Typography.Text>
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card 
            title="成功率分析" 
            style={{ marginBottom: 16 }}
          >
            <div style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Typography.Text type="secondary">
                图表功能开发中...
              </Typography.Text>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard; 