from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from ..models.pytest_case import PytestCase
from ..schemas.pytest_case import (
    PytestCaseCreate, 
    PytestCaseBatchCreate, 
    CategoryStatsResponse, 
    EpicInfo, 
    FeatureInfo, 
    StoryInfo
)
from ..schemas.common import QueryFilter, BatchCreateResponse, QueryResponse


class PytestCaseService:
    """测试用例服务"""
    
    def __init__(self, db: Session):
        self.db = db
    
    def create_cases(self, batch_data: PytestCaseBatchCreate) -> BatchCreateResponse:
        """批量创建测试用例"""
        created_items = []
        failed_items = []
        
        for case_data in batch_data.cases:
            try:
                # 检查是否已存在
                existing = self.db.query(PytestCase).filter(
                    PytestCase.case_id == case_data.case_id
                ).first()
                
                if existing:
                    failed_items.append({
                        "case_id": case_data.case_id,
                        "error": "Case already exists"
                    })
                    continue
                
                # 创建新用例
                db_case = PytestCase(**case_data.model_dump())
                self.db.add(db_case)
                self.db.flush()  # 获取ID但不提交
                
                created_items.append(db_case.to_dict())
                
            except Exception as e:
                failed_items.append({
                    "case_id": getattr(case_data, 'case_id', 'unknown'),
                    "error": str(e)
                })
        
        # 提交所有成功的记录
        if created_items:
            self.db.commit()
        else:
            self.db.rollback()
        
        return BatchCreateResponse(
            created_count=len(created_items),
            failed_count=len(failed_items),
            created_items=created_items,
            failed_items=failed_items
        )
    
    def query_cases(self, query_filter: QueryFilter) -> QueryResponse:
        """查询测试用例"""
        query = self.db.query(PytestCase)
        
        # 应用过滤条件
        if query_filter.filter:
            for key, value in query_filter.filter.items():
                if key == 'keyword':
                    # 关键词搜索：在多个字段中进行模糊匹配
                    if value and value.strip():
                        keyword = f"%{value.strip()}%"
                        search_conditions = [
                            PytestCase.case_id.ilike(keyword),
                            PytestCase.title.ilike(keyword),
                            PytestCase.author.ilike(keyword),
                            PytestCase.description.ilike(keyword),
                        ]
                        query = query.filter(or_(*search_conditions))
                elif hasattr(PytestCase, key):
                    if isinstance(value, list):
                        query = query.filter(getattr(PytestCase, key).in_(value))
                    else:
                        query = query.filter(getattr(PytestCase, key) == value)
        
        # 获取总数
        total = query.count()
        
        # 应用排序
        if query_filter.sort:
            for field, direction in query_filter.sort.items():
                if hasattr(PytestCase, field):
                    attr = getattr(PytestCase, field)
                    if direction.lower() == 'desc':
                        query = query.order_by(attr.desc())
                    else:
                        query = query.order_by(attr.asc())
        
        # 应用分页
        if query_filter.page and query_filter.limit:
            offset = (query_filter.page - 1) * query_filter.limit
            query = query.offset(offset).limit(query_filter.limit)
        
        items = [item.to_dict() for item in query.all()]
        
        return QueryResponse(total=total, items=items)

    def get_category_stats(self) -> CategoryStatsResponse:
        """获取用例类别统计"""
        # 获取所有用例
        cases = self.db.query(PytestCase).all()
        
        # 构建嵌套统计数据结构
        epic_stats = {}
        
        for case in cases:
            epic = case.epic.strip() if case.epic else ""
            feature = case.feature.strip() if case.feature else ""
            story = case.story.strip() if case.story else ""
            
            # 处理异常场景
            # 如果epic为空，不进行统计
            if not epic:
                continue
            
            # 初始化 epic
            if epic not in epic_stats:
                epic_stats[epic] = {
                    'name': epic,
                    'case_count': 0,
                    'features': {}
                }
            
            # 递增epic计数
            epic_stats[epic]['case_count'] += 1
            
            # 如果feature为空，只统计epic信息
            if not feature:
                continue
            
            # 初始化 feature
            if feature not in epic_stats[epic]['features']:
                epic_stats[epic]['features'][feature] = {
                    'name': feature,
                    'case_count': 0,
                    'stories': {}
                }
            
            # 递增feature计数
            epic_stats[epic]['features'][feature]['case_count'] += 1
            
            # 如果story为空，只统计epic和feature信息
            if not story:
                continue
            
            # 初始化 story
            if story not in epic_stats[epic]['features'][feature]['stories']:
                epic_stats[epic]['features'][feature]['stories'][story] = {
                    'name': story,
                    'case_count': 0
                }
            
            # 递增story计数
            epic_stats[epic]['features'][feature]['stories'][story]['case_count'] += 1
        
        # 转换为响应格式
        epics = []
        for epic_data in epic_stats.values():
            features = []
            for feature_data in epic_data['features'].values():
                stories = [
                    StoryInfo(
                        name=story_data['name'],
                        case_count=story_data['case_count']
                    )
                    for story_data in feature_data['stories'].values()
                ]
                
                features.append(FeatureInfo(
                    name=feature_data['name'],
                    case_count=feature_data['case_count'],
                    stories=stories
                ))
            
            epics.append(EpicInfo(
                name=epic_data['name'],
                case_count=epic_data['case_count'],
                features=features
            ))
        
        # 计算总体统计（只统计有效的用例）
        total_cases = sum(1 for case in cases if case.epic and case.epic.strip())
        total_epics = len(epic_stats)
        total_features = sum(len(epic['features']) for epic in epic_stats.values())
        total_stories = sum(
            len(feature['stories']) 
            for epic in epic_stats.values() 
            for feature in epic['features'].values()
        )
        
        return CategoryStatsResponse(
            total_cases=total_cases,
            total_epics=total_epics,
            total_features=total_features,
            total_stories=total_stories,
            epics=epics
        )
    
    def update_case(self, case_id: int, updates: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """更新测试用例"""
        db_case = self.db.query(PytestCase).filter(PytestCase.id == case_id).first()
        if not db_case:
            return None
        
        # 过滤不允许更新的字段
        filtered_updates = {
            k: v for k, v in updates.items() 
            if k not in PytestCase.update_exclude_fields
        }
        
        for key, value in filtered_updates.items():
            if hasattr(db_case, key):
                setattr(db_case, key, value)
        
        self.db.commit()
        self.db.refresh(db_case)
        
        return db_case.to_dict()
    
    def delete_case(self, case_id: int) -> bool:
        """删除测试用例"""
        db_case = self.db.query(PytestCase).filter(PytestCase.id == case_id).first()
        if not db_case:
            return False
        
        self.db.delete(db_case)
        self.db.commit()
        
        return True 