/* ============================================================
   VIDÉOS — dernières publications de la chaîne YouTube
   Lit le flux RSS public de la chaîne : aucune clé d'API requise.
   Servi par GET /api/youtube, réécrit vers /api/infos?flux=videos
   (vercel.json) : une route à part serait la 13e fonction du
   déploiement, au-delà des 12 du plan Hobby.
   ============================================================ */
const FLUX = 'https://www.youtube.com/feeds/videos.xml?channel_id=UCVfCJOeVDTyoWbw3b1pH1aQ';
const NOMBRE = 3;

const decoder = (texte) =>
  texte
    .replaceAll('&quot;', '"')
    .replaceAll('&apos;', "'")
    .replaceAll('&#39;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&');

function lireFlux(xml) {
  const videos = [];
  for (const [entree] of xml.matchAll(/<entry>[\s\S]*?<\/entry>/g)) {
    const id = entree.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/)?.[1];
    const titre = entree.match(/<title>([^<]+)<\/title>/)?.[1];
    if (id && titre) videos.push({ id, title: decoder(titre) });
    if (videos.length === NOMBRE) break;
  }
  return videos;
}

async function dernieresVideos() {
  const reponse = await fetch(FLUX, { signal: AbortSignal.timeout(6000) });
  if (!reponse.ok) throw new Error(`flux YouTube : statut ${reponse.status}`);
  const videos = lireFlux(await reponse.text());
  if (!videos.length) throw new Error('flux YouTube : aucune vidéo lisible');
  return videos;
}

module.exports = { dernieresVideos, lireFlux };
