from django.contrib import messages
from django.contrib.auth import login
from django.contrib.auth.decorators import login_required
from django.contrib.auth.models import User
from django.shortcuts import get_object_or_404, redirect, render

from .forms import PostForm, RegisterForm, ReplyForm
from .models import Post


def post_list(request):
    posts = Post.objects.select_related("author").prefetch_related("replies")
    return render(request, "forum/post_list.html", {"posts": posts})


def post_detail(request, pk):
    post = get_object_or_404(
        Post.objects.select_related("author").prefetch_related("replies__author"), pk=pk
    )
    return render(
        request,
        "forum/post_detail.html",
        {"post": post, "replies": post.replies.all(), "form": ReplyForm()},
    )


@login_required
def post_create(request):
    if request.method == "POST":
        form = PostForm(request.POST)
        if form.is_valid():
            post = form.save(commit=False)
            post.author = request.user
            post.save()
            messages.success(request, "发布成功")
            return redirect(post)
    else:
        form = PostForm()
    return render(request, "forum/post_form.html", {"form": form})


@login_required
def reply_create(request, pk):
    post = get_object_or_404(Post, pk=pk)
    if request.method != "POST":
        return redirect(post)

    form = ReplyForm(request.POST)
    if form.is_valid():
        reply = form.save(commit=False)
        reply.post = post
        reply.author = request.user
        reply.save()
        messages.success(request, "回复成功")
        return redirect(post)

    # 回复为空之类的错误：留在详情页并回显错误
    messages.error(request, "回复内容不能为空。")
    return render(
        request,
        "forum/post_detail.html",
        {"post": post, "replies": post.replies.all(), "form": form},
    )


def register(request):
    if request.user.is_authenticated:
        return redirect("forum:post_list")

    if request.method == "POST":
        form = RegisterForm(request.POST)
        if form.is_valid():
            user = form.save()
            login(request, user)
            messages.success(request, f"欢迎，{user.username}！")
            return redirect("forum:post_list")
    else:
        form = RegisterForm()

    # 账号已存在时补一句更易懂的提示
    if request.method == "POST" and "username" in form.errors:
        name = request.POST.get("username", "").strip()
        if name and User.objects.filter(username=name).exists():
            form.add_error("username", "这个用户名已经被占用了，换一个吧。")

    return render(request, "forum/register.html", {"form": form})
