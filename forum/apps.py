# 让 Django 把用户/帖子/回复的字段名显示成中文（后台和管理页）
from django.apps import AppConfig


class ForumConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "forum"
    verbose_name = "校园论坛"
