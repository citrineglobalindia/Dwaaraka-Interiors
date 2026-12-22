#!/usr/bin/env python3
"""Builds the blog: blog/index.html, one page per article, share images, and the
three latest posts on the home page. Edit tools/posts.json, then run:
    python3 tools/build_blog.py
SITE_URL is used for the link previews shown on WhatsApp, Facebook, LinkedIn and X;
change it when the site moves to its own domain and run this again."""
import json, re, os, html
from PIL import Image
SITE_URL = "https://dwaaraka-interiors-citrineglobals-projects.vercel.app"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATE, DATE_H = "2026-12-22", "December 2026"
posts = json.load(open(os.path.join(ROOT, "tools/posts.json")))
e = html.escape
slugify = lambda t: re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")

ICON = {
 "wa": '<path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 13.9c-.2.6-1.300 1.2-1.800 1.200-.5.1-1.100.1-1.800-.1-1.700-.6-3.500-1.700-5-3.900-1-1.400-1.200-2.400-1.200-3 0-.9.500-1.500.800-1.800.200-.2.500-.3.700-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .6-.3.6-.7.8-.5 1.100.800 1.300 1.700 2 2.900 2.600.3.100.5.100.700-.1l.9-1c.2-.3.400-.2.700-.1l1.900.9c.3.1.5.2.5.4 0 .200 0 .600-.2 1z"/>',
 "fb": '<path d="M13.5 22v-8.200h2.700l.4-3.200h-3.100V8.600c0-.9.300-1.600 1.600-1.600h1.700V4.100C16.500 4.100 15.500 4 14.400 4c-2.400 0-4 1.500-4 4.100v2.500H7.700v3.200h2.700V22z"/>',
 "x": '<path d="M17.800 3h3.100l-6.800 7.700L22 21h-6.200l-4.900-6.400L5.300 21H2.200l7.200-8.300L1.800 3h6.400l4.400 5.800zm-1.100 16.200h1.700L7.200 4.700H5.400z"/>',
 "in": '<path d="M4.500 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM2.800 8.800h3.400V21H2.800zM9 8.800h3.200v1.700c.5-.9 1.700-2 3.600-2 3.800 0 4.500 2.500 4.500 5.800V21h-3.400v-5.900c0-1.400 0-3.200-2-3.200s-2.300 1.500-2.300 3.100V21H9z"/>',
 "pin": '<path d="M12 2a10 10 0 0 0-3.600 19.300c-.1-.8-.2-2 0-2.900l1.200-5s-.3-.6-.3-1.500c0-1.400.8-2.400 1.800-2.400.9 0 1.300.6 1.300 1.400 0 .9-.5 2.100-.8 3.300-.2 1 .5 1.800 1.500 1.800 1.800 0 3.100-1.900 3.100-4.600 0-2.400-1.700-4.100-4.200-4.100a4.300 4.300 0 0 0-4.500 4.300c0 .9.3 1.800.7 2.300.1.1.1.2.1.300l-.3 1.100c0 .2-.1.200-.3.1-1.200-.6-2-2.300-2-3.800 0-3 2.200-5.800 6.400-5.800 3.300 0 5.900 2.400 5.900 5.600 0 3.300-2.100 6-5 6-1 0-1.900-.5-2.200-1.100l-.6 2.300c-.2.800-.8 1.900-1.200 2.500A10 10 0 1 0 12 2z"/>',
 "mail": '<path d="M3 5h18v14H3zm2 2.300V17h14V7.300l-7 5.500z"/>',
 "link": '<path d="M10.600 13.400a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1.100 1.100 1.400 1.400 1.100-1.100a2 2 0 1 1 2.900 2.900l-3 3a2 2 0 0 1-2.900 0zm2.800-2.800a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1.100-1.100-1.400-1.400-1.100 1.100a2 2 0 1 1-2.900-2.900l3-3a2 2 0 0 1 2.900 0z"/>',
 "share": '<path d="M18 16a3 3 0 0 0-2.300 1.100L8.900 13a3 3 0 0 0 0-2l6.800-4.100A3 3 0 1 0 15 5l-6.800 4.100a3 3 0 1 0 0 5.800L15 19a3 3 0 1 0 3-3z"/>',
}
for k in ICON: ICON[k] = re.sub(r"(\d*\.\d+?)00\b", r"\1", ICON[k])
svg = lambda k: f'<svg viewBox="0 0 24 24" aria-hidden="true">{ICON[k]}</svg>'

