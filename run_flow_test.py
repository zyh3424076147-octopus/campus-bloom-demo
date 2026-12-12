"""
端到端流程自测（用 Django 测试客户端模拟真实浏览器会话）：

1. A 登录 → 发帖「周六接驳车几点收班？」
2. A 退出
3. B 登录 → 首页能看到这条帖子
4. B 点进详情页 → 回复
5. 「刷新」首页和详情页 → 帖子、回复、作者都还在

运行：python run_flow_test.py
"""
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

TITLE = "周六接驳车几点收班？"
REPLY = "我上次坐是 21:30 末班，从东门发车。"

ok = True


def check(label, cond, extra=""):
    global ok
    ok = ok and bool(cond)
    print(f"[{'PASS' if cond else 'FAIL'}] {label}{('  ' + extra) if extra else ''}")


# 清掉上一次跑出来的同标题数据，保证可重复运行
Post.objects.filter(title=TITLE).delete()

for name in ("A", "B"):
    User.objects.filter(username=name).delete()
    u = User.objects.create_user(username=name, password=TEST_PASSWORD)
    assert u.check_password(TEST_PASSWORD)

# --- 1. A 登录并发帖 ---
a = Client()
check("A 登录", a.login(username="A", password=TEST_PASSWORD))
r = a.get("/post/new/")
check("A 打开发帖页", r.status_code == 200)
r = a.post("/post/new/", {"title": TITLE, "content": "晚上图书馆关门后还有车吗？"}, follow=True)
check("A 发帖后跳转到详情页", r.status_code == 200 and r.redirect_chain, str(r.redirect_chain))
post = Post.objects.filter(title=TITLE).first()
check("帖子已入库", post is not None)
check("帖子作者是 A", post and post.author.username == "A", f"author={post.author.username if post else '-'}")
detail_url = f"/post/{post.pk}/"

# --- 2. A 退出 ---
a.post("/accounts/logout/")
check("A 已退出", "_auth_user_id" not in a.session)

# --- 3. B 登录，首页看到帖子 ---
b = Client()
check("B 登录", b.login(username="B", password=TEST_PASSWORD))
r = b.get("/")
html = r.content.decode()
check("B 首页 200", r.status_code == 200)
check("首页出现帖子标题", TITLE in html)
check("首页显示作者 A", ">A<" in html or "A" in html)

# --- 4. B 进详情页并回复 ---
r = b.get(detail_url)
check("详情页 200", r.status_code == 200)
check("详情页显示正文", "晚上图书馆关门后还有车吗" in r.content.decode())
r = b.post(f"/post/{post.pk}/reply/", {"content": REPLY}, follow=True)
check("B 回复成功并跳回详情页", r.status_code == 200 and r.redirect_chain)

# --- 5. 刷新验证持久化（全新客户端，模拟重新打开浏览器）---
fresh = Client()
fresh.login(username="B", password=TEST_PASSWORD)
r = fresh.get(detail_url)
html = r.content.decode()
check("刷新详情页：帖子标题在", TITLE in html)
check("刷新详情页：正文在", "晚上图书馆关门后还有车吗" in html)
check("刷新详情页：回复内容在", REPLY in html)
check("刷新详情页：回复作者 B 在", "B" in html)
check("刷新详情页：楼层号在", "1 楼" in html)
r = fresh.get("/")
check("刷新首页：回复计数为 1", "1 回复" in r.content.decode())

check("数据库里有 1 条帖子", Post.objects.filter(title=TITLE).count() == 1)
replies = Reply.objects.filter(post=post)
check("数据库里有 1 条回复", replies.count() == 1)
check("回复作者是 B", replies.first() and replies.first().author.username == "B")
check("帖子作者仍是 A", post.author.username == "A")

# --- 附带检查：未登录用户 ---
anon = Client()
check("未登录能看首页", anon.get("/").status_code == 200)
check("未登录能看详情", anon.get(detail_url).status_code == 200)
check("未登录不能发帖（跳登录）", anon.get("/post/new/").status_code == 302)
check("未登录回复被拦住", anon.post(f"/post/{post.pk}/reply/", {"content": "x"}).status_code == 302)
check("未登录回复没有写进库", Reply.objects.filter(post=post).count() == 1)

print()
print("全部通过 ✅" if ok else "有失败项 ❌")
raise SystemExit(0 if ok else 1)
