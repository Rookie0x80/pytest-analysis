// 应用配置
export const config = {
  // Mock模式开关 (true: 使用mock数据, false: 使用真实API)
  useMock: false, // 默认使用mock模式
  
  // API基础URL
  apiBaseUrl: 'http://10.74.57.39/',
  
  // 开发模式
  isDev: true,
  
  // 部署路径配置
  basePath: '/pytest/mock',
  
  // 应用信息
  appName: 'Pytest用例分析平台',
  version: '1.0.0',
};

// Mock模式切换函数
export const toggleMockMode = (): boolean => {
  config.useMock = !config.useMock;
  localStorage.setItem('useMock', config.useMock.toString());
  return config.useMock;
};

// 从本地存储恢复Mock模式设置
export const restoreMockMode = (): void => {
  const saved = localStorage.getItem('useMock');
  if (saved !== null) {
    config.useMock = saved === 'true';
  }
};

// 初始化配置
restoreMockMode(); 