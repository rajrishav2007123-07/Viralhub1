export async function onRequest({params, env}) {
  const id = String(params.id || '').replace(/[^a-f0-9-]/gi, '');
  const base = new URL('/', 'https://studyhub.example');
  const fallback = (title, desc) => new Response(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"></head><body><script>location.replace('/#p${encodeURIComponent(id)}')</script><a href="/#p${encodeURIComponent(id)}">Open StudyHub post</a></body></html>`, {headers:{'content-type':'text/html;charset=utf-8','cache-control':'public,max-age=60'}});
  if(!env.SUPABASE_URL||!env.SUPABASE_ANON_KEY) return fallback('StudyHub','Open this study post.');
  try {
    const r=await fetch(`${env.SUPABASE_URL}/rest/v1/posts?id=eq.${encodeURIComponent(id)}&status=eq.published&select=id,title,category,thumb&limit=1`,{headers:{apikey:env.SUPABASE_ANON_KEY,authorization:`Bearer ${env.SUPABASE_ANON_KEY}`}});
    const rows=await r.json();const p=rows?.[0];if(!p)return fallback('StudyHub','This study post may have been removed.');
    const title=p.title||'StudyHub';const desc=p.category?`Study notes and resources · ${p.category}`:'Study notes and resources';const image=p.thumb||'';
    const html=`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} · StudyHub</title><meta name="description" content="${esc(desc)}"><meta property="og:type" content="article"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="/p/${encodeURIComponent(id)}">${image?`<meta property="og:image" content="${esc(image)}">`:''}<meta name="twitter:card" content="summary_large_image"><meta http-equiv="refresh" content="0;url=/#p${encodeURIComponent(id)}"></head><body><a href="/#p${encodeURIComponent(id)}">Open ${esc(title)}</a></body></html>`;
    return new Response(html,{headers:{'content-type':'text/html;charset=utf-8','cache-control':'public,max-age=60','x-content-type-options':'nosniff'}});
  } catch { return fallback('StudyHub','Open this study post.'); }
}
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
