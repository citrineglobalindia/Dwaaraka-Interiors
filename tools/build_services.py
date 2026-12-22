#!/usr/bin/env python3
"""Builds one page per service in services/, links the cards on the home page to them,
and then rebuilds the About/Services/Projects/Testimonials pages.  python3 tools/build_services.py"""
import os, re, html, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from services_data import S
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
e = html.escape
ICON = {
'sofa':'<path d="M8 18v-6a4 4 0 0 1 4-4h24a4 4 0 0 1 4 4v6"/><path d="M4 18a4 4 0 0 1 8 0v6h24v-6a4 4 0 0 1 8 0v10H4z"/><path d="M10 28v4M38 28v4"/>',
'kit':'<path d="M18 4h12l6 12H12z"/><path d="M6 22h36v10H6z"/><path d="M12 27h8M28 27h8M24 16v6"/>',
'war':'<rect x="12" y="3" width="24" height="28"/><path d="M24 3v28M21 17v3M27 17v3M14 31v3M34 31v3"/>',
'tv':'<rect x="9" y="5" width="30" height="17" rx="1.5"/><path d="M5 27h38v5H5zM16 27v5M32 27v5"/>',
'bed':'<path d="M5 30V10M5 22h38v8M43 30v3M5 30v3"/><path d="M9 22v-5a3 3 0 0 1 3-3h7a3 3 0 0 1 3 3v5M22 22v-3a3 3 0 0 1 3-3h13a5 5 0 0 1 5 5v1"/>',
'kid':'<path d="M6 30V8M6 16h36v14M6 30h36M42 30v3M6 30v3M6 23h36"/><path d="M12 16v-4h8v4"/><circle cx="34" cy="8" r="3"/>',
'pooja':'<path d="M24 3c3 4 3 7 0 9-3-2-3-5 0-9z"/><path d="M14 16h20l3 6H11zM14 22v10M34 22v10M10 32h28M20 32v-6h8v6"/>',
'ceil':'<path d="M4 6h40M8 6v5h32V6"/><path d="M14 11v3M24 11v3M34 11v3"/><path d="M12 20l-3 6M24 19v8M36 20l3 6"/>',
'dine':'<path d="M8 16h32M12 16v16M36 16v16"/><path d="M4 12v20M4 22h6v10M44 12v20M44 22h-6v10"/>',
'desk':'<path d="M5 14h38M8 14v18M40 14v18M26 14v9h14"/><rect x="12" y="4" width="14" height="8" rx="1"/><path d="M19 12v2"/>',
'bath':'<path d="M5 18h38v4a8 8 0 0 1-8 8H13a8 8 0 0 1-8-8z"/><path d="M12 30v3M36 30v3M10 18V8a3 3 0 0 1 6 0"/>',
'stairs':'<path d="M5 31h9v-7h9v-7h9v-7h11"/><path d="M5 31V20M43 10v21H5"/>',
'bal':'<path d="M5 31h38M8 31V14M40 31V14M5 14h38M16 14v17M24 14v17M32 14v17"/><path d="M24 4c4 2 5 5 3 8h-6c-2-3-1-6 3-8z"/>',
'panel':'<rect x="6" y="4" width="36" height="28"/><path d="M15 4v28M24 4v28M33 4v28"/>',
'plan':'<rect x="10" y="3" width="28" height="30"/><path d="M24 3v12M10 15h9M29 15h9M24 22v11M10 24h6"/>',
'cube':'<path d="M24 3 41 11v15L24 34 7 26V11z"/><path d="M7 11l17 8 17-8M24 19v15"/>',
'key':'<path d="M6 17 24 4l18 13"/><path d="M11 14v19h26V14"/><path d="M20 33V22h8v11"/>',
'office':'<rect x="8" y="4" width="20" height="29"/><path d="M28 14h12v19H28M13 10h4M19 10h4M13 16h4M19 16h4M13 22h4M19 22h4M33 20h3M33 26h3M16 33v-5h4v5"/>',
'reno':'<path d="M6 30 22 14M22 14l-4-4 6-6 10 10-6 6z"/><path d="M30 26l10 6M34 22l8 5"/>',
'light':'<path d="M24 3v6"/><path d="M14 22a10 10 0 0 1 20 0z"/><path d="M20 26a4 4 0 0 0 8 0M24 30v3"/>',
'curtain':'<path d="M5 5h38"/><path d="M8 5c0 12-1 20-2 27h9c0-9 1-18 5-27M40 5c0 12 1 20 2 27h-9c0-9-1-18-5-27"/>',
'chair':'<path d="M14 4h20v14H14zM10 18h28v6H10zM13 24v9M35 24v9"/>'}
svg = lambda k: f'<svg viewBox="0 0 48 36" aria-hidden="true">{ICON[k]}</svg>'
ARROW = '<span class="sgo" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6"/></svg></span>'
CARDS = ["complete-home-interiors","modular-kitchens","wardrobes-and-walk-ins","living-room-and-tv-units","bedroom-interiors","kids-rooms","pooja-rooms"]
by = {s[0]: s for s in S}

