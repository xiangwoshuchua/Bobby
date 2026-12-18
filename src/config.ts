/**
 * 祝福文案与照片入口 —— 改这里即可。
 *
 * 照片（可选）：把文件放到 public/photos/
 *   - person.jpg / person.png  → 女生脸部更像真人
 *   - cat.jpg / cat.png        → 猫脸毛色更像你家猫
 * 没有照片时会用精细手绘脸。
 */
export const greeting = {
  title: '圣诞快乐',
  to: '小猪波比',
  hint: '轻点屏幕绽放星火 · 点树切换形态',
  note: '雪地里，她笑着追着那只穿红衣的布偶猫',
}

export const photoCandidates = {
  person: ['./photos/person.jpg', './photos/person.png', './photos/person.webp'],
  cat: ['./photos/cat.jpg', './photos/cat.png', './photos/cat.webp'],
} as const
