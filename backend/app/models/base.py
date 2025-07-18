from sqlalchemy import Column, Integer, TIMESTAMP
from sqlalchemy.ext.declarative import declared_attr
from datetime import datetime
from ..core.database import Base


class BaseModel(Base):
    """基础模型类"""
    __abstract__ = True
    
    @declared_attr
    def __tablename__(cls):
        return cls.__name__.lower()
    
    created_at = Column(TIMESTAMP, default=datetime.utcnow, nullable=False)
    updated_at = Column(TIMESTAMP, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    
    def to_dict(self):
        """转换为字典"""
        return {
            column.name: getattr(self, column.name)
            for column in self.__table__.columns
        } 