# 1) home page services block: cards and chips link to their pages
home = open(os.path.join(ROOT, "index.html")).read()
a = home.index('<div class="scards stagger">'); b = home.index("</section>", a)
SHORT = {"bedroom-interiors": "Bedrooms", "pooja-rooms": "Pooja Rooms"}
card = lambda s, title=None: (f'\n      <a class="scard reveal" href="services/{s[0]}.html"><img loading="lazy" src="assets/projects/{s[6][0]}.webp" alt="{e(s[1])}">'
                              f'<span class="sbody"><span class="sic">{svg(s[2])}</span><b data-cms="svc.{s[0]}.title">{title or SHORT.get(s[0], s[1])}</b><span class="sd" data-cms="svc.{s[0]}.tag">{e(s[3])}</span></span>{ARROW}</a>')
other = ('\n      <a class="scard reveal" href="services.html#more-services"><img loading="lazy" src="assets/projects/p4/07.webp" alt="Terrace lounge">'
         f'<span class="sbody"><span class="sic">{svg("dine")}</span><b>Other Spaces</b><span class="sd">Balconies, home offices, utility areas and more.</span></span>{ARROW}</a>')
chips = "".join(f'<li><a href="services/{s[0]}.html">{e(s[1])}</a></li>' for s in S if s[0] not in CARDS)
home = home[:a] + '<div class="scards stagger">' + "".join(card(by[k]) for k in CARDS) + other + '\n    </div>\n    <div class="smore reveal" id="more-services"><b>We also take on</b><ul>' + chips + "</ul></div>\n  </div>\n" + home[b:]
open(os.path.join(ROOT, "index.html"), "w").write(home)

# 2) one page per service
contact = open(os.path.join(ROOT, "contact.html")).read()
up = lambda h: re.sub(r'(href|src)="(?!https?:|mailto:|tel:|#|\.\./)', r'\1="../', h)
nav = up(contact[contact.index('<header class="bnav">'):contact.index("</header>") + 9].replace(' class="on"', "")).replace('<a href="../services.html">', '<a href="../services.html" class="on">')
foot = up(contact[contact.index('<footer class="bfoot">'):contact.index("</footer>") + 9])
band = up(home[home.rfind("<section", 0, home.index('id="contact"')):home.index("</section>", home.index('id="contact"')) + 10])
STEPS = [("Consultation", "We visit, measure and understand how you use the space."), ("3D design", "You see the design in 3D and refine it with us."),
         ("Execution", "Our team builds and installs to the approved design."), ("Handover", "A finished, cleaned space, ready to use.")]
