import React, { useEffect, useState } from 'react';
import {
    Typography,
    Button,
    Space,
    Modal,
    Statistic,
    Row,
    Col,
    Card,
    Progress
} from 'antd';
import {
    EyeOutlined,
    LinkOutlined,
    ReloadOutlined,
} from '@ant-design/icons';
import SearchFilter from '../../components/Common/SearchFilter';
import DataTable from '../../components/Common/DataTable';
import { TaskGroupItem } from '../../types/execution';
import { TableColumn } from '../../types/common';
import useExecutionStore from '../../stores/executionStore';
import executionService from '../../services/executionService';
import dayjs from 'dayjs';

const { Title } = Typography;

const TaskView: React.FC = () => {
    const {
        taskGroups,
        taskGroupsLoading,
        taskGroupsTotal,
        taskGroupsFilter,
        fetchTaskGroups
    } = useExecutionStore();

    const [stats, setStats] = useState({
        total_tasks: 0,
        total_cases: 0,
        avg_success_rate: 0,
        failed_tasks: 0,
        today_tasks: 0,
        avg_duration: 0,
    });

    // 排序状态管理
    const [sortField, setSortField] = useState<string>('end_time');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

    useEffect(() => {
        fetchTaskGroups({
            sort: { [sortField]: sortOrder }
        });
        loadStats();
    }, [fetchTaskGroups]);

    // 加载统计数据
    const loadStats = async () => {
        try {
            const response = await executionService.taskGroupsStats();
            if (response.data) {
                setStats(response.data);
            }
        } catch (error) {
            console.error('Failed to load task groups stats:', error);
        }
    };

    // 排序变化处理
    const handleSortChange = (field: string, order: 'asc' | 'desc'): void => {
        setSortField(field);
        setSortOrder(order);
        fetchTaskGroups({
            ...taskGroupsFilter,
            sort: { [field]: order }
        });
    };

    // 搜索字段配置
    const searchFields = [
        {
            key: 'task_name',
            label: '任务名称',
            type: 'input' as const,
            placeholder: '搜索任务名称',
        },
        {
            key: 'success_rate_range',
            label: '成功率范围(%)',
            type: 'input' as const,
            placeholder: '如: 80-100',
        },
        {
            key: 'case_count_range',
            label: '用例数量范围',
            type: 'input' as const,
            placeholder: '如: 5-20',
        },
        {
            key: 'date_range',
            label: '执行时间',
            type: 'dateRange' as const,
        },
    ];

    // 表格列配置
    const columns: TableColumn[] = [
        {
            key: 'task_name',
            title: '任务名称',
            dataIndex: 'task_name',
            width: 200,
            render: (text: string) => (
                <span style={{ fontWeight: 500 }}>{text}</span>
            ),
        },
        {
            key: 'case_count',
            title: '用例数量',
            dataIndex: 'case_count',
            width: 100,
            sorter: true,
            render: (count: number) => (
                <span style={{ color: '#1890ff', fontWeight: 500 }}>{count}</span>
            ),
        },
        {
            key: 'success_rate',
            title: '成功率',
            dataIndex: 'success_rate',
            width: 150,
            sorter: true,
            render: (rate: number) => {
                const getColor = (rate: number) => {
                    if (rate >= 90) return '#52c41a';
                    if (rate >= 70) return '#faad14';
                    return '#f5222d';
                };

                return (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Progress
                            percent={rate}
                            size="small"
                            strokeColor={getColor(rate)}
                            style={{ minWidth: 60 }}
                        />
                        <span style={{ color: getColor(rate), fontWeight: 500 }}>
                            {rate.toFixed(1)}%
                        </span>
                    </div>
                );
            },
        },
        {
            key: 'failed_count',
            title: '失败数量',
            dataIndex: 'failed_count',
            width: 100,
            sorter: true,
            render: (count: number) => (
                <span style={{
                    color: count > 0 ? '#f5222d' : '#52c41a',
                    fontWeight: 500
                }}>
                    {count}
                </span>
            ),
        },
        {
            key: 'start_time',
            title: '开始时间',
            dataIndex: 'start_time',
            width: 180,
            sorter: true,
            render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
        },
        {
            key: 'end_time',
            title: '结束时间',
            dataIndex: 'end_time',
            width: 180,
            sorter: true,
            render: (time: string) => time ? dayjs(time).format('YYYY-MM-DD HH:mm:ss') : '-',
        },
        {
            key: 'duration',
            title: '执行时长',
            dataIndex: 'duration',
            width: 120,
            sorter: true,
            render: (_: any, record: TaskGroupItem) => {
                if (!record.start_time || !record.end_time) return '-';
                
                const totalSeconds = dayjs(record.end_time).diff(dayjs(record.start_time), 'second');
                
                if (totalSeconds < 60) {
                    // 不足一分钟时显示xx秒
                    return `${totalSeconds}秒`;
                } else if (totalSeconds < 3600) {
                    // 超过一分钟不足一小时时显示xx分xx秒
                    const minutes = Math.floor(totalSeconds / 60);
                    const seconds = totalSeconds % 60;
                    return `${minutes}分${seconds}秒`;
                } else if (totalSeconds < 86400) {
                    // 超过一小时不足一天时显示xx时xx分xx秒
                    const hours = Math.floor(totalSeconds / 3600);
                    const minutes = Math.floor((totalSeconds % 3600) / 60);
                    const seconds = totalSeconds % 60;
                    return `${hours}时${minutes}分${seconds}秒`;
                } else {
                    // 超过一天时显示xx天xx时xx分
                    const days = Math.floor(totalSeconds / 86400);
                    const hours = Math.floor((totalSeconds % 86400) / 3600);
                    const minutes = Math.floor((totalSeconds % 3600) / 60);
                    return `${days}天${hours}时${minutes}分`;
                }
            },
        },
        {
            key: 'actions',
            title: '操作',
            fixed: 'right',
            width: 200,
            render: (_: any, record: TaskGroupItem) => (
                <Space size="small">
                    <Button
                        type="text"
                        size="small"
                        icon={<EyeOutlined />}
                        onClick={() => handleViewDetails(record)}
                    >
                        详情
                    </Button>
                    {record.report_url && (
                        <Button
                            type="text"
                            size="small"
                            icon={<LinkOutlined />}
                            onClick={() => window.open(record.report_url, '_blank')}
                        >
                            报告
                        </Button>
                    )}
                    {record.devops_url && (
                        <Button
                            type="text"
                            size="small"
                            icon={<LinkOutlined />}
                            onClick={() => window.open(record.devops_url, '_blank')}
                        >
                            DevOps
                        </Button>
                    )}
                </Space>
            ),
        },
    ];

    // 搜索处理
    const handleSearch = (values: Record<string, any>) => {
        const filter: Record<string, any> = {};

        // 处理任务名称搜索
        if (values.task_name) {
            filter.task_name = values.task_name;
        }

        // 处理成功率范围
        if (values.success_rate_range) {
            const range = values.success_rate_range.split('-');
            if (range.length === 2) {
                filter.success_rate_min = parseFloat(range[0]);
                filter.success_rate_max = parseFloat(range[1]);
            }
        }

        // 处理用例数量范围
        if (values.case_count_range) {
            const range = values.case_count_range.split('-');
            if (range.length === 2) {
                filter.case_count_min = parseInt(range[0]);
                filter.case_count_max = parseInt(range[1]);
            }
        }

        // 处理日期范围
        if (values.date_range && values.date_range.length === 2) {
            filter.start_time_start = values.date_range[0].format('YYYY-MM-DD');
            filter.start_time_end = values.date_range[1].format('YYYY-MM-DD');
        }

        fetchTaskGroups({
            filter,
            page: 1,
            limit: taskGroupsFilter.limit,
            sort: { [sortField]: sortOrder }
        });
    };

    // 重置搜索
    const handleReset = () => {
        fetchTaskGroups({
            page: 1,
            limit: taskGroupsFilter.limit,
            sort: { [sortField]: sortOrder }
        });
    };

    // 分页处理
    const handlePageChange = (page: number, pageSize: number) => {
        fetchTaskGroups({
            ...taskGroupsFilter,
            page,
            limit: pageSize,
            sort: { [sortField]: sortOrder }
        });
    };

    // 查看详情
    const handleViewDetails = (record: TaskGroupItem) => {
        Modal.info({
            title: `任务详情 - ${record.task_name}`,
            width: 800,
            content: (
                <div style={{ marginTop: 16 }}>
                    <Row gutter={16}>
                        <Col span={12}>
                            <div style={{ marginBottom: 16 }}>
                                <div style={{ marginBottom: 8 }}>
                                    <strong>任务名称：</strong>
                                    <span>{record.task_name}</span>
                                </div>
                                <div style={{ marginBottom: 8 }}>
                                    <strong>用例数量：</strong>
                                    <span style={{ color: '#1890ff', fontWeight: 500 }}>{record.case_count}</span>
                                </div>
                                <div style={{ marginBottom: 8 }}>
                                    <strong>失败数量：</strong>
                                    <span style={{ color: record.failed_count > 0 ? '#f5222d' : '#52c41a' }}>
                                        {record.failed_count}
                                    </span>
                                </div>
                                <div style={{ marginBottom: 8 }}>
                                    <strong>成功率：</strong>
                                    <Progress
                                        percent={record.success_rate}
                                        size="small"
                                        style={{ width: 150 }}
                                    />
                                    <span style={{ marginLeft: 8 }}>{record.success_rate.toFixed(1)}%</span>
                                </div>
                            </div>
                        </Col>
                        <Col span={12}>
                            <div style={{ marginBottom: 8 }}>
                                <strong>开始时间：</strong>
                                {dayjs(record.start_time).format('YYYY-MM-DD HH:mm:ss')}
                            </div>
                            <div style={{ marginBottom: 8 }}>
                                <strong>结束时间：</strong>
                                {record.end_time ? dayjs(record.end_time).format('YYYY-MM-DD HH:mm:ss') : '进行中'}
                            </div>
                            <div style={{ marginBottom: 8 }}>
                                <strong>报告URL：</strong>
                                {record.report_url ? (
                                    <a href={record.report_url} target="_blank" rel="noopener noreferrer">
                                        查看报告
                                    </a>
                                ) : '无'}
                            </div>
                            <div style={{ marginBottom: 8 }}>
                                <strong>DevOps URL：</strong>
                                {record.devops_url ? (
                                    <a href={record.devops_url} target="_blank" rel="noopener noreferrer">
                                        查看DevOps
                                    </a>
                                ) : '无'}
                            </div>
                        </Col>
                    </Row>
                </div>
            ),
        });
    };


    // 刷新数据
    const handleRefresh = () => {
        fetchTaskGroups({
            sort: { [sortField]: sortOrder }
        });
        loadStats();
    };

    // 移除前端计算的统计函数
    // const getStats = () => { ... }

    return (
        <div>
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 24
            }}>
                <Title level={3} style={{ margin: 0 }}>任务视角</Title>
                <Space>
                    <Button
                        icon={<ReloadOutlined />}
                        onClick={handleRefresh}
                    >
                        刷新
                    </Button>
                </Space>
            </div>

            {/* 统计卡片 */}
            <Row gutter={16} style={{ marginBottom: 24 }}>
                <Col xs={24} sm={12} md={6}>
                    <Card>
                        <Statistic
                            title="总任务数"
                            value={stats.total_tasks}
                            valueStyle={{ color: '#1890ff' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card>
                        <Statistic
                            title="今日执行任务"
                            value={stats.today_tasks}
                            valueStyle={{ color: '#722ed1' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card>
                        <Statistic
                            title="平均成功率"
                            value={stats.avg_success_rate}
                            precision={1}
                            suffix="%"
                            valueStyle={{ color: '#faad14' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card>
                        <Statistic
                            title="平均执行时长"
                            value={stats.avg_duration}
                            precision={1}
                            suffix="秒"
                            valueStyle={{ color: '#13c2c2' }}
                        />
                    </Card>
                </Col>
            </Row>



            {/* 搜索筛选区域 */}
            <SearchFilter
                fields={searchFields}
                onSearch={handleSearch}
                onReset={handleReset}
                loading={taskGroupsLoading}
            />

            {/* 数据表格 */}
            <DataTable
                rowKey="task_id"
                columns={columns}
                data={taskGroups}
                loading={taskGroupsLoading}
                total={taskGroupsTotal}
                current={taskGroupsFilter.page}
                pageSize={taskGroupsFilter.limit}
                onPageChange={handlePageChange}
                onSortChange={(field, order) => {
                    if (field && order) {
                        const sortOrder = order === 'ascend' ? 'asc' : 'desc';
                        handleSortChange(field, sortOrder);
                    }
                }}
                style={{ marginTop: 16 }}
            />
        </div>
    );
};

export default TaskView; 