# Xudong Zhu - Academic Website

[![Website](https://img.shields.io/badge/Website-xudongzhu.com-blue?style=flat-square)](https://xudongzhu.com)
[![GitHub](https://img.shields.io/badge/GitHub-xzAscC-green?style=flat-square)](https://github.com/xzAscC)
[![Google Scholar](https://img.shields.io/badge/Google_Scholar-Citations-blue?style=flat-square)](https://scholar.google.com/citations?user=U55yracAAAAJ)
[![ORCID](https://img.shields.io/badge/ORCID-0009--0000--3068--0754-green?style=flat-square)](http://orcid.org/0009-0000-3068-0754)

Welcome to my personal academic website repository! This site showcases my research, publications, and academic journey in Computer Science.

## 🎯 About Me

I am a PhD student in Computer Science at The Ohio State University, advised by Prof. [Zhihui Zhu](https://zhihuizhu.github.io/). My research looks at how large language models represent concepts and how these representations change during generation and training. With this understanding, I aim to explain and steer model behavior. More recently, I have been exploring how AI agents, guided by humans, can help carry out this research.

- **Concept representations:** probing and sparse autoencoders, including [AbsTopK](https://xudongzhu.com/projects/abstopk/) (ICLR 2026) and [Self-reflection](https://xudongzhu.com/projects/self-reflection/) (TMLR 2026).
- **Representation dynamics:** generation and training, including [Prefix Steering](https://xudongzhu.com/projects/prefix-steering/) (ICLR 2027) and [Post-training Dynamics](https://github.com/xzAscC/PostDyn) (ongoing).
- **Agentic interpretability:** AI agents that analyze and edit model internals under human guidance (ongoing).

## 🔬 Publications

- **One Token Can Be Enough: Bridging Prompting and Activation Steering with Prefix Steering** (ICLR 2027)
- **AbsTopK: Rethinking Sparse Autoencoders for Bidirectional Features** (ICLR 2026)
- **Probing and Controlling Self-Reflection in Language Models** (TMLR 2026)
- **Alleviating Subgraph-Induced Oversmoothing in Link Prediction via Coarse Graining** (Neurocomputing 2025)
- **FCDS: Fusing Constituency and Dependency Syntax into Document-Level Relation Extraction** (LREC-COLING 2024)

## 📞 Contact

- **Email**: zhu.3944@osu.edu
- **Location**: Columbus, OH, USA
- **Institution**: The Ohio State University
- **Department**: Computer Science & Engineering

## 📚 Academic Background

- **Ph.D. in Computer Science** (2024-2029) - The Ohio State University
- **B.S. in Computer Science** (2020-2024) - University of Electronic Science and Technology of China
  - GPA: 3.98/4.00

---

## 🚀 本地预览

在仓库根目录启动与正式站点一致的预览（不含草稿）：

```bash
docker rm -f xz-blog-preview
docker run -d --name xz-blog-preview --network host \
  -v "$PWD":/usr/src/app -v xz-bundle:/usr/local/bundle -w /usr/src/app \
  jekyll-site bundle exec jekyll serve -H 127.0.0.1 --livereload --force_polling
```

访问 **http://localhost:4000/**；CV 位于 **http://localhost:4000/cv-json/**，PDF 位于 **http://localhost:4000/files/Xudong_Zhu_CV.pdf**。

```bash
# 查看日志
docker logs -f xz-blog-preview

# 测试与预览都会写入 _site/，运行测试前先停预览
docker stop xz-blog-preview
docker run --rm --network host \
  -v "$PWD":/usr/src/app -v xz-bundle:/usr/local/bundle -w /usr/src/app \
  jekyll-site sh _tests/run.sh
docker start xz-blog-preview
```

## ✍️ 写博客

1. 创建文章目录并复制模板：`mkdir -p _posts`，然后 `cp post-template.md _posts/2026-10-01-my-post.md`（文件名中的日期即发布日期）。
2. 修改 front matter：`title`、可选的 `description`、`tags`；中文文章加 `lang: zh`（用于字体和阅读时长估算）。
3. 文章地址为 `/blog/<年份>/<slug>/`，会自动出现在 Blog 页、首页 Writing 栏目和 RSS（`/feed.xml`）中。
4. `post-template.md` 仅作为写作参考，已从站点构建中排除；草稿放在 `_drafts/`，不会发布；本地预览草稿需给 `jekyll serve` 加 `--drafts`。

博客首页支持标题、正文和标签搜索；点击文章标签会进入 `/blog/?tag=...`，搜索链接可直接分享。搜索只包含当前构建的文章，正式构建不会索引草稿。

文章底部的评论使用 [giscus](https://giscus.app)：每篇文章对应本仓库 GitHub Discussions（Announcements 分类）里的一个讨论，读者用 GitHub 账号留言，也可以直接在 GitHub 上回复和管理。前提是仓库开启了 Discussions 并安装了 [giscus 应用](https://github.com/apps/giscus)。配置在 `_config.yml` 的 `giscus` 一节，`repo_id` 留空时文章不显示评论区；根目录的 `giscus.json` 限定只有 `xudongzhu.com` 和本机预览（`localhost`、`127.0.0.1`、`0.0.0.0`）可以显示这些讨论，所以手机经局域网地址访问预览时看不到评论。读者点 “Show comments” 按钮后，页面才连接 giscus.app（从 GitHub 登录返回时直接加载）。这个选择不保存，每次打开文章都要再点一次：如果保存，之后打开的文章（包括本地预览里还没发布的文章）都会不经点击就把地址和摘要发给 giscus。页面不加载 giscus 的 `client.js`：`assets/js/comments.js` 自己按 `client.js` 的方式建评论框的 iframe，处理登录会话、高度和退出登录；giscus 改了 `client.js` 与评论框之间的消息格式时，这个文件要跟着改。草稿和 `published: false` 的文章不显示评论区。任何登录了 GitHub 的人都能通过 giscus 为一篇还没有讨论的文章建讨论，所以发布新文章后最好自己先留一条评论或点一个表情，把讨论建好。

评论不需要本地服务：本地预览的文章连到的是同一个讨论，在预览里留的言会出现在正式站点上。草稿预览使用 `--drafts --port 4001 --destination /tmp/template-preview-site`；已创建的预览容器可用 `docker start xz-template-preview` 恢复。

支持的写作功能（模板里都有示例）：

- 公式：`$$...$$`（行内和独立成行均可），只有含公式的页面才会加载 MathJax。
- 代码高亮、表格、脚注 `[^1]`、带说明的图片 `<figure>`。
- Mermaid（```` ```mermaid ````）和 Plotly（```` ```plotly ````）代码块，同样按需加载。
- 提示框：在引用块后加一行 `{: .note }` 或 `{: .warning }`。
- 博客图片放在 `assets/images/blog/`，建议使用 WebP 格式。

---

<div align="center">
  <p>Built with ❤️ using <a href="https://jekyllrb.com/">Jekyll</a>, starting from <a href="https://github.com/academicpages/academicpages.github.io">Academic Pages</a>, a fork of <a href="https://github.com/mmistakes/minimal-mistakes">Minimal Mistakes</a></p>
  <p>Hosted on <a href="https://pages.github.com/">GitHub Pages</a></p>
</div>

## PDF reader component

Use the shared reader in any Jekyll page or layout:

```liquid
{% include pdf-viewer.html src="/files/paper.pdf" title="Read the paper" pages=7 %}
```

`src` is required and accepts a local path or an external URL. Optional arguments are `title`, `pages`, `caption`, `download_name`, `preview` (a first-page image shown where the browser cannot display PDFs inline, as on most phones), and `height` (a CSS length such as `70vh`). Styles live in `_sass/editorial/_pdf-viewer.scss`; both the website and the project template import them. Blog drafts and publication pages use this same include.

## Project page template

The canonical example is `_pages/project-template.md`, using `_layouts/project.html`. It is served at `/blog/2026/research-templates/project/`, linked only from the templates blog post, and kept out of the sitemap and search results (`noindex: true`); it is a page, not a blog post. Edit the front matter for authors, resources, the teaser, PDF, and citation, then edit the body sections. The front matter comments document every option: `accent` sets one color that the hover, soft, and dark-mode shades follow; authors take `affiliations`, `equal`, and `corresponding`; `nav` lists the body sections, and Video, Paper, and Cite are added when `video`, `project_pdf`, or `bibtex` is set. Body sections are plain `## Heading` blocks and number themselves. The page starts in the system light or dark preference, and its nav button switches themes, sharing the saved choice with the rest of the site. `_tests/project_template_test.rb` checks the page (see `_tests/run.sh`).

To export a framework-free download:

```sh
bundle exec jekyll build --destination local/project-export
python scripts/export_project_template.py local/project-export
```

The resulting `files/project-template.zip` contains HTML, CSS, JavaScript, and example assets. Its README explains customization and deployment. Re-export after changing the project layout, example, or PDF reader.
