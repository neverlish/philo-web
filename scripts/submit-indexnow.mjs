// Submit all sitemap URLs to IndexNow (Bing, Naver, Yandex, Seznam, Yep).
// Usage: node scripts/submit-indexnow.mjs
// The key file in public/ must be deployed before running this.
const KEY = 'dc204a71522e4ec58c0b2dc4df2bc770'
const HOST = 'philo-web.vercel.app'

const sitemap = await (await fetch(`https://${HOST}/sitemap.xml`)).text()
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
if (!urls.length) throw new Error('no urls found in sitemap')

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: HOST,
    key: KEY,
    keyLocation: `https://${HOST}/${KEY}.txt`,
    urlList: urls,
  }),
})
console.log(`submitted ${urls.length} urls → status ${res.status}`)
