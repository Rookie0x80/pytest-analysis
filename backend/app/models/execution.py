from sqlalchemy import Column, Integer, String, Text, TIMESTAMP, Float, ForeignKey
from sqlalchemy.orm import relationship
from .base import BaseModel


class Execution(BaseModel):
    """执行记录模型"""
    __tablename__ = 'executions'

    id = Column(Integer, primary_key=True, autoincrement=True)
    pytest_case_id = Column(Text, nullable=False, comment="关联测试用例ID")
    task_name = Column(Text, nullable=False, comment="任务名称")
    status = Column(String(20), nullable=False, comment="执行状态")
    start_time = Column(TIMESTAMP, nullable=False, comment="开始时间")
    end_time = Column(TIMESTAMP, nullable=True, comment="结束时间")
    duration = Column(Float, nullable=True, comment="执行时长(秒)")
    report_url = Column(Text, nullable=True, comment="报告URL")
    devops_url = Column(Text, nullable=True, comment="DevOps平台URL")

    def __repr__(self):
        return f"<Execution(id={self.id}, case_id={self.pytest_case_id}, task_name={self.task_name}, status={self.status})>" 