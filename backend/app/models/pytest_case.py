from sqlalchemy import Column, Integer, String, Text, ARRAY
from .base import BaseModel


class PytestCase(BaseModel):
    """测试用例模型"""
    __tablename__ = 'cases'

    id = Column(Integer, primary_key=True, autoincrement=True)
    branch = Column(Text, nullable=False, comment="分支")
    case_id = Column(Text, nullable=False, unique=True, comment="用例ID")
    priority = Column(Text, nullable=False, comment="优先级")
    title = Column(Text, nullable=False, comment="用例标题")
    description = Column(Text, nullable=False, comment="用例描述")
    author = Column(Text, nullable=False, comment="作者")
    marks = Column(ARRAY(Text), nullable=False, default=[], comment="标记数组")
    epic = Column(Text, nullable=False, comment="一级目录名")
    feature = Column(Text, nullable=False, comment="二级目录")
    story = Column(Text, nullable=False, comment="三级目录")
    tp_ids = Column(ARRAY(Text), nullable=False, default=[], comment="TP平台ID数组")
    tp_desc = Column(Text, nullable=False, comment="TP平台描述")
    tp_title = Column(Text, nullable=False, comment="TP平台标题")

    # 排除字段配置
    update_exclude_fields = {'id', 'created_at', 'updated_at'}
    dump_exclude_fields = set()

    def __repr__(self):
        return f"<PytestCase(case_id={self.case_id}, title={self.title}, author={self.author})>" 