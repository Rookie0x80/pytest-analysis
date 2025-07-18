import React, { useState } from 'react';
import { 
  Card, 
  Form, 
  Input, 
  Select, 
  DatePicker, 
  Button, 
  Space, 
  Row, 
  Col 
} from 'antd';
import { SearchOutlined, ReloadOutlined } from '@ant-design/icons';
import { FilterOption } from '../../types/common';

const { RangePicker } = DatePicker;
const { Option } = Select;

interface FilterField {
  key: string;
  label: string;
  type: 'input' | 'select' | 'multiSelect' | 'dateRange';
  options?: FilterOption[];
  placeholder?: string;
  width?: string | number;
}

interface SearchFilterProps {
  fields: FilterField[];
  onSearch: (values: Record<string, any>) => void;
  onReset: () => void;
  loading?: boolean;
  initialValues?: Record<string, any>;
}

const SearchFilter: React.FC<SearchFilterProps> = ({
  fields,
  onSearch,
  onReset,
  loading = false,
  initialValues = {}
}) => {
  const [form] = Form.useForm();
  const [collapsed, setCollapsed] = useState(true);

  const handleSearch = () => {
    const values = form.getFieldsValue();
    // 过滤空值
    const filteredValues = Object.entries(values).reduce((acc, [key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        acc[key] = value;
      }
      return acc;
    }, {} as Record<string, any>);
    
    onSearch(filteredValues);
  };

  const handleReset = () => {
    form.resetFields();
    onReset();
  };

  const renderField = (field: FilterField) => {
    const { type, options, placeholder, width = '100%' } = field;
    
    const commonProps = {
      placeholder,
      style: { width }
    };

    switch (type) {
      case 'input':
        return <Input {...commonProps} />;
      
      case 'select':
        return (
          <Select {...commonProps} allowClear>
            {options?.map(option => (
              <Option key={option.value} value={option.value}>
                {option.label}
              </Option>
            ))}
          </Select>
        );
      
      case 'multiSelect':
        return (
          <Select 
            {...commonProps} 
            mode="multiple" 
            allowClear
            maxTagCount={2}
          >
            {options?.map(option => (
              <Option key={option.value} value={option.value}>
                {option.label}
              </Option>
            ))}
          </Select>
        );
      
      case 'dateRange':
        return (
          <RangePicker 
            placeholder={[placeholder || '开始日期', '结束日期']}
            style={{ width }}
            format="YYYY-MM-DD"
          />
        );
      
      default:
        return <Input {...commonProps} />;
    }
  };

  // 计算显示的字段
  const visibleFields = collapsed ? fields.slice(0, 3) : fields;

  return (
    <Card size="small" className="search-filter-card">
      <Form
        form={form}
        layout="vertical"
        initialValues={initialValues}
        onFinish={handleSearch}
      >
        <Row gutter={16}>
          {visibleFields.map(field => (
            <Col key={field.key} xs={24} sm={12} md={8} lg={6}>
              <Form.Item
                label={field.label}
                name={field.key}
                style={{ marginBottom: 16 }}
              >
                {renderField(field)}
              </Form.Item>
            </Col>
          ))}
          
          <Col xs={24} sm={12} md={8} lg={6}>
            <Form.Item label=" " style={{ marginBottom: 16 }}>
              <Space>
                <Button
                  type="primary"
                  icon={<SearchOutlined />}
                  onClick={handleSearch}
                  loading={loading}
                >
                  搜索
                </Button>
                <Button
                  icon={<ReloadOutlined />}
                  onClick={handleReset}
                >
                  重置
                </Button>
                {fields.length > 3 && (
                  <Button
                    type="link"
                    onClick={() => setCollapsed(!collapsed)}
                  >
                    {collapsed ? '展开' : '收起'}
                  </Button>
                )}
              </Space>
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Card>
  );
};

export default SearchFilter; 