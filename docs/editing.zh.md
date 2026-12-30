# 怎么改这个网站

内容是文本文件，改完推到 GitHub 后自动生成网页并发布，一般一两分钟生效。

## 改内容（不用装任何东西）

在 GitHub 网页上打开下面的文件，点铅笔图标修改，再点 Commit changes。

| 想改什么 | 文件 |
| --- | --- |
| 英文页面 | `content/pages/en/` 里对应的 `.md` |
| 中文页面 | `content/pages/zh/` 里对应的 `.md` |
| 文章 | `content/writing/文章名.en.md`、`文章名.zh.md` |
| 首页大标题和两个入口 | `content/pages/` 里 `home.md` 开头的 `statement`、`door-research`、`door-teaching` |
| 照片说明、顺序，首页放哪几张 | `content/photos.json` |
| 每页开头用哪张照片 | `content/scenes.json` |
| 邮箱、LinkedIn | `content/site.json` |

写法：

- 文件开头两行 `---` 之间是标题和简介，保留 `title:` 这样的格式。
- `## 标题` 开始一个新栏目。
- `### 时间 | 名称 | 说明` 生成一行带横线的条目，下面接着写正文。
- 没写完的文章放在 `content/drafts/`，只在自己电脑的预览里能看到，不会上传。写好后移到 `content/writing/` 再推送，就会发布。

写错格式时发布会停下来，网站保持原样，原因在仓库的 Actions 页面里。

## 在自己电脑上预览

需要 Node.js 22 以上。第一次先运行 `npm install`。

```bash
npm run preview
```

打开 http://localhost:4321 ，草稿也能看到。改完保存，刷新页面就行。

## 加照片

需要 Python 3 和 Pillow。这一步会压缩图片，并去掉相机信息和拍摄位置。先加 `--dry-run` 可以只看不写。

```bash
python3 tools/add_photos.py b13 ~/Desktop/photo.jpg
```

然后在 `content/photos.json` 里加一行 `{ "id": "b13", "en": "英文说明", "zh": "中文说明" }`。想让它排在前面并放大，就加上 `"pick": true`。

## 换页面开头的大图

```bash
python3 tools/add_photos.py snow ~/Desktop/photo.jpg --scene --focus 0.6
```

`--focus` 是手机版裁切的中心，0 在最左，1 在最右。生成以后还要改三处：

1. `content/scenes.json` 里把那一页的 `photo` 改成 `snow`，写上说明。
2. `src/style.css` 开头照着其他几行加一组 `[data-world=snow]` 颜色，`--ground` 取照片底边的颜色。
3. `src/templates.mjs` 里的 `GROUND` 加上同一个底色。

如果照片颜色太深，正文想用浅底，就像教学页那样在 `content/scenes.json` 里加 `"paper": "leaf"`。

## 更新简历 PDF

英文改 `content/cv.md`，中文改 `content/cv.zh.md`，再运行下面的命令，两份会一起生成。需要本机装有 Chrome。超过一页会提示。

```bash
npm run cv
```

## 发布前检查

```bash
npm run check
```

检查站内坏链接、手机号、照片里的相机信息和首页大小。发布时也会自动跑一遍，不通过就不发布。

```bash
npm run links
```

逐个打开外部链接，列出已经失效的。发布时也会跑，但只提醒，不会挡住发布。LinkedIn 这类网站不让程序访问，会列在“to check by hand”里，要自己点开看。

## 注意

- 不要再用 Gridea 同步。它会用 2021 年的旧网站覆盖这里。
- 仓库是公开的，推上来的文件别人都能看到。
- 中文字体是思源宋体（Noto Serif SC），英文是 Newsreader，都采用 SIL Open Font License。`fonts/` 里那份思源宋体来自 [Google Fonts](https://github.com/google/fonts/tree/main/ofl/notoserifsc)，只留了 400 到 700 的粗细和 GBK 的两万多个汉字，用不在里面的生僻字时会显示成电脑自带的宋体。生成网页时会自动按用到的字再裁出小字体，改内容不用管字体。看大图用的 PhotoSwipe 采用 MIT 许可，在 `static/vendor/photoswipe/`。照片版权归倪鑫所有。
- 分享到微信或 LinkedIn 时显示的图是 `static/img/share-en.jpg` 和 `share-zh.jpg`（1200×630）。改了首页大标题，这两张也要重做。
