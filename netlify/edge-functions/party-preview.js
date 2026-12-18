// /p/<party-id>: when WhatsApp, Instagram, iMessage and friends fetch the link to draw a preview,
// put the party's own title and details into the page ("You're invited to Asha's NYE houseBARty",
// "Thu, 31 Dec · 9 pm · Asha's place · BYOB"). People's browsers get the page untouched.
// If anything here fails, the plain invite page is served, so the link always works.
const BOTS = /whatsapp|facebookexternalhit|facebot|twitterbot|slackbot|telegrambot|linkedinbot|discordbot|skypeuripreview|pinterest|googlebot|bingbot|applebot|iframely|embedly|redditbot|snapchat|vkshare|line-poker|kakaotalk/i
const ID = /^[a-z]+-[a-z]+-[a-z2-9]{5}$/

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export default async (request, context) => {
  const res = await context.next()
  try {
    if (!BOTS.test(request.headers.get('user-agent') || '')) return res
    if (!(res.headers.get('content-type') || '').includes('text/html')) return res
    const url = new URL(request.url)
    const id = url.pathname.split('/')[2] || ''
    if (!ID.test(id)) return res
    const api = await fetch(`${url.origin}/api/party/${id}?og=1`, { signal: AbortSignal.timeout(2500) })
    if (!api.ok) return res
    const { title, description, theme } = await api.json()
    if (!title) return res
    const set = (html, attr, key, value) =>
      html.replace(new RegExp(`<meta ${attr}="${key}" content="[^"]*"\\s*/?>`), `<meta ${attr}="${key}" content="${esc(value)}" />`)
    let html = await res.text()
    html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    html = set(html, 'name', 'description', description)
    html = set(html, 'property', 'og:title', `${title} 🎉`)
    html = set(html, 'property', 'og:description', description)
    html = set(html, 'property', 'og:url', `${url.origin}/p/${id}`)
    // The preview picture matches the invite's design (public/og/invite-<theme>.jpg, made by npm run og)
    if (/^[a-z]+$/.test(theme || '') && theme !== 'house') html = set(html, 'property', 'og:image', `${url.origin}/og/invite-${theme}.jpg`)
    const headers = new Headers(res.headers)
    headers.delete('content-length')
    headers.set('cache-control', 'public, max-age=300')
    return new Response(html, { status: res.status, headers })
  } catch {
    return res
  }
}

export const config = { path: '/p/*' }
