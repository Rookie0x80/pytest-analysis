import React from 'react';
import { Empty, Button } from 'antd';

interface EmptyStateProps {
  description?: string;
  image?: React.ReactNode;
  action?: React.ReactNode;
  showAction?: boolean;
  actionText?: string;
  onAction?: () => void;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  description = '暂无数据',
  image,
  action,
  showAction = false,
  actionText = '创建',
  onAction
}) => {
  const renderAction = () => {
    if (action) {
      return action;
    }
    
    if (showAction && onAction) {
      return (
        <Button type="primary" onClick={onAction}>
          {actionText}
        </Button>
      );
    }
    
    return null;
  };

  return (
    <Empty
      image={image}
      description={description}
    >
      {renderAction()}
    </Empty>
  );
};

export default EmptyState; 