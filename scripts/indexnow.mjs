// Tells Bing, Yandex, Seznam, Naver and the other IndexNow engines that pages changed,
// so they recrawl within hours instead of weeks. (Google doesn't use IndexNow; it reads
// the sitemap submitted in Search Console.)
//
// Run it after a deploy is live:   npm run indexnow
// It reads the live sitemap, so it always sends the URLs that are actually published.
// The key below is public by design: engines check it at https://housebarty.com/<key>.txt
const KEY = '61671cc1e3c91f91b8dd6d780acb91c6'
const SITE = 'https://housebarty.com'

const xml = await (await fetch(`${SITE}/sitemap.xml`)).text()
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter((u) => u.startsWith(SITE))
if (!urlList.length) {
  console.error('No URLs found in the live sitemap. Is the deploy live?')
  process.exit(1)
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList }),
})
console.log(`IndexNow: sent ${urlList.length} URLs, answer ${res.status} ${res.statusText}`)
if (res.status >= 400) process.exit(1)
