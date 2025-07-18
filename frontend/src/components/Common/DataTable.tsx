import { Table, TableProps } from 'antd';
import { TableColumn } from '../../types/common';

interface DataTableProps<T = any> extends Omit<TableProps<T>, 'columns'> {
  columns: TableColumn[];
  data: T[];
  loading?: boolean;
  total?: number;
  current?: number;
  pageSize?: number;
  showPagination?: boolean;
  onPageChange?: (page: number, pageSize: number) => void;
  onSortChange?: (field: string, order: 'ascend' | 'descend' | null) => void;
}

const DataTable = <T extends Record<string, any>>({
  columns,
  data,
  loading = false,
  total = 0,
  current = 1,
  pageSize = 10,
  showPagination = true,
  onPageChange,
  onSortChange,
  ...rest
}: DataTableProps<T>) => {
  // 转换列配置
  const tableColumns = columns.map(col => ({
    ...col,
    dataIndex: col.dataIndex || col.key,
    sorter: col.sorter ? true : false,
    onHeaderCell: col.sorter ? () => ({
      onClick: () => {
        // 处理排序逻辑
        if (onSortChange) {
          onSortChange(col.key, 'ascend');
        }
      }
    }) : undefined
  }));

  // 分页配置
  const paginationConfig = showPagination ? {
    current,
    pageSize,
    total,
    showSizeChanger: true,
    showQuickJumper: true,
    showTotal: (total: number, range: [number, number]) => 
      `第 ${range[0]}-${range[1]} 项，共 ${total} 项`,
    pageSizeOptions: ['10', '20', '50', '100'],
    onChange: (page: number, size: number) => {
      onPageChange?.(page, size);
    },
    onShowSizeChange: (_current: number, size: number) => {
      onPageChange?.(1, size);
    }
  } : false;

  return (
    <Table
      columns={tableColumns}
      dataSource={data}
      loading={loading}
      pagination={paginationConfig}
      size="middle"
      scroll={{ x: 'max-content' }}
      {...rest}
    />
  );
};

export default DataTable; 