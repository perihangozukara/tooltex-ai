// Kaynağı scripts/service-worker.js; sürüm ve dosya listesi build sırasında yazılır.
const CACHE = 'tooltex-c09ab69d1869'
const FILES = ["/tooltex-ai/404.html","/tooltex-ai/tr/","/tooltex-ai/tr/privacy","/tooltex-ai/tr/apps/medication-reminder","/tooltex-ai/tr/apps/expense-tracker","/tooltex-ai/tr/apps/english-vocabulary","/tooltex-ai/tr/apps/daily-tasks","/tooltex-ai/tr/apps/water-tracker","/tooltex-ai/tr/apps/sleep-journal","/tooltex-ai/tr/apps/debt-tracker","/tooltex-ai/tr/apps/installment-tracker","/tooltex-ai/tr/apps/savings-goal","/tooltex-ai/en/","/tooltex-ai/en/privacy","/tooltex-ai/en/apps/medication-reminder","/tooltex-ai/en/apps/expense-tracker","/tooltex-ai/en/apps/english-vocabulary","/tooltex-ai/en/apps/daily-tasks","/tooltex-ai/en/apps/water-tracker","/tooltex-ai/en/apps/sleep-journal","/tooltex-ai/en/apps/debt-tracker","/tooltex-ai/en/apps/installment-tracker","/tooltex-ai/en/apps/savings-goal","/tooltex-ai/assets/arrow-left-DKuYL2jd.js","/tooltex-ai/assets/calendar-days-CN0x-lmZ.js","/tooltex-ai/assets/calendar-range-BJFnuuGE.js","/tooltex-ai/assets/chart-column-gZ6JFmW0.js","/tooltex-ai/assets/chart-no-axes-column-Dtjkhndl.js","/tooltex-ai/assets/check-L2gGaFJ8.js","/tooltex-ai/assets/chevron-right-D80Sqhm6.js","/tooltex-ai/assets/circle-check-big-BQWPlNJ0.js","/tooltex-ai/assets/daily-tasks-BdUiAuxn.css","/tooltex-ai/assets/daily-tasks-BUdlL-Le.js","/tooltex-ai/assets/debt-tracker-D4_zbtI9.css","/tooltex-ai/assets/debt-tracker-E4ht3rlS.js","/tooltex-ai/assets/droplets-DCTU2qxa.js","/tooltex-ai/assets/english-vocabulary-C2u3Suym.css","/tooltex-ai/assets/english-vocabulary-hbDaoA6c.js","/tooltex-ai/assets/expense-tracker-BYe5MobU.css","/tooltex-ai/assets/expense-tracker-OpRnX5a3.js","/tooltex-ai/assets/FormDialog-DRk_taP0.js","/tooltex-ai/assets/graduation-cap-BGi3Vlss.js","/tooltex-ai/assets/hand-coins-BE30X5St.js","/tooltex-ai/assets/ics-SF9vCIqr.js","/tooltex-ai/assets/index-BG-BoHyE.css","/tooltex-ai/assets/index-BZZMCOIb.js","/tooltex-ai/assets/installment-tracker-B9YTEXyS.js","/tooltex-ai/assets/installment-tracker-DY4eukSh.css","/tooltex-ai/assets/list-checks-DB1fMbZu.js","/tooltex-ai/assets/medication-reminder-BDUzTg6F.js","/tooltex-ai/assets/medication-reminder-DZSugfoM.css","/tooltex-ai/assets/minus-1GF1l658.js","/tooltex-ai/assets/months-D3uJ9L65.js","/tooltex-ai/assets/moon-CSGsfMGw.js","/tooltex-ai/assets/pencil-line-COjevwF6.js","/tooltex-ai/assets/pill-BDAud29-.js","/tooltex-ai/assets/printer-DriSiLq7.js","/tooltex-ai/assets/pwa-ClE-2ErB.js","/tooltex-ai/assets/renderer-DVbqIX8s.js","/tooltex-ai/assets/repeat-DTUMkET5.js","/tooltex-ai/assets/reveal-2uy2kNYR.js","/tooltex-ai/assets/savings-goal-DIfWMlnJ.css","/tooltex-ai/assets/savings-goal-sLb9u81J.js","/tooltex-ai/assets/settings-2-D8aZJi5c.js","/tooltex-ai/assets/sleep-journal-C89E3tZm.js","/tooltex-ai/assets/sleep-journal-DXWBF2x2.css","/tooltex-ai/assets/target-COdjJc69.js","/tooltex-ai/assets/text-D4363JdP.js","/tooltex-ai/assets/toast-BDlE6sMb.js","/tooltex-ai/assets/triangle-exclamation-point-XOIuwrnq.js","/tooltex-ai/assets/undo-2-CGWLHiIj.js","/tooltex-ai/assets/units-CpObDxeo.js","/tooltex-ai/assets/useFields-BRSC44_e.js","/tooltex-ai/assets/useNoHeldKeys-Cz4J9pex.js","/tooltex-ai/assets/wallet-BJ7w9-Fg.js","/tooltex-ai/assets/water-tracker-DEQJkyjy.js","/tooltex-ai/assets/water-tracker-T8lrWPhM.css","/tooltex-ai/fonts/onest-latin.woff2","/tooltex-ai/fonts/onest-tr.woff2","/tooltex-ai/fonts/unbounded-latin.woff2","/tooltex-ai/fonts/unbounded-tr.woff2","/tooltex-ai/tex.webp","/tooltex-ai/favicon.svg","/tooltex-ai/icons/medication-reminder-192.png","/tooltex-ai/icons/expense-tracker-192.png","/tooltex-ai/icons/english-vocabulary-192.png","/tooltex-ai/icons/daily-tasks-192.png","/tooltex-ai/icons/water-tracker-192.png","/tooltex-ai/icons/sleep-journal-192.png","/tooltex-ai/icons/debt-tracker-192.png","/tooltex-ai/icons/installment-tracker-192.png","/tooltex-ai/icons/savings-goal-192.png"]
/** Sitenin kök yolu; alt klasörde de doğrudur. */
const ROOT = new URL(self.registration.scope).pathname

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((url) => new Request(url, { cache: 'reload' })))))
})
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('tooltex-') && key !== CACHE) await caches.delete(key)
    await self.clients.claim()
  })())
})
// Yeni sürüm, kullanıcı "Yenile" deyince ya da bütün sekmeler kapanınca devreye girer.
self.addEventListener('message', (event) => { if (event.data === 'activate') self.skipWaiting() })

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== location.origin) return
  if (request.mode === 'navigate') event.respondWith(openPage(request, url))
  else if (FILES.includes(url.pathname)) event.respondWith(caches.open(CACHE).then(async (cache) => (await cache.match(url.pathname)) ?? fetch(request)))
})

/** Önce ağ (en yeni sürüm), 4 saniyede gelmezse ya da internet yoksa önbellek. */
async function openPage(request, url) {
  const cache = await caches.open(CACHE)
  const path = url.pathname
  const saved = (await cache.match(path)) ?? (await cache.match(path.endsWith('/') ? path.slice(0, -1) : `${path}/`))
  try {
    const network = fetch(request)
    if (!saved) return await network
    network.catch(() => {})
    return await Promise.race([network, new Promise((_, reject) => { setTimeout(() => reject(new Error('slow')), 4000) })])
  } catch {
    // Önbellekte olmayan adres: boş iskelet açılır, sayfayı tarayıcı adresine göre çizer.
    return saved ?? (await cache.match(`${ROOT}404.html`)) ?? Response.error()
  }
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil((async () => {
    const pages = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).filter((item) => item.url.startsWith(self.registration.scope))
    const page = pages.find((item) => item.url.includes('/apps/')) ?? pages[0]
    if (page) await page.focus()
    else await self.clients.openWindow(ROOT)
  })())
})
