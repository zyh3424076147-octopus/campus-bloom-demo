from django.conf import settings
from django.db import models
from django.urls import reverse


class Post(models.Model):
    """帖子"""

    title = models.CharField("标题", max_length=120)
    content = models.TextField("正文")
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="posts",
        verbose_name="作者",
    )
    created_at = models.DateTimeField("发布时间", auto_now_add=True)

    class Meta:
        verbose_name = "帖子"
        verbose_name_plural = "帖子"
        ordering = ["-created_at"]  # 最新的在最上面

    def __str__(self):
        return self.title

    def get_absolute_url(self):
        return reverse("forum:post_detail", args=[self.pk])

    @property
    def reply_count(self):
        return self.replies.count()


class Reply(models.Model):
    """回复"""

    post = models.ForeignKey(
        Post,
        on_delete=models.CASCADE,
        related_name="replies",
        verbose_name="所属帖子",
    )
    content = models.TextField("内容")
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="replies",
        verbose_name="作者",
    )
    created_at = models.DateTimeField("回复时间", auto_now_add=True)

    class Meta:
        verbose_name = "回复"
        verbose_name_plural = "回复"
        ordering = ["created_at"]  # 最早的在上面，像楼层

    def __str__(self):
        return f"回复 #{self.pk}"
