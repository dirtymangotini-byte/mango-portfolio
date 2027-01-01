import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs'
import{dirname,join}from'node:path'
import{fileURLToPath}from'node:url'
const root=join(dirname(fileURLToPath(import.meta.url)),'..')
const pd=join(root,'content','posts'),pf=join(root,'public','blog','posts.json'),bf=join(root,'src','data','posts.generated.ts')
mkdirSync(pd,{recursive:true})
const posts=readdirSync(pd).filter(n=>n.endsWith('.json')).map(n=>JSON.parse(readFileSync(join(pd,n),'utf8'))).filter(p=>p.kind!=='ai').map(p=>({slug:p.slug||p.date,date:p.date,title:p.title,dek:p.dek||'',kind:p.kind||'notes',intro:p.intro||'',article:Array.isArray(p.article)?p.article:[],sections:Array.isArray(p.sections)?p.sections:[],sources:Array.isArray(p.sources)?p.sources:[],...(Array.isArray(p.images)&&p.images.length?{images:p.images}:{}),generated:p.generated||'manual',model:p.model,synthesis:p.synthesis})).sort((a,b)=>a.date<b.date?1:-1)
mkdirSync(dirname(pf),{recursive:true});writeFileSync(pf,JSON.stringify(posts,null,2)+'\n')
mkdirSync(dirname(bf),{recursive:true});writeFileSync(bf,`// Generated\nimport type { Post } from './blog'\n\nexport const bundledPosts: Post[] = ${JSON.stringify(posts,null,2)}\n`)
const ORIGIN='https://dirtymangotini-byte.github.io'
const slugs=['nhs-provider-atlas','property-data-platform','tesco-reduced-to-clear','mango-city','freight-baron','chevron','slingshot','willow','second-brain','story-forge']
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;')
const rfc=ymd=>new Date(`${ymd}T08:00:00Z`).toUTCString()
const rss=`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0">\n<channel>\n<title>Dirty Mangotini \u2014 Dev log</title>\n<link>${ORIGIN}/blog</link>\n${posts.slice(0,30).map(p=>`<item>\n<title>${esc(p.title)}</title>\n<link>${ORIGIN}/blog/${esc(p.slug)}</link>\n<pubDate>${rfc(p.date)}</pubDate>\n<description>${esc(p.dek)}</description>\n</item>`).join('\n')}\n</channel>\n</rss>`
writeFileSync(join(root,'public','rss.xml'),rss)
const latest=posts[0]?.date
const urls=[['/',latest],['/about/'],['/blog/',latest],...posts.map(p=>[`/blog/${p.slug}/`,p.date]),...slugs.map(s=>[`/work/${s}/`])]
writeFileSync(join(root,'public','sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([p,m])=>`<url><loc>${ORIGIN}${p}</loc>${m?`<lastmod>${m}</lastmod>`:''}</url>`).join('\n')}\n</urlset>`)
writeFileSync(join(root,'public','robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${ORIGIN}/sitemap.xml\n`)
console.log(`Built ${posts.length} post(s)`)
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){}
