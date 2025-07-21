import React, { useState, useEffect } from 'react';
import { Typography, Tabs, Card } from 'antd';
import { DatabaseOutlined, AppstoreOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import CaseView from './CaseView';
import TaskView from './TaskView';

const { Title } = Typography;

const Executions: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('case');

  // 根据当前路径设置活动标签
  useEffect(() => {
    if (location.pathname === '/executions/tasks') {
      setActiveTab('task');
        } else {
      setActiveTab('case');
    }
  }, [location.pathname]);

  const handleTabChange = (key: string) => {
    setActiveTab(key);
    // 根据tab切换导航到对应路由
    if (key === 'task') {
      navigate('/executions/tasks');
    } else {
      navigate('/executions/cases');
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Title level={2}>执行记录</Title>
      </div>

          <Card>
        <Tabs
          activeKey={activeTab}
          onChange={handleTabChange}
          size="large"
          items={[
            {
              key: 'case',
              label: (
                <span>
                  <DatabaseOutlined />
                  用例视角
                </span>
              ),
              children: <CaseView />
            },
            {
              key: 'task',
              label: (
                <span>
                  <AppstoreOutlined />
                  任务视角
                </span>
              ),
              children: <TaskView />
            }
          ]}
        />
      </Card>
    </div>
  );
};

export default Executions; 