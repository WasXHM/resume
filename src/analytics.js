export async function trackVisit(endpoint, browser = globalThis) {
  console.log('TrackVisit:', endpoint);
  if (!endpoint) return

  try {
    const url = new URL(endpoint)
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
    if (url.protocol !== 'https:' && !(url.protocol === 'http:' && local)) return
    if (url.username || url.password) return

    let referrer = ''
    try {
      referrer = new URL(browser.document.referrer).origin
    } catch {
      // Direct navigation has no referrer.
    }
    await browser.fetch(url.href, {
      method: 'POST',
      // A simple CORS request avoids an extra preflight for every visit.
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body: JSON.stringify({
        path: browser.location.pathname,
        referrer,
      }),
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      keepalive: true,
    })
  } catch {
    // Analytics is best effort and must never prevent the resume from loading.
  }
}
