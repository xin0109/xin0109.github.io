# Xin Ni 倪鑫

Source of my personal website, [xin0109.github.io](https://xin0109.github.io): research, data analysis, teaching, writing and photographs, in English and Chinese.

这是我的个人网站的源文件，内容包括研究、数据分析、教学、文章和照片，有中英文两个版本。中文版在 [xin0109.github.io/zh](https://xin0109.github.io/zh/)。

## How it works 怎么运行

- Pages are Markdown files in `content/`. A small Node.js script, `build.mjs`, turns them into static HTML. 页面是 `content/` 里的 Markdown 文件，由 `build.mjs` 生成静态网页。
- Every push to `master` is checked and published by GitHub Actions. 推送到 `master` 后，GitHub Actions 自动检查并发布。
- The site has no trackers, no cookies and no outside requests. 网站没有统计追踪和 cookie，也不向外部请求资源。

```bash
npm install
npm run preview   # http://localhost:4321
npm run check     # build, then check links, pictures and private details
npm run links     # open every outside link
```

A guide to editing the site, in Chinese: [docs/editing.zh.md](docs/editing.zh.md). 改内容的方法见这份说明。

## Credits 版权

Text and photographs © Xin Ni unless credited; please ask before using them. 除注明外，文字和照片归倪鑫所有，使用前请先联系我。

Typefaces: [Newsreader](https://github.com/productiontype/Newsreader) and [Noto Serif SC](https://github.com/google/fonts/tree/main/ofl/notoserifsc), SIL Open Font License. Photo viewer: [PhotoSwipe](https://photoswipe.com), MIT.
