# 圣诞快乐 · 小猪波比

写给「小猪波比」的互动圣诞页：夜雪、小屋暖光、圣诞树、雪人，以及追着海豹重点色长毛猫的滑雪女生。点击屏幕会绽放星火。

## 本地运行

```bash
npm install
npm run dev
```

浏览器打开终端里提示的本地地址（默认 `http://127.0.0.1:3847`）。

## 换成你的照片

把照片放到 `public/photos/`：

- `person.jpg`（或 `.png` / `.webp`）→ 女生脸
- `cat.jpg`（或 `.png` / `.webp`）→ 猫脸

改祝福文案：编辑 `src/config.ts`。

## 发布到 GitLab（生成访问链接）

1. 在 GitLab 新建空项目（例如 `christmas-bobo`）。
2. 把本仓库推上去：

```bash
git remote add gitlab https://gitlab.com/<你的用户名>/<项目名>.git
git push -u gitlab main
```

3. 仓库里已有 `.gitlab-ci.yml`，推送后 GitLab Pages 会自动构建。
4. 在 GitLab：**Settings → Pages** 查看公开链接（形如 `https://<user>.gitlab.io/<project>/`）。

若 Pages 挂在子路径下打不开静态资源，本项目已使用相对路径 `base: './'`，一般无需再改。

## 构建

```bash
npm run build
npm run preview
```

产物在 `dist/`，也可把 `dist/` 内容丢到任意静态托管。
