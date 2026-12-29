---
title: 项目
description: 倪鑫做的小软件，包括给老师和学生用的微信小程序 Encore词卡，以及开源的 AI 每日雷达。
---
都是小工具，每个只解决一件事。

## 软件
### 2026 | Encore词卡 | 微信小程序，测试中 {#encore}
给老师和班级用的闪卡。老师上传词表、布置给班级；学生每天拿到一组卡片，按各自的记忆情况安排；老师能看到谁练了、练了多久。

复习时间用 FSRS-6 计算，这是一个开源的遗忘曲线算法。已经下载的词没网也能背，学生可以注销账号并删除全部数据。

已经在真机上测试过，还没有公开上线。

<div class="shots"><img src="/img/encore-1.webp" alt="学生首页：今天还剩 10 张" width="640" height="1229" loading="lazy"><img src="/img/encore-2.webp" alt="单词 inevitable 的卡片，可以选认识、模糊或忘记" width="640" height="1229" loading="lazy"><img src="/img/encore-3.webp" alt="老师页面：班里每个学生的练习时长" width="640" height="1229" loading="lazy"></div>

截图里的姓名和数字都是虚构的示例。

### 2026 | [AI 每日雷达](https://github.com/xin0109/ai-daily-radar) | 开源，每天自动运行 {#radar}
一个脚本，每天早上读一遍 AI 公司博客、GitHub、Hacker News 和 Hugging Face，然后发一封邮件。用 Python 写，不依赖第三方库，跑在 GitHub Actions 上，不需要服务器。

### 2026 | [这个网站](https://github.com/xin0109/xin0109.github.io) | 静态网页 {#site}
每个页面是一个文本文件，改完之后由一个小脚本自动生成网页。
