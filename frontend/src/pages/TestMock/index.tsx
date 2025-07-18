import React, { useState } from 'react';
import { Button, Card, Space, Typography, Alert, Spin } from 'antd';
import { config } from '../../utils/config';
import pytestCaseService from '../../services/pytestCaseService';
import executionService from '../../services/executionService';

const { Title, Text } = Typography;

const TestMock: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);

  const testApi = async (apiName: string, apiCall: () => Promise<any>) => {
    setLoading(true);
    try {
      const result = await apiCall();
      setResults(prev => [...prev, {
        api: apiName,
        success: true,
        data: result,
        mode: config.useMock ? 'Mock' : 'Real API'
      }]);
    } catch (error) {
      setResults(prev => [...prev, {
        api: apiName,
        success: false,
        error: error instanceof Error ? error.message : String(error),
        mode: config.useMock ? 'Mock' : 'Real API'
      }]);
    } finally {
      setLoading(false);
    }
  };

  const clearResults = () => {
    setResults([]);
  };

  const testAllApis = async () => {
    clearResults();
    
    // 测试测试用例相关API
    await testApi('pytestCases.queryCases', () => 
      pytestCaseService.queryCases({ page: 1, limit: 5 })
    );
    
    await testApi('pytestCases.calculateStats', () => 
      pytestCaseService.calculateStats()
    );
    
    // 测试执行记录相关API
    await testApi('executions.queryExecutions', () => 
      executionService.queryExecutions({ page: 1, limit: 5 })
    );
    
    await testApi('executions.calculateStats', () => 
      executionService.calculateStats()
    );
    
    await testApi('executions.getRecentExecutions', () => 
      executionService.getRecentExecutions(5)
    );
  };

  return (
    <div style={{ padding: '24px' }}>
      <Card>
        <Title level={3}>Mock API 测试页面</Title>
        
        <Alert
          message={`当前模式: ${config.useMock ? 'Mock模式' : '真实API模式'}`}
          type={config.useMock ? 'info' : 'warning'}
          style={{ marginBottom: '16px' }}
        />
        
        <Space direction="vertical" style={{ width: '100%' }}>
          <Space>
            <Button 
              type="primary" 
              onClick={testAllApis}
              loading={loading}
            >
              测试所有API
            </Button>
            <Button onClick={clearResults}>清除结果</Button>
          </Space>
          
          {results.map((result, index) => (
            <Card 
              key={index}
              size="small"
              title={`${result.api} - ${result.mode}`}
              extra={
                <Text type={result.success ? 'success' : 'danger'}>
                  {result.success ? '✓ 成功' : '✗ 失败'}
                </Text>
              }
            >
              {result.success ? (
                <div>
                  <Text type="secondary">响应数据:</Text>
                  <pre style={{ 
                    background: '#f5f5f5', 
                    padding: '8px', 
                    borderRadius: '4px',
                    maxHeight: '200px',
                    overflow: 'auto',
                    fontSize: '12px'
                  }}>
                    {JSON.stringify(result.data, null, 2)}
                  </pre>
                </div>
              ) : (
                <div>
                  <Text type="danger">错误信息: {result.error}</Text>
                </div>
              )}
            </Card>
          ))}
          
          {loading && (
            <div style={{ textAlign: 'center', padding: '20px' }}>
              <Spin size="large" />
              <div style={{ marginTop: '8px' }}>
                <Text>正在测试API...</Text>
              </div>
            </div>
          )}
        </Space>
      </Card>
    </div>
  );
};

export default TestMock; 