import { searchUserAgents } from '../../lib/wimb'
import { initRedis, getCached, setCached } from '../../lib/cache'

const API_KEY = process.env.WIMB_API_KEY
const REDIS_URL = process.env.REDIS_URL || ''

if (!global.redisInited) {
  initRedis(REDIS_URL)
  global.redisInited = true
}

// local fallback generator (realistic but not "official latest")
function generateLocalUAs(osList = [], count = 10) {
  const randInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a
  const pick = arr => arr[Math.floor(Math.random() * arr.length)]
  const out = []
  for (let i = 0; i < count; i++) {
    const os = osList.length ? pick(osList) : pick(['android', 'ios', 'windows', 'mac', 'linux'])
    let ua = ''
    if (os.includes('android')) {
      const major = randInt(115, 122)
      const full = `${major}.0.${randInt(1000, 6000)}.${randInt(10, 300)}`
      const androidVer = randInt(8, 14)
      const model = pick(['SM-G991B', 'SM-G998B', 'Pixel 7', 'Pixel 8', 'A536', 'A315'])
      ua = `Mozilla/5.0 (Linux; Android ${androidVer}; ${model}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${full} Mobile Safari/537.36`
    } else if (os.includes('ios')) {
      const iosMajor = randInt(15, 17)
      const iosMinor = randInt(0, 5)
      const safariVer = `${randInt(16, 18)}.0`
      const device = pick(['iPhone14,4', 'iPhone15,2', 'iPad8,1'])
      ua = `Mozilla/5.0 (${device}; CPU iPhone OS ${iosMajor}_${iosMinor} like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/${safariVer} Mobile/15E148 Safari/604.1`
    } else if (os.includes('mac')) {
      const chromeMaj = randInt(115, 122)
      const chromeFull = `${chromeMaj}.0.${randInt(1000, 6000)}.${randInt(10, 300)}`
      ua = `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${chromeFull} Safari/537.36`
    } else if (os.includes('windows')) {
      const chromeMaj = randInt(115, 122)
      const chromeFull = `${chromeMaj}.0.${randInt(1000, 6000)}.${randInt(10, 300)}`
      ua = `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${chromeFull} Safari/537.36`
    } else if (os.includes('linux')) {
      const ff = randInt(100, 115)
      ua = `Mozilla/5.0 (X11; Linux x86_64; rv:${ff}.0) Gecko/20100101 Firefox/${ff}.0`
    } else {
      ua = pick([
        'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
        'Mozilla/5.0 (compatible; Bingbot/2.0; +http://www.bing.com/bingbot.htm)'
      ])
    }
    out.push(ua)
  }
  return out
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end('Method not allowed')
  try {
    const body = req.body || {}
    const os = Array.isArray(body.os) ? body.os : []
    const count = Math.min(500, Number(body.count) || 10)
    const normalized = os.map(s => String(s).toLowerCase())
    const cacheKey = `uagents:${normalized.join(',')}:count:${count}`

    const cached = await getCached(cacheKey)
    if (cached) return res.json({ uagents: cached, cached: true })

    let final = []
    if (API_KEY) {
      try {
        const uagents = await searchUserAgents(API_KEY, normalized, count)
        if (Array.isArray(uagents) && uagents.length > 0) final = uagents.slice(0, count)
        else final = generateLocalUAs(normalized, count)
      } catch (err) {
        console.error('WIMB fetch failed, falling back to local', err)
        final = generateLocalUAs(normalized, count)
      }
    } else {
      final = generateLocalUAs(normalized, count)
    }

    await setCached(cacheKey, final, 60 * 10)
    return res.json({ uagents: final, cached: false, used_api: !!API_KEY })
  } catch (err) {
    console.error('API error', err)
    return res.status(500).send(err.message || 'Internal error')
  }
}
