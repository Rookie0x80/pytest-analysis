import React, { useState, useEffect } from 'react';
import { Card, Tree, Spin, Typography, Empty } from 'antd';
import { 
  FolderOutlined, 
  FileTextOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import type { DataNode } from 'antd/es/tree';
import { CategoryStatsResponse, EpicInfo, FeatureInfo, StoryInfo } from '../../../types/pytestCase';
import pytestCaseService from '../../../services/pytestCaseService';

const { Title } = Typography;

// 自定义样式
const treeStyles = `
  .custom-tree .ant-tree-node-content-wrapper {
    display: flex !important;
    align-items: center !important;
    flex-direction: row !important;
  }
  
  .custom-tree .ant-tree-iconEle {
    display: inline-flex !important;
    align-items: center !important;
    margin-right: 0 !important;
  }
  
  .custom-tree .ant-tree-title {
    display: inline-flex !important;
    align-items: center !important;
    flex: 1 !important;
  }
  
  .custom-tree .ant-tree-node-content-wrapper .ant-tree-iconEle + .ant-tree-title {
    margin-left: 0 !important;
  }
`;

interface CategoryTreeProps {
  onSelect?: (epic?: string, feature?: string, story?: string) => void;
  loading?: boolean;
  resetTrigger?: number; // 用于触发重置的计数器
}

const CategoryTree: React.FC<CategoryTreeProps> = ({ onSelect, loading: externalLoading, resetTrigger }) => {
  const [categoryData, setCategoryData] = useState<CategoryStatsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>([]);
  const [selectedKeys, setSelectedKeys] = useState<React.Key[]>([]);

  useEffect(() => {
    loadCategoryData();
  }, []);

  // 监听重置触发器
  useEffect(() => {
    if (resetTrigger) {
      setSelectedKeys([]);
    }
  }, [resetTrigger]);

  const loadCategoryData = async () => {
    setLoading(true);
    try {
      const response = await pytestCaseService.getCategoryStats();
      if (response.data) {
        setCategoryData(response.data);
        // 默认展开第一层 Epic
        const epicKeys = response.data.epics.map((_, index) => `epic-${index}`);
        setExpandedKeys(epicKeys);
      }
    } catch (error) {
      console.error('Failed to load category data:', error);
    } finally {
      setLoading(false);
    }
  };

  // 转换数据为树形结构
  const convertToTreeData = (data: CategoryStatsResponse): DataNode[] => {
    const nodes: DataNode[] = [];

    data.epics.forEach((epic: EpicInfo, epicIndex: number) => {
      const epicKey = `epic-${epicIndex}`;
      const epicNode: DataNode = {
        key: epicKey,
        title: (
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            width: '100%',
            minHeight: '24px'
          }}>
            <span style={{ fontWeight: 500 }}>{epic.name}</span>
          </div>
        ),
        icon: <FolderOutlined />,
        children: epic.features.map((feature: FeatureInfo, featureIndex: number) => {
          const featureKey = `feature-${epicIndex}-${featureIndex}`;
          return {
            key: featureKey,
            title: (
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                width: '100%',
                minHeight: '24px'
              }}>
                <span>{feature.name}</span>
              </div>
            ),
            icon: <FolderOutlined />,
            children: feature.stories.map((story: StoryInfo, storyIndex: number) => {
              const storyKey = `story-${epicIndex}-${featureIndex}-${storyIndex}`;
              return {
                key: storyKey,
                title: (
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    width: '100%',
                    minHeight: '24px'
                  }}>
                    <span>{story.name}</span>
                  </div>
                ),
                icon: <FileTextOutlined />,
                isLeaf: true,
              };
            }),
          };
        }),
      };

      nodes.push(epicNode);
    });

    return nodes;
  };

  // 处理节点选择
  const handleSelect = (selectedKeys: React.Key[]) => {
    setSelectedKeys(selectedKeys);
    
    if (selectedKeys.length === 0 || !onSelect) return;

    const key = selectedKeys[0] as string;
    const [type, ...indices] = key.split('-');

    if (type === 'epic') {
      const epicIndex = parseInt(indices[0]);
      const epic = categoryData?.epics[epicIndex];
      onSelect(epic?.name);
    } else if (type === 'feature') {
      const [epicIndex, featureIndex] = indices.map(i => parseInt(i));
      const epic = categoryData?.epics[epicIndex];
      const feature = epic?.features[featureIndex];
      onSelect(epic?.name, feature?.name);
    } else if (type === 'story') {
      const [epicIndex, featureIndex, storyIndex] = indices.map(i => parseInt(i));
      const epic = categoryData?.epics[epicIndex];
      const feature = epic?.features[featureIndex];
      const story = feature?.stories[storyIndex];
      onSelect(epic?.name, feature?.name, story?.name);
    }
  };

  // 处理展开/收缩
  const handleExpand = (expandedKeys: React.Key[]) => {
    setExpandedKeys(expandedKeys);
  };

  // 重置选择
  const handleReset = () => {
    setSelectedKeys([]);
    onSelect?.();
  };

  if (loading || externalLoading) {
    return (
      <Card 
        title="用例分类"
        style={{ height: '100%' }}
      >
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
          <Spin size="large" />
        </div>
      </Card>
    );
  }

  if (!categoryData || categoryData.epics.length === 0) {
    return (
      <Card 
        title="用例分类"
        extra={
          <ReloadOutlined 
            onClick={loadCategoryData}
            style={{ cursor: 'pointer' }}
          />
        }
        style={{ height: '100%' }}
      >
        <Empty 
          description="暂无分类数据"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      </Card>
    );
  }

  const treeData = convertToTreeData(categoryData);

  return (
    <Card 
      title={
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={5} style={{ margin: 0 }}>用例分类</Title>
          <div style={{ fontSize: '12px', color: '#666' }}>
            总计 {categoryData.total_cases} 个用例
          </div>
        </div>
      }
      extra={
        <div style={{ display: 'flex', gap: 8 }}>
          {selectedKeys.length > 0 && (
            <span 
              style={{ fontSize: '12px', color: '#1890ff', cursor: 'pointer' }}
              onClick={handleReset}
            >
              重置
            </span>
          )}
          <ReloadOutlined 
            onClick={loadCategoryData}
            style={{ cursor: 'pointer' }}
          />
        </div>
      }
      size="small"
      style={{ height: '100%' }}
      bodyStyle={{ padding: '8px 16px', height: 'calc(100% - 56px)', overflow: 'auto' }}
    >
      <style>{treeStyles}</style>
      <div style={{ marginBottom: 8, fontSize: '12px', color: '#666' }}>
        <div>Epic: {categoryData.total_epics} 个</div>
        <div>Feature: {categoryData.total_features} 个</div>
        <div>Story: {categoryData.total_stories} 个</div>
      </div>
      
      <Tree
        showIcon
        expandedKeys={expandedKeys}
        selectedKeys={selectedKeys}
        onExpand={handleExpand}
        onSelect={handleSelect}
        treeData={treeData}
        style={{ 
          fontSize: '14px'
        }}
        // 确保图标和文字水平对齐
        className="custom-tree"
      />
    </Card>
  );
};

export default CategoryTree; 