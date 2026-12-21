# 圣诞快乐 · 小猪波比

写给「小猪波比」的互动圣诞页：先看封面，再进入星河粒子圣诞树。场景里有可切换主题、照片挂件、祝福编辑、音乐，以及抱着雪球追海双布偶猫的 3D 女生。

星河粒子树的视觉与交互参考了开源项目 [Galaxy Christmas Tree](https://github.com/zwxll/galaxy-christmas-tree)（作者抖音号 `Vvxxx1223`）。本页在其基础上做成小猪波比专属版本。

## 本地运行

```bash
npm install
npm run dev
```

浏览器打开 `http://127.0.0.1:3847`。

## 封面图

- 手机竖屏：`public/cover.webp`
- 接近 16:10 的横屏（如小米 SU7 中控）：`public/cover-wide-16x10.webp`
- 接近 16:9 的横屏（常见电脑）：`public/cover-wide-16x9.webp`

## 发布到 Netlify

站点：https://porketbob.netlify.app/

仓库已包含 `netlify.toml`。把本仓库接到 Netlify 后：

- Build command: `npm run build`
- Publish directory: `dist`
- Node: 22

也可本地构建后把 `dist/` 拖到 Netlify 发布。

## 构建

```bash
npm run build
npm run preview
```
