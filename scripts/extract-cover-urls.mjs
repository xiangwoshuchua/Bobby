import fs from 'node:fs'

const html = fs.readFileSync(`${process.env.TEMP}/doubao-cover2.html`, 'utf8')
const urls = [...html.matchAll(/https?:\/\/[^"'\\\s<>]+/g)].map((m) => m[0])
const interesting = [...new Set(urls)].filter(
  (u) =>
    /\.(png|jpe?g|webp|gif)(\?|$)/i.test(u) ||
    /image|img|cdn|byteimg|tos-|feishu|static|avatar/i.test(u),
)
console.log('urls', urls.length)
for (const u of interesting.slice(0, 80)) console.log(u)
console.log('canvas count', (html.match(/canvas/gi) || []).length)
console.log('title', (html.match(/<title[^>]*>(.*?)<\/title>/i) || [])[1])
