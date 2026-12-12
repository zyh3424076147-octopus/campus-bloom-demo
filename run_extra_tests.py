"""补充测试：注册、空回复、发帖表单校验、退出登录。"""
import os
import secrets

import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "campus_forum.settings")
from django.conf import settings
from django.core.management import call_command

settings.DATABASES["default"]["NAME"] = ":memory:"
settings.ALLOWED_HOSTS = ["testserver"]
django.setup()
call_command("migrate", verbosity=0)
TEST_PASSWORD = secrets.token_urlsafe(20)

from django.test import Client  # noqa: E402
from django.contrib.auth.models import User  # noqa: E402

from forum.models import Post, Reply  # noqa: E402


def main():
    client = Client()

    # 1. 注册新用户 C
    User.objects.filter(username="C").delete()
    resp = client.post(
        "/register/",
        {
            "username": "C",
            "password1": TEST_PASSWORD,
            "password2": TEST_PASSWORD,
        },
    )
    user_exists = User.objects.filter(username="C").exists()
    logged_in = "_auth_user_id" in client.session
    print(f"[{'PASS' if resp.status_code in (200, 302) else 'FAIL'}] 注册 C 提交成功 ({resp.status_code})")
    print(f"[{'PASS' if user_exists else 'FAIL'}] C 已入库")
    print(f"[{'PASS' if logged_in else 'FAIL'}] 注册后自动登录")

    # 2. 重名注册被拒
    client2 = Client()
    resp = client2.post(
        "/register/",
        {"username": "C", "password1": TEST_PASSWORD, "password2": TEST_PASSWORD},
    )
    body = resp.content.decode()
    print(f"[{'PASS' if '已经被占用' in body else 'FAIL'}] 重名注册有中文提示")

    # 3. 空回复被拒绝
    post = Post.objects.create(title="Test", content="Test", author=User.objects.get(username="C"))
    before = Reply.objects.filter(post=post).count()
    resp = client.post(f"/post/{post.pk}/reply/", {"content": "   "})
    after = Reply.objects.filter(post=post).count()
    print(f"[{'PASS' if before == after else 'FAIL'}] 空白回复不入库 ({before}->{after})")
    print(f"[{'PASS' if resp.status_code == 200 else 'FAIL'}] 空白回复留在详情页 ({resp.status_code})")

    # 4. 正常回复依然可用
    resp = client.post(f"/post/{post.pk}/reply/", {"content": "C 的测试回复"})
    ok = Reply.objects.filter(post=post, content="C 的测试回复").exists()
    print(f"[{'PASS' if ok else 'FAIL'}] C 能正常回复")
    Reply.objects.filter(content="C 的测试回复").delete()

    # 5. 空标题发帖被拒
    n = Post.objects.count()
    resp = client.post("/post/new/", {"title": "", "content": "内容"})
    print(f"[{'PASS' if Post.objects.count() == n else 'FAIL'}] 空标题无法发帖")

    # 6. 退出登录
    client.post("/accounts/logout/")
    print(f"[{'PASS' if '_auth_user_id' not in client.session else 'FAIL'}] 退出后会话清空")

    # 清理
    User.objects.filter(username="C").delete()
    print("\n补充测试结束 ✅")


if __name__ == "__main__":
    main()
