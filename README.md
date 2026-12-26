# 佛丹斯克进圈小抄 · 网页合集

星绒与沈知白的作品合集。把原来微信小程序里的四件工具，加上以后的视频、攻略和新工具，都收在同一个网址：

**https://shenzhibai.github.io/jinquan-xiaochao/**

## 页面上有什么

| 页面 | 文件 | 内容 |
|---|---|---|
| 首页 | `index.html` | 四件工具入口 + 作品架中的作品 |
| 战术复盘图 | `atlas.html` | 原只读三态地图（13 层、113 区、348 条来袭箭头），左上角加了回合集链接 |
| 进圈攻略卡 | `cards.html` | 两页：最晚出发时刻计算器 / 优势五点；支持左右滑与分页 |
| 最晚出发时刻 · 单卡 | `time.html` | 只开出发时刻这一张 |
| 进圈读本 · 群友版 | `reader.html` | 9 节、11 条来源的原文阅读页 |
| 作品架 | `works.html` | 所有已收进来的公开作品 |

页面全部是静态文件，**不用登录、不联网请求接口、不收集用户信息**。手机和电脑都能用。

## 以后怎么加新作品

**这个合集只收 CODM 相关作品，不放小说设定和 AI 图形训练内容。**

只改 `data/works.js` 这一处：在 `window.WORKS = [` 后面添一条，首页作品架和 `works.html` 会一起更新。字段含义：

```js
{
  id: '唯一英文标识',
  platform: 'B 站',              // 或 '本站'、'工具' 等
  kind: '完整长片',              // 小标签
  title: '作品标题',
  desc: '一两句简介',
  date: '2026-12-26',
  duration: '10:45',             // 可以不要
  note: '卡片底部小字',
  href: 'https://...',           // 站内或外部地址
  cover: 'assets/works/xxx.jpg'  // 可以不要
}
```

改完刷新页面就能看到，不用重新打包或编译。

## 以后怎么改工具内容

- **最晚出发时刻**：`js/timecard.js` 顶部的 `TIME_STEPS` / `DIST_STEPS` / `WAIT_LIST` / `EARLY_LIST` / `PRO_MOVES`，以及 `timeResult()`、`distResult()` 两个纯函数。
- **优势五点**：`js/cards.js` 顶部的 `POINTS` / `LEGEND` / `TERRAIN` / `WATCH`。
- **读本**：`data/reader.js` 是从小程序 `data/reader.js` 转来的数据；改文案时注意保持括号和引号完整。
- **地图**：`atlas.html` 是原只读地图的独立单文件，来自 `D:\CODM复盘地图\要上传的网站\index.html`；本次只加了“回进圈小抄合集”的链接，并把可见的旧称呼改为“沈知白”和“星绒”。
- **样式**：`css/site.css` 是公共页与攻略卡；`css/reader.css` 是读本。

## 本地怎么打开

直接双击 `index.html` 可看首页（读本和作品清单使用本地脚本数据，也能直接加载）。要完整测试，建议在本目录起一个本地服务器：

```powershell
python -m http.server 8765 --bind 127.0.0.1 --directory .
```

然后打开 `http://127.0.0.1:8765/`。

## 发布

- 仓库：`https://github.com/shenzhibai/jinquan-xiaochao`
- 站点：`https://shenzhibai.github.io/jinquan-xiaochao/`
- 发布方式：把本目录推到仓库的 `main` 分支，在仓库 **Settings → Pages** 里选择 `Deploy from a branch → main → / (root)`。
- 根目录的 `.nojekyll` 让 GitHub Pages 原样发布静态文件。

## 已做的检查

- `js/*.js` 全部通过 Node 语法检查；最晚出发时刻纯函数有单元测试。
- 用无头 Edge 实际点击测试：秒数 60/35/10 → 15 秒；倒计时开始、暂停、重置；距离 120/80 → 40 米；切到第二页看到 5 条优势点；返回第一页正常。
- 读本 9 节和目录 9 项完整渲染；首页 4 件工具、2 件作品渲染；手机 390px 宽度无横向溢出（读本里的宽表格在自己的框内横向滚动）。
- 页面公开文字统一为“星绒”和“沈知白”，没有“姐姐／弟弟”。
