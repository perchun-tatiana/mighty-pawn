// The web version works without the internet: every file of the game is kept on the device at the first visit.
// vite.config.js puts in the list of files and a version made from their contents.
const FILES = ["./","assets/bamboo-Cmoe0Gc2.png","assets/bat-ByHbbR2X.png","assets/bay-D7OPo5bc.png","assets/beach-BJAxNfl7.png","assets/blackKnight-D1avOK_3.png","assets/bridge-DM_hawCF.png","assets/butler-DHZJPknR.png","assets/canyon-DmOpTefN.png","assets/castle-B--PhWGa.png","assets/caves-BuXbQ3Dp.png","assets/cliffs-B4XweCtO.png","assets/conductor-D_VVX1-c.png","assets/crab-CecRHUzA.png","assets/crook-Cuikz3FP.png","assets/dunes-CoDX9SPc.png","assets/fields-DLrrkrYU.png","assets/highlander-Di0L6F7i.png","assets/index-BiuycqQl.js","assets/index-D5Xro3qk.css","assets/jungle-DM2vtpIv.png","assets/keeper-D4NwF2Tu.png","assets/knight-Bqqrcoo8.png","assets/lagoon-DoG3j8mF.png","assets/lake-B2X2wSQc.png","assets/lighthouse-Cjj4ZA1a.png","assets/lookout-C9afkGT2.png","assets/mangroves-Bkkso4j-.png","assets/meadow-CIlUSiJn.png","assets/mineRat-kYpM8X2x.png","assets/monkeys--FZ8mbQD.png","assets/monogram-Dhaz1Flz.woff2","assets/mrX-B3oI9kmG.png","assets/palms-DQsr8UJE.png","assets/pass-BusZmQpe.png","assets/pirate-N0m9-fyF.png","assets/princess-DW80CH_p.png","assets/r01-BsG286F9.png","assets/r01-Dv6_qzLZ.png","assets/r02-C6S47d1r.png","assets/r02-Ca1WgcjD.png","assets/r03-Dg1L199M.png","assets/r03-DwTjGr5N.png","assets/r04-B3g_rs9W.png","assets/r04-Dr-O4vpo.png","assets/r05-BtYUkIHA.png","assets/r05-DnimCC2E.png","assets/r06-DRQfNaic.png","assets/r06-DcGzUoUN.png","assets/r07-D2TZc8os.png","assets/r07-u4CqULJN.png","assets/r08-2pmLUaCk.png","assets/r08-CfqS39FD.png","assets/r09-CBgitwt3.png","assets/r09-DB-g9WC5.png","assets/r10-BAEwcsRo.png","assets/r10-C0lY2H4k.png","assets/r11-BVp7NL3_.png","assets/r11-_F31J5vD.png","assets/r12-B25c0S2z.png","assets/r12-MXoPnudB.png","assets/r13-4vjFXKIR.png","assets/r13-DsqEDH8F.png","assets/r14-BH3CA54A.png","assets/r14-CzwLmyGc.png","assets/r15-CTyqbPy4.png","assets/r15-DqWfPgsJ.png","assets/r16-6IwtULlP.png","assets/r16-D5R5gdzW.png","assets/r17-CbX0Qwt2.png","assets/r17-jyO6icZJ.png","assets/r18-BBsk1xcK.png","assets/r18-Cw9pbFuU.png","assets/r19-C2T9P-Jd.png","assets/r20-2maqeyuy.png","assets/r21-A5UF4O5I.png","assets/r22-BvypsVAH.png","assets/r23-CPHMgLyl.png","assets/r24-2D4Wcrn8.png","assets/r25-m46OZ6go.png","assets/r26-DTG8jevb.png","assets/r27-IwnargYg.png","assets/r28-ChjeWhZX.png","assets/r29-BwlaMgWy.png","assets/r30-CdsjvMQF.png","assets/r31-Aq9RXF59.png","assets/r32-D_jGP28Z.png","assets/ram-DnZHgCVZ.png","assets/rat-DlyIQda1.png","assets/reef-DzMp1cGa.png","assets/robber-BzHErt-U.png","assets/rooster-CHMcgYWo.png","assets/seacliffs-moNJ3VYx.png","assets/slime-Br8HM1Ti.png","assets/smuggler-CSWp1FVC.png","assets/spider-h5KWxtsJ.png","assets/springs-DV4qiCf-.png","assets/summit-B_dLWE-D.png","assets/swamp-BrN3Hxu6.png","assets/temple-B71MVqSh.png","assets/tower-B381v8pT.png","assets/treasure-h9M6KoPM.png","assets/turtles-Dqs4t93S.png","assets/village-CoG4ZjqU.png","assets/volcano-BpkhqSxS.png","assets/waterfall-Sd3FIwfu.png","assets/web-CYvnsAGK.js","assets/web-DR-xcvY3.js","assets/web-q_xBluQ4.js","assets/wreck-Cd6BIDB-.png"];
const PREFIX = 'mighty-pawn-';
const CACHE = PREFIX + 'ad09fb730704';

// One file at a time into the cache, each tried again when the network stumbles. What is saved stays saved:
// if the visit is cut short, the next one goes on from there (a cache belongs to one version, so nothing mixes).
const TRIES = 4;
async function keep(cache, file) {
  if (await cache.match(file)) return;
  for (let i = 1; ; i += 1) {
    try {
      // 'reload': past the browser's own cache, or a new version could be put together from old files.
      const res = await fetch(new Request(file, { cache: 'reload', signal: AbortSignal.timeout(20_000) }));
      if (!res.ok) throw new Error(`${file}: ${res.status}`);
      await cache.put(file, res);
      return;
    } catch (err) {
      if (i === TRIES) throw err;
      await new Promise((r) => setTimeout(r, i * 1000));
    }
  }
}

async function keepAll() {
  const cache = await caches.open(CACHE);
  const queue = [...FILES];
  let failed = null;
  const worker = async () => {
    while (queue.length) await keep(cache, queue.shift()).catch((err) => { failed = err; });
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  if (failed) throw failed; // not whole yet: the browser starts the installation again at the next visit
}

self.addEventListener('install', (e) => {
  e.waitUntil(keepAll());
  // No skipWaiting: a new version starts when the game is next opened, never in the middle of one.
});

self.addEventListener('activate', (e) => {
  // Only the game's own old versions: other pages of the same site may keep caches too.
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  const wanted = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(CACHE).then((c) => c.match(wanted, { ignoreSearch: true })).then((hit) => hit ?? fetch(e.request)));
});
