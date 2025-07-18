#!/usr/bin/env python3
"""
数据库初始化脚本
删除并重新创建 cases 和 executions 表
"""
import os
import sys
from sqlalchemy import text

# 添加项目路径到sys.path
sys.path.append(os.path.dirname(__file__))

from app.core.database import engine, Base
from app.models import PytestCase, Execution


def init_database():
    """初始化数据库表"""
    print("开始数据库初始化...")
    
    try:
        with engine.connect() as connection:
            # 开启事务
            with connection.begin():
                print("1. 删除现有表...")
                
                # 删除executions表（需要先删除，因为它可能引用cases表）
                connection.execute(text("DROP TABLE IF EXISTS executions CASCADE"))
                print("   - 删除 executions 表成功")
                
                # 删除cases表
                connection.execute(text("DROP TABLE IF EXISTS cases CASCADE"))
                print("   - 删除 cases 表成功")
                
                print("2. 重新创建表...")
                
                # 创建新表
                # 只创建指定的模型表
                PytestCase.__table__.create(bind=connection)
                print("   - 创建 cases 表成功")
                
                Execution.__table__.create(bind=connection)
                print("   - 创建 executions 表成功")
                
        print("3. 数据库初始化完成！")
        print("\n表结构信息：")
        print("- cases 表：存储pytest测试用例信息")
        print("- executions 表：存储测试执行记录")
        
    except Exception as e:
        print(f"❌ 数据库初始化失败: {e}")
        raise


def check_database_connection():
    """检查数据库连接"""
    try:
        with engine.connect() as connection:
            result = connection.execute(text("SELECT version()"))
            version = result.fetchone()[0]
            print(f"✅ 数据库连接成功: {version}")
            return True
    except Exception as e:
        print(f"❌ 数据库连接失败: {e}")
        return False


def verify_tables():
    """验证表是否创建成功"""
    try:
        with engine.connect() as connection:
            # 检查表是否存在
            result = connection.execute(text("""
                SELECT table_name 
                FROM information_schema.tables 
                WHERE table_schema = 'public' 
                AND table_name IN ('cases', 'executions')
                ORDER BY table_name
            """))
            
            tables = [row[0] for row in result.fetchall()]
            
            print("\n✅ 表验证结果：")
            if 'cases' in tables:
                print("   - cases 表存在")
            else:
                print("   - ❌ cases 表不存在")
                
            if 'executions' in tables:
                print("   - executions 表存在")
            else:
                print("   - ❌ executions 表不存在")
                
            return len(tables) == 2
            
    except Exception as e:
        print(f"❌ 表验证失败: {e}")
        return False


if __name__ == "__main__":
    print("=" * 50)
    print("Pytest管理平台 - 数据库初始化脚本")
    print("=" * 50)
    
    # 检查数据库连接
    if not check_database_connection():
        sys.exit(1)
    
    # 询问用户确认
    print("\n⚠️  警告：此操作将删除现有的 cases 和 executions 表及其所有数据！")
    confirm = input("是否继续？(y/N): ").strip().lower()
    
    if confirm not in ['y', 'yes']:
        print("操作已取消")
        sys.exit(0)
    
    try:
        # 执行初始化
        init_database()
        
        # 验证结果
        if verify_tables():
            print("\n🎉 数据库初始化完成！可以开始使用系统了。")
        else:
            print("\n❌ 表验证失败，请检查数据库状态")
            
    except Exception as e:
        print(f"\n❌ 初始化过程中出现错误: {e}")
        sys.exit(1) 