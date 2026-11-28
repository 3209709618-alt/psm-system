# PSM 安全生产标准化管理体系

**在线地址（同一套系统，两个入口，数据互通）**

- 主站：https://psm-demo.pages.dev
- 本仓库（镜像）：https://3209709618-alt.github.io/psm-system/

两边打开看到的是同一份数据——提交的「输出结果」都存在云端 D1 数据库里，手机、电脑、平板任意设备都能看。

## 这个仓库现在装的是什么

只有 `index.html` 一个页面外壳（外加 `.nojekyll`）。样式、脚本、数据都从 `https://psm-demo.pages.dev` 加载，所以：

- **改代码请改主站的源码**（本地目录 `D:\DSH项目\psm-system`），改完发布到 Cloudflare Pages，这个仓库的页面会同步变化，不需要再动仓库。
- 仓库里原来那份 `app.js` / `styles.css` / `data.js` 是旧版本，已删除，避免两处各改一份。

## 输出结果怎么存的

每次在事项页点「输出结果」填写并提交，是**追加一条记录**，不覆盖以前的；提交成功后输入框自动清空，等下一次提交。按钮上的金色数字是这一项已提交的条数。

- 表：D1 `out_entries(id, key, text, at)`
- 接口：`GET /api/outputs`、`GET /api/outputs?key=`、`POST /api/outputs`、`DELETE /api/outputs?id=`、`GET /api/outputs.csv`、`GET /api/health`
- `key` 规则：`要素类ID/要素序号/事项序号/管理对象名`，例如 `foundation/0/0/年度目标`
- 前端只通过 `api.js` 里的 `PSM_API` 访问；以后换成本地服务器或自建后端，只要实现上面这几个端点，页面不用改。

## 关于 GitHub Pages 的限制

GitHub Pages 只托管静态文件，没有服务端，所以这个入口本身存不了数据；它把接口指到主站的 `/api`（`api.js` 检测到 `*.github.io` 域名会自动切换）。想让本仓库完全独立，需要给它配一个自己的后端地址，在 `index.html` 里加一行：

```html
<script>window.PSM_API_BASE = 'https://你的后端域名/api';</script>
```
