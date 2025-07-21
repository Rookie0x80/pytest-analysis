import { createBrowserRouter, Navigate } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import Dashboard from './pages/Dashboard';
import TestCases from './pages/TestCases';
import Executions from './pages/Executions';
import TestMock from './pages/TestMock';
import EmptyState from './components/Common/EmptyState';

// 声明Vite注入的全局变量
declare const __APP_BASE_PATH__: string;

// 创建路由器，使用Vite注入的basePath
const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        index: true,
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: 'dashboard',
        element: <Dashboard />,
      },
      {
        path: 'cases',
        element: <TestCases />,
      },
      {
        path: 'executions',
        element: <Executions />,
      },
      {
        path: 'executions/cases',
        element: <Executions />,
      },
      {
        path: 'executions/tasks',
        element: <Executions />,
      },
      {
        path: 'test-mock',
        element: <TestMock />,
      },
      {
        path: '*',
        element: <EmptyState 
          description="页面未找到" 
          showAction={false} 
        />,
      },
    ],
  },
], {
  basename: __APP_BASE_PATH__ || undefined
});

export default router; 