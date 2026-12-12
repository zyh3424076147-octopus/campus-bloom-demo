from django import forms
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth.models import User

from .models import Post, Reply


class PostForm(forms.ModelForm):
    class Meta:
        model = Post
        fields = ["title", "content"]
        widgets = {
            "title": forms.TextInput(
                attrs={"placeholder": "一句话说清楚问题，例如：周六接驳车几点收班？"}
            ),
            "content": forms.Textarea(
                attrs={"rows": 6, "placeholder": "补充细节：时间、地点、已经试过什么……"}
            ),
        }


class ReplyForm(forms.ModelForm):
    class Meta:
        model = Reply
        fields = ["content"]
        widgets = {
            "content": forms.Textarea(
                attrs={"rows": 3, "placeholder": "写下你的回复……"}
            ),
        }


class RegisterForm(UserCreationForm):
    """注册：只需要用户名 + 两次密码"""

    class Meta:
        model = User
        fields = ["username"]
        labels = {"username": "用户名"}
        help_texts = {"username": "150 个字符以内，可用字母、数字和 @/./+/-/_"}

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields["username"].help_text = "150 个字符以内，可用字母、数字和 @/./+/-/_"
        self.fields["password1"].label = "密码"
        self.fields["password2"].label = "确认密码"
        self.fields["password1"].help_text = "至少 8 位，不要是纯数字或太常见。"
        self.fields["password2"].help_text = "再输入一次同样的密码。"
