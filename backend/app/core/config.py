from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    # 应用配置
    app_name: str = "Pytest管理平台"
    app_version: str = "1.0.0"
    debug: bool = False
    
    # 数据库配置
    database_url: str = "postgresql://pytest:asdf123.@10.74.57.39:5432/pytest"
    database_echo: bool = False
    
    # Redis配置
    redis_url: str = "redis://localhost:6379/0"
    
    # API配置
    api_v1_prefix: str = "/api/v1"
    cors_origins: list = ["http://localhost:3000"]
    
    # 安全配置
    secret_key: str = "your-secret-key-here"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    
    class Config:
        env_file = ".env"
        case_sensitive = False


settings = Settings() 