def share_bar(cls=""):
    b = lambda net, label: f'<button type="button" class="sh sh-{net}" data-share="{net}" aria-label="{label}" title="{label}">{svg(net)}</button>'
    return (f'<div class="share {cls}"><span class="share-l">Share</span>'
            + b("wa", "Share on WhatsApp") + b("fb", "Share on Facebook") + b("x", "Share on X")
            + b("in", "Share on LinkedIn") + b("pin", "Save to Pinterest") + b("mail", "Share by email")
            + b("link", "Copy link")
            + f'<button type="button" class="sh sh-more" data-share="native" aria-label="More sharing options" title="More">{svg("share")}</button>'
            + '<span class="share-note" role="status" aria-live="polite"></span></div>')

HEAD = lambda title, desc, url, img, extra="": f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)} | Dwaaraka Interiors</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:site_name" content="Dwaaraka Interiors"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url}"><meta property="og:image" content="{img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{e(title)}"><meta name="twitter:description" content="{e(desc)}"><meta name="twitter:image" content="{img}">
{extra}<link rel="stylesheet" href="../css/fonts.css"><link rel="stylesheet" href="../css/blog.css"></head>
<body><div class="prog" id="prog"></div>
<header class="bnav"><a class="logo" href="../index.html"><b>DWAARAKA</b><span>INTERIORS</span></a>
<nav><a href="../index.html#about">About</a><a href="../index.html#services">Services</a><a href="../index.html#projects">Projects</a><a href="index.html" class="on">Blog</a></nav>
<a class="cta" href="../index.html#contact">Free Consultation →</a></header>
'''
FOOT = '''<footer class="bfoot"><a class="logo" href="../index.html"><b>DWAARAKA</b><span>INTERIORS</span></a><p>Interiors that reflect your lifestyle. Bengaluru.</p><a href="../index.html#contact">Get in touch →</a><span class="credit">Designed and developed by <a href="https://stepstones.in" target="_blank" rel="noopener">Stepstones</a></span></footer>
<script src="../js/blog.js"></script></body></html>'''

def card(p, pre="", cls="pcard"):
    return (f'<a class="{cls}" href="{pre}{p["slug"]}.html" data-cat="{e(p["cat"])}" data-text="{e((p["title"]+" "+p["desc"]+" "+p["cat"]).lower())}">'
            f'<span class="pimg"><img loading="lazy" src="{"../" if pre=="" else ""}{p["img"]}_t.webp" alt="{e(p["alt"])}"></span>'
            f'<span class="pbody"><small>{e(p["cat"])} · {p["mins"]} min read</small><b>{e(p["title"])}</b><span class="pd">{e(p["desc"])}</span><i>Read article →</i></span></a>')

os.makedirs(os.path.join(ROOT, "assets/blog"), exist_ok=True)
for p in posts:
    words = len(re.sub(r"<[^>]+>", " ", p["body"]).split())
    p["mins"] = max(2, round(words / 200))
    # 1200x630 JPEG for link previews
    im = Image.open(os.path.join(ROOT, p["img"] + ".webp")).convert("RGB")
    w, h = im.size; r = 1200 / 630
    if w / h > r: nw = int(h * r); im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else: nh = int(w / r); im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    im.resize((1200, 630), Image.LANCZOS).save(os.path.join(ROOT, f"assets/blog/{p['slug']}.jpg"), quality=84)

for i, p in enumerate(posts):
    url = f"{SITE_URL}/blog/{p['slug']}.html"; img = f"{SITE_URL}/assets/blog/{p['slug']}.jpg"
    toc = []
    def h2(m):
        t = re.sub(r"<[^>]+>", "", m.group(1)); s = slugify(t); toc.append((s, t)); return f'<h2 id="{s}">{m.group(1)}</h2>'
    body = re.sub(r"<h2>(.*?)</h2>", h2, p["body"])
    ld = json.dumps({"@context": "https://schema.org", "@type": "BlogPosting", "headline": p["title"], "description": p["desc"], "image": img,
                     "datePublished": DATE, "author": {"@type": "Organization", "name": "Dwaaraka Interiors"},
                     "publisher": {"@type": "Organization", "name": "Dwaaraka Interiors"}, "mainEntityOfPage": url})
    extra = f'<meta property="og:type" content="article"><meta property="article:published_time" content="{DATE}"><meta property="article:section" content="{e(p["cat"])}">\n<script type="application/ld+json">{ld}</script>\n'
    rel = [q for q in posts if q is not p][i % 2:][:3]
    if len(rel) < 3: rel = [q for q in posts if q is not p][:3]
    nxt, prv = posts[(i + 1) % len(posts)], posts[i - 1]
    page = HEAD(p["title"], p["desc"], url, img, extra) + f'''<main>
