"""
数据库初始化工具模块
提供数据库表的删除和重新创建功能
"""
from sqlalchemy import text
from ..core.database import engine
from ..models import PytestCase, Execution


def drop_and_create_tables(verbose: bool = True) -> bool:
    """
    删除并重新创建 cases 和 executions 表
    
    Args:
        verbose: 是否输出详细信息
        
    Returns:
        bool: 操作是否成功
    """
    try:
        with engine.connect() as connection:
            with connection.begin():
                if verbose:
                    print("删除现有表...")
                
                # 删除表（executions表先删除，避免外键约束问题）
                connection.execute(text("DROP TABLE IF EXISTS executions CASCADE"))
                connection.execute(text("DROP TABLE IF EXISTS cases CASCADE"))
                
                if verbose:
                    print("重新创建表...")
                
                # 重新创建表
                PytestCase.__table__.create(bind=connection)
                Execution.__table__.create(bind=connection)
                
                if verbose:
                    print("表创建成功：cases, executions")
                
        return True
        
    except Exception as e:
        if verbose:
            print(f"操作失败: {e}")
        raise


def check_tables_exist() -> dict:
    """
    检查表是否存在
    
    Returns:
        dict: 包含表存在状态的字典
    """
    try:
        with engine.connect() as connection:
            result = connection.execute(text("""
                SELECT table_name 
                FROM information_schema.tables 
                WHERE table_schema = 'public' 
                AND table_name IN ('cases', 'executions')
            """))
            
            existing_tables = [row[0] for row in result.fetchall()]
            
            return {
                'cases': 'cases' in existing_tables,
                'executions': 'executions' in existing_tables,
                'all_exist': len(existing_tables) == 2
            }
            
    except Exception as e:
        return {
            'cases': False,
            'executions': False,
            'all_exist': False,
            'error': str(e)
        }


def init_test_data(verbose: bool = True) -> bool:
    """
    初始化测试数据（可选）
    
    Args:
        verbose: 是否输出详细信息
        
    Returns:
        bool: 操作是否成功
    """
    try:
        from ..core.database import SessionLocal
        
        db = SessionLocal()
        
        try:
            # 创建示例测试用例
            sample_case = PytestCase(
                branch="main",
                case_id="test_example_001",
                priority="high",
                title="示例测试用例",
                description="这是一个示例测试用例",
                author="system",
                marks=["smoke", "example"],
                epic="示例模块",
                feature="基础功能",
                story="用户登录",
                tp_ids=["TP001"],
                tp_desc="TP平台示例描述",
                tp_title="TP平台示例标题"
            )
            
            db.add(sample_case)
            db.commit()
            
            if verbose:
                print("测试数据初始化成功")
                
            return True
            
        finally:
            db.close()
            
    except Exception as e:
        if verbose:
            print(f"测试数据初始化失败: {e}")
        return False 