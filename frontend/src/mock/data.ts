import { PytestCase } from '../types/pytestCase';
import { Execution } from '../types/execution';

// 模拟数据生成器
class MockDataGenerator {
  private static instance: MockDataGenerator;
  private mockCases: PytestCase[] = [];
  private mockExecutions: Execution[] = [];

  private constructor() {
    this.generateMockCases();
    this.generateMockExecutions();
  }

  public static getInstance(): MockDataGenerator {
    if (!MockDataGenerator.instance) {
      MockDataGenerator.instance = new MockDataGenerator();
    }
    return MockDataGenerator.instance;
  }

  // 生成模拟测试用例数据
  private generateMockCases(): void {
    const branches = ['main', 'develop', 'release', 'feature/new-ui'];
    const priorities = ['BVT', 'Level1', 'Level2'];
    const authors = ['张三', '李四', '王五', '赵六', '钱七'];
    const epics = ['用户管理', '订单系统', '支付模块', '商品管理', '报表中心'];
    const features = ['登录', '注册', '购物车', '结算', '搜索', '推荐'];
    const stories = ['基础功能', '权限控制', '数据验证', '异常处理', '性能优化'];
    const marksList = [
      ['smoke', 'critical'],
      ['regression', 'api'],
      ['ui', 'e2e'],
      ['unit', 'integration'],
      ['performance', 'security'],
      ['smoke', 'regression', 'critical'],
      ['api', 'integration'],
      ['ui', 'e2e', 'visual'],
    ];

    for (let i = 1; i <= 50; i++) {
      const branch = branches[Math.floor(Math.random() * branches.length)];
      const priority = priorities[Math.floor(Math.random() * priorities.length)];
      const author = authors[Math.floor(Math.random() * authors.length)];
      const epic = epics[Math.floor(Math.random() * epics.length)];
      const feature = features[Math.floor(Math.random() * features.length)];
      const story = stories[Math.floor(Math.random() * stories.length)];
      const marks = marksList[Math.floor(Math.random() * marksList.length)];
      
      const createdDate = new Date();
      createdDate.setDate(createdDate.getDate() - Math.floor(Math.random() * 30));

      const mockCase: PytestCase = {
        id: i,
        branch,
        case_id: `./tests/test_${epic.toLowerCase().replace(/\s+/g, '_')}/test_${feature.toLowerCase()}.py::Test${feature}::test_${story.toLowerCase().replace(/\s+/g, '_')}_${i}`,
        priority,
        title: `测试${epic}的${feature}功能 - ${story}`,
        description: `验证${epic}模块中${feature}功能的${story}是否正常工作，确保系统稳定性和用户体验。`,
        author,
        marks,
        epic,
        feature,
        story,
        tp_ids: [`TP-${1000 + i}`, `TP-${2000 + i}`],
        tp_desc: `${epic} - ${feature}功能测试计划`,
        tp_title: `${feature}${story}测试用例`,
        created_at: createdDate.toISOString(),
        updated_at: createdDate.toISOString(),
      };

      this.mockCases.push(mockCase);
    }
  }