<div class="ahead"><a class="crumb" href="index.html">← All articles</a><small>{e(p["cat"])}</small><h1>{e(p["title"])}</h1>
<p class="standfirst">{e(p["desc"])}</p><div class="meta"><span>Dwaaraka Interiors</span><span>{DATE_H}</span><span>{p["mins"]} min read</span></div>{share_bar("top")}</div>
<figure class="cover"><img src="../{p["img"]}.webp" alt="{e(p["alt"])}" data-pin="{img}"></figure>
<div class="acols"><aside class="toc"><b>In this article</b><ol>{"".join(f'<li><a href="#{s}">{e(t)}</a></li>' for s, t in toc)}</ol>{share_bar("side")}</aside>
<article class="abody" id="article" data-title="{e(p["title"])}" data-desc="{e(p["desc"])}">
{body}
<div class="aend"><p>Found this useful? Share it with someone planning their home.</p>{share_bar("end")}</div>
<div class="acta"><div><b>Planning your interiors?</b><p>Tell us about your space and we will arrange a free consultation.</p></div><a class="cta" href="../index.html#contact">Get a Free Consultation →</a></div>
<nav class="pn"><a href="{prv["slug"]}.html"><small>← Previous</small><b>{e(prv["title"])}</b></a><a href="{nxt["slug"]}.html"><small>Next →</small><b>{e(nxt["title"])}</b></a></nav>
</article></div>
<section class="more"><h2>Keep <em>reading</em></h2><div class="pgrid">{"".join(card(q) for q in rel)}</div></section>
</main>
''' + FOOT
    open(os.path.join(ROOT, f"blog/{p['slug']}.html"), "w").write(page)

cats = []
for p in posts:
    if p["cat"] not in cats: cats.append(p["cat"])
f = posts[0]
ld = json.dumps({"@context": "https://schema.org", "@type": "Blog", "name": "Dwaaraka Interiors Blog", "url": f"{SITE_URL}/blog/",
                 "blogPost": [{"@type": "BlogPosting", "headline": p["title"], "url": f"{SITE_URL}/blog/{p['slug']}.html"} for p in posts]})
idx = HEAD("Interior design ideas and guides", "Practical guides on kitchens, wardrobes, living rooms, lighting and materials from Dwaaraka Interiors, Bengaluru.",
           f"{SITE_URL}/blog/", f"{SITE_URL}/assets/blog/{f['slug']}.jpg", f'<meta property="og:type" content="website">\n<script type="application/ld+json">{ld}</script>\n') + f'''<main class="bindex">
<div class="ihead"><small>Blog</small><h1>Ideas for your <em>home</em></h1><p class="standfirst">Practical guides from our design team on planning, materials and lighting.</p></div>
<a class="feat" href="{f["slug"]}.html"><span class="pimg"><img src="../{f["img"]}.webp" alt="{e(f["alt"])}"></span><span class="pbody"><small>Featured · {e(f["cat"])} · {f["mins"]} min read</small><b>{e(f["title"])}</b><span class="pd">{e(f["desc"])}</span><i>Read article →</i></span></a>
<div class="tools"><div class="chips" role="group" aria-label="Filter by topic"><button type="button" class="chip on" data-cat="">All</button>{"".join(f'<button type="button" class="chip" data-cat="{e(c)}">{e(c)}</button>' for c in cats)}</div>
<label class="search"><span class="vh">Search articles</span><input type="search" id="q" placeholder="Search articles"></label></div>
<div class="pgrid" id="pgrid">{"".join(card(p) for p in posts)}</div><p class="none" id="none" hidden>No articles match that search.</p>
</main>
''' + FOOT
open(os.path.join(ROOT, "blog/index.html"), "w").write(idx)

home = open(os.path.join(ROOT, "index.html")).read()
block = ('<div class="blog-grid stagger">\n' + "".join(
    f'    <a class="post reveal" href="blog/{p["slug"]}.html"><img loading="lazy" src="{p["img"]}_t.webp" alt="{e(p["alt"])}"><div><small>{e(p["cat"])} · {p["mins"]} min read</small><b>{e(p["title"])}</b><p>{e(p["desc"])}</p></div></a>\n'
    for p in posts[:3]) + '  </div>\n  <div class="blog-all reveal"><a class="btn-line" href="blog/index.html">View all articles →</a></div>\n')
home = re.sub(r"<!--BLOG-HOME-->.*?<!--/BLOG-HOME-->", lambda m: "<!--BLOG-HOME-->" + block + "<!--/BLOG-HOME-->", home, flags=re.S)
open(os.path.join(ROOT, "index.html"), "w").write(home)
sm = "\n".join(f"  <url><loc>{u}</loc></url>" for u in [SITE_URL + "/", SITE_URL + "/blog/"] + [f"{SITE_URL}/blog/{p['slug']}.html" for p in posts])
open(os.path.join(ROOT, "sitemap.xml"), "w").write(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{sm}\n</urlset>\n')
print("built", len(posts), "posts")
