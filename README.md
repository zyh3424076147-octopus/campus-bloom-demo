# 正开花 · 校园论坛（Django 版）

本版本支持注册、登录、发帖、跟帖，以及刷新后查看同一份数据。Django 和 SQLite 运行在启动项目的电脑上。

## Windows 启动

1. 安装 Python 3.10 或更高版本，确认在终端能运行 `python --version`。
2. 下载这个分支的 ZIP 并完全解压，双击与 `manage.py` 同目录的 `start.bat`。首次运行需要联网安装 Django。
3. 保留启动窗口，在浏览器打开 http://127.0.0.1:8000/ 。点击「注册」建立自己的账号。

## 测试发帖与回复

在普通窗口用第一个账号发帖。在浏览器隐私窗口打开同一地址，注册第二个账号并回复。回到普通窗口刷新，查看回复和作者。

每份项目在启动时创建自己的数据库。项目自带的两份 Python 自测脚本在临时的内存数据库里运行。`seed_users.py` 可在本机创建演示账号，首次创建时在本机终端显示随机密码。

[查看原版网页 Demo](https://zyh3424076147-octopus.github.io/campus-bloom-demo/)

## 部署一份共享论坛

小规模试用可以运行一个 Django 服务，让所有访客访问同一 HTTPS 域名。启动进程和数据库迁移需要使用相同的环境设置。

| 环境变量 | 填写内容 |
| --- | --- |
| `FORUM_HOST` | 平台实际分配的域名，只填主机名，例如 `forum.example.org` |
| `FORUM_DATA_DIR` | 服务器上可写的绝对目录，须保存在重启和重新部署后仍会保留的磁盘上 |
| `DJANGO_SECRET_KEY` | 可选，可由托管平台注入稳定密钥。省略时会在数据目录生成并保存本实例的密钥 |

1. 在同一 Python 环境中安装 `requirements.txt`，配置以上前两个变量，并运行 `python manage.py migrate` 和 `python manage.py collectstatic --noinput`。
2. 在支持 Python 的主机上将 WSGI 应用设为 `campus_forum.wsgi:application`，启用 HTTPS，将 HTTP 重定向到 HTTPS，并将 `/static/` 映射到项目的 `staticfiles/`。论坛、登录与管理界面都走同一个域名。
3. 用两台设备分别注册并发帖、回复。重启应用，再从原帖链接核对帖子和回复。服务器管理员可按需用 `python manage.py createsuperuser` 创建自己的管理账号。

运行数据在持久目录的 `db.sqlite3`，更新代码时保留此目录。这个方案适合单实例试用。试用时请使用测试内容。
