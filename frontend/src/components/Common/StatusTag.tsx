import React from 'react';
import { Tag } from 'antd';
import { getStatusColor } from '../../types/execution';

interface StatusTagProps {
  status: string;
  type?: 'execution' | 'priority' | 'custom';
  customColor?: string;
  customText?: string;
}

const StatusTag: React.FC<StatusTagProps> = ({
  status,
  type = 'execution',
  customColor,
  customText
}) => {
  const getTagColor = () => {
    if (customColor) return customColor;
    
    switch (type) {
      case 'execution':
        return getStatusColor(status);
      case 'priority':
        return getPriorityColor(status);
      default:
        return '#108ee9';
    }
  };

  const getTagText = () => {
    if (customText) return customText;
    
    switch (type) {
      case 'execution':
        return getExecutionStatusText(status);
      case 'priority':
        return getPriorityText(status);
      default:
        return status;
    }
  };

  return (
    <Tag color={getTagColor()}>
      {getTagText()}
    </Tag>
  );
};

// 获取执行状态文本
const getExecutionStatusText = (status: string): string => {
  const statusMap: Record<string, string> = {
    'passed': '通过',
    'failed': '失败',
    'skipped': '跳过',
    'error': '错误',
    'waiting': '等待',
    'running': '运行中'
  };
  return statusMap[status] || status;
};

// 获取优先级颜色
const getPriorityColor = (priority: string): string => {
  const colorMap: Record<string, string> = {
    'BVT': '#f5222d',      // 红色 - 最高优先级
    'Level1': '#faad14',   // 橙色 - 中等优先级
    'Level2': '#52c41a'    // 绿色 - 低优先级
  };
  return colorMap[priority] || '#d9d9d9';
};

// 获取优先级文本
const getPriorityText = (priority: string): string => {
  const textMap: Record<string, string> = {
    'BVT': 'BVT',
    'Level1': 'Level1',
    'Level2': 'Level2'
  };
  return textMap[priority] || priority;
};

export default StatusTag; 