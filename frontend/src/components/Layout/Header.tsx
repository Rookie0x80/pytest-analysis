import React, { useState } from 'react';
import { Layout, Typography, Space, Button, Switch, Tag, Tooltip } from 'antd';
import { MenuFoldOutlined, MenuUnfoldOutlined, ApiOutlined, DatabaseOutlined } from '@ant-design/icons';
import { config, toggleMockMode } from '../../utils/config';

const { Header: AntHeader } = Layout;
const { Title } = Typography;

interface HeaderProps {
  collapsed: boolean;
  onToggle: () => void;
  title?: string;
}

const Header: React.FC<HeaderProps> = ({
  collapsed,
  onToggle,
  title = 'Pytest用例分析平台'
}) => {
  const [useMock, setUseMock] = useState(config.useMock);

  const handleMockToggle = (checked: boolean) => {
    toggleMockMode();
    setUseMock(checked);
    
    // 刷新页面以应用新的配置
    window.location.reload();
  };

  return (
    <AntHeader
      style={{
        padding: '0 24px',
        background: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid #f0f0f0'
      }}
    >
      <Space>
        <Button
          type="text"
          icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={onToggle}
          style={{ fontSize: '16px', width: 64, height: 64 }}
        />
        <Title level={4} style={{ margin: 0, color: '#1890ff' }}>
          {title}
        </Title>
      </Space>
      
      <Space size="large">
        {/* Mock模式切换 */}
        <Space>
          <Tag 
            color={useMock ? 'blue' : 'green'} 
            icon={useMock ? <DatabaseOutlined /> : <ApiOutlined />}
          >
            {useMock ? 'Mock模式' : '真实API'}
          </Tag>
          <Tooltip title={useMock ? '切换到真实API模式' : '切换到Mock演示模式'}>
            <Switch
              checked={useMock}
              onChange={handleMockToggle}
              checkedChildren="Mock"
              unCheckedChildren="API"
              size="small"
            />
          </Tooltip>
        </Space>
      </Space>
    </AntHeader>
  );
};

export default Header; 