SI = ['<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/></svg>',
      '<svg viewBox="0 0 24 24"><path d="M12 3l8 4.200v9.600L12 21l-8-4.200V7.200z"/><path d="M4 7.200l8 4.3 8-4.300M12 11.500V21"/></svg>',
      '<svg viewBox="0 0 24 24"><path d="M14 6l4 4-9.5 9.500H4.500v-4z"/><path d="M12.5 7.500l4 4M15 4l5 5"/></svg>',
      '<svg viewBox="0 0 24 24"><circle cx="8" cy="15" r="4"/><path d="M11 12l8.5-8.500M16 7l3 3M14 9l2 2"/></svg>']
for i, (slug, title, ic, tag, intro, inc, imgs) in enumerate(S):
    rel = [S[(i + k) % len(S)] for k in (1, 2, 3)]
    page = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)} in Bengaluru | Dwaaraka Interiors</title>
<meta name="description" content="{e(tag)} Dwaaraka Interiors, Padmanabhanagar, Bengaluru.">
<meta property="og:title" content="{e(title)} | Dwaaraka Interiors"><meta property="og:description" content="{e(tag)}">
<link rel="stylesheet" href="../css/fonts.css"><link rel="stylesheet" href="../css/site.css"><link rel="stylesheet" href="../css/pages.css"><script src="../js/cms.js"></script>
<style>*{{box-sizing:border-box}}html,body{{margin:0;background:#17100b;color:var(--cream);font-family:Manrope,system-ui,sans-serif}}a{{color:inherit;text-decoration:none}}</style></head>
<body>{nav}
<main>
<section class="svc-sec sp">
  <div class="svc-hero sp-hero"><img src="../assets/projects/{imgs[0]}.webp" alt="{e(title)}" data-par="0.05"><div class="wrap">
    <a class="sp-back reveal" href="../services.html">← All services</a>
    <div class="sp-ic reveal">{svg(ic)}</div>
    <h1 class="reveal" data-cms="svc.{slug}.title">{e(title)}</h1>
    <p class="lead reveal" data-cms="svc.{slug}.tag">{e(tag)}</p>
    <a class="ct-btn sp-cta reveal" href="../contact.html">Get a Free Consultation →</a>
  </div></div>
  <div class="wrap sp-body">
    <div class="sp-two">
      <div class="reveal"><div class="eyebrow">Overview</div><h2 class="sp-h">How we approach <em>it</em></h2><p class="sp-intro" data-cms="svc.{slug}.intro">{e(intro)}</p></div>
      <div class="sp-inc reveal"><b>What is included</b><ul data-cms-list="svc.{slug}.inc">{"".join(f"<li>{e(x)}</li>" for x in inc)}</ul></div>
    </div>
    <div class="eyebrow reveal sp-gap">From our projects</div>
    <div class="sp-gal stagger">{"".join(f'<figure class="reveal"><img loading="lazy" src="../assets/projects/{g}.webp" alt="{e(title)}: design view {n+1}"></figure>' for n, g in enumerate(imgs))}</div>
    <div class="sp-how reveal">
      <div class="sp-how-h"><div class="eyebrow">How it works</div><h2>Four steps to your <em>finished space</em></h2></div>
      <ol class="sp-flow stagger">{"".join(f'<li class="reveal"><span class="sp-n">{n+1}</span><span class="sp-fi">{SI[n]}</span><b>{t}</b><span class="sp-fd">{d}</span></li>' for n, (t, d) in enumerate(STEPS))}</ol>
    </div>
    <div class="eyebrow reveal sp-gap">More services</div>
    <div class="scards sp-rel stagger">{"".join(up(card(r, r[1])) for r in rel)}</div>
  </div>
</section>
{band}
</main>
{foot}
<script src="../js/vendor/lenis.min.js"></script><script src="../js/config.js"></script><script src="../js/smooth.js"></script><script src="../js/site.js"></script><script src="../js/contact.js"></script><script src="../js/nav.js"></script><script src="../js/lead.js"></script></body></html>
'''
    open(os.path.join(ROOT, f"services/{slug}.html"), "w").write(page)
print("built", len(S), "service pages")
subprocess.run([sys.executable, os.path.join(ROOT, "tools/build_pages.py")], check=True)