  // 生成模拟执行记录数据
  private generateMockExecutions(): void {
    const statuses = ['passed', 'failed', 'skipped', 'error'];
    const statusWeights = [0.7, 0.2, 0.08, 0.02]; // 70%通过，20%失败，8%跳过，2%错误
    const taskNames = ['登录功能测试', '用户注册流程', '商品搜索验证', '订单创建测试', '支付流程验证', '数据导入任务', '权限控制测试', '性能基准测试', 'API接口测试', '前端UI测试'];

    for (let i = 1; i <= 200; i++) {
      const caseIndex = Math.floor(Math.random() * this.mockCases.length);
      const selectedCase = this.mockCases[caseIndex];
      const taskName = taskNames[Math.floor(Math.random() * taskNames.length)];
      
      // 根据权重选择状态
      let status = 'passed';
      const random = Math.random();
      let cumulative = 0;
      for (let j = 0; j < statuses.length; j++) {
        cumulative += statusWeights[j];
        if (random <= cumulative) {
          status = statuses[j];
          break;
        }
      }

      const startDate = new Date();
      startDate.setDate(startDate.getDate() - Math.floor(Math.random() * 7)); // 最近7天
      startDate.setHours(Math.floor(Math.random() * 24));
      startDate.setMinutes(Math.floor(Math.random() * 60));

      const duration = Math.random() * 300 + 5; // 5-305秒
      const endDate = new Date(startDate.getTime() + duration * 1000);

      const mockExecution: Execution = {
        id: i,
        pytest_case_id: selectedCase.case_id,
        task_name: taskName,
        status,
        start_time: startDate.toISOString(),
        end_time: status === 'running' ? undefined : endDate.toISOString(),
        duration: status === 'running' ? undefined : duration,
        report_url: Math.random() > 0.3 ? `https://reports.example.com/test-report-${i}.html` : undefined,
        devops_url: Math.random() > 0.5 ? `https://devops.example.com/pipeline/${i}` : undefined,
        created_at: startDate.toISOString(),
        updated_at: startDate.toISOString(),
      };

      this.mockExecutions.push(mockExecution);
    }

    // 按创建时间倒序排列
    this.mockExecutions.sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }

  // 获取测试用例数据
  public getCases(): PytestCase[] {
    return [...this.mockCases];
  }

  // 获取执行记录数据
  public getExecutions(): Execution[] {
    return [...this.mockExecutions];
  }

  // 根据ID获取测试用例
  public getCaseById(id: number): PytestCase | undefined {
    return this.mockCases.find(case_ => case_.id === id);
  }

  // 根据ID获取执行记录
  public getExecutionById(id: number): Execution | undefined {
    return this.mockExecutions.find(execution => execution.id === id);
  }

  // 添加新的测试用例
  public addCase(newCase: Omit<PytestCase, 'id' | 'created_at' | 'updated_at'>): PytestCase {
    const id = Math.max(...this.mockCases.map(c => c.id)) + 1;
    const now = new Date().toISOString();
    const case_: PytestCase = {
      ...newCase,
      id,
      created_at: now,
      updated_at: now,
    };
    this.mockCases.push(case_);
    return case_;
  }

  // 添加新的执行记录
  public addExecution(newExecution: Omit<Execution, 'id' | 'created_at' | 'updated_at'>): Execution {
    const id = Math.max(...this.mockExecutions.map(e => e.id)) + 1;
    const now = new Date().toISOString();
    const execution: Execution = {
      ...newExecution,
      id,
      created_at: now,
      updated_at: now,
    };
    this.mockExecutions.unshift(execution); // 添加到开头
    return execution;
  }

  // 更新测试用例
  public updateCase(id: number, updates: Partial<PytestCase>): PytestCase | null {
    const index = this.mockCases.findIndex(case_ => case_.id === id);
    if (index === -1) return null;

    this.mockCases[index] = {
      ...this.mockCases[index],
      ...updates,
      updated_at: new Date().toISOString(),
    };
    return this.mockCases[index];
  }

  // 更新执行记录
  public updateExecution(id: number, updates: Partial<Execution>): Execution | null {
    const index = this.mockExecutions.findIndex(execution => execution.id === id);
    if (index === -1) return null;

    this.mockExecutions[index] = {
      ...this.mockExecutions[index],
      ...updates,
      updated_at: new Date().toISOString(),
    };
    return this.mockExecutions[index];
  }

  // 删除测试用例
  public deleteCase(id: number): boolean {
    const index = this.mockCases.findIndex(case_ => case_.id === id);
    if (index === -1) return false;

    this.mockCases.splice(index, 1);
    return true;
  }

  // 删除执行记录
  public deleteExecution(id: number): boolean {
    const index = this.mockExecutions.findIndex(execution => execution.id === id);
    if (index === -1) return false;

    this.mockExecutions.splice(index, 1);
    return true;
  }
}

export const mockDataGenerator = MockDataGenerator.getInstance(); 