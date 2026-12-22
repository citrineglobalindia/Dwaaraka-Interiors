#!/usr/bin/env python3
"""Builds the dedicated About, Services, Projects and Testimonials pages from the
matching sections of index.html, so each section is edited in one place only.
Run after changing those sections:  python3 tools/build_pages.py"""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
home = open(os.path.join(ROOT, "index.html")).read()
contact = open(os.path.join(ROOT, "contact.html")).read()
def section(sid):
    a = home.rfind("<section", 0, home.index(f'id="{sid}"'))
    return home[a:home.index("</section>", a) + 10]
nav = contact[contact.index('<header class="bnav">'):contact.index("</header>") + 9].replace(' class="on"', "")
foot = contact[contact.index('<footer class="bfoot">'):contact.index("</footer>") + 9]
lightbox = home[home.index('<div class="lb" id="lb"'):home.index("<script>", home.index('<div class="lb" id="lb"'))]
band = section("contact")
PAGES = [
 ("about", "About Us", "About Dwaaraka Interiors", "Dwaaraka Interiors is a Bengaluru interior design and execution studio. One team from first drawing to handover.", False),
 ("services", "Services", "Interior Design Services in Bengaluru", "Home interiors, modular kitchens, wardrobes, living rooms, bedrooms, pooja rooms, false ceilings, lighting and turnkey execution.", False),
 ("projects", "Projects", "Our Projects", "Interior design projects by Dwaaraka Interiors: living rooms, kitchens, bedrooms and complete homes in Bengaluru.", True),
 ("testimonials", "Reviews", "Client Reviews", "What homeowners say about working with Dwaaraka Interiors, with our Google rating and reviews.", False),
]
for sid, label, title, desc, lb in PAGES:
    n = nav.replace(f'<a href="{sid}.html">', f'<a href="{sid}.html" class="on">')
    page = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} | Dwaaraka Interiors, Bengaluru</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title} | Dwaaraka Interiors"><meta property="og:description" content="{desc}">
<link rel="stylesheet" href="css/fonts.css"><link rel="stylesheet" href="css/site.css"><link rel="stylesheet" href="css/pages.css"><script src="js/cms.js"></script>
<style>*{{box-sizing:border-box}}html,body{{margin:0;background:#17100b;color:var(--cream);font-family:Manrope,system-ui,sans-serif}}a{{color:inherit;text-decoration:none}}
main>.sec:first-child{{min-height:62vh}}.svc-hero{{padding-top:clamp(56px,9vh,96px)}}</style></head>
<body>{n}
<main>
{section(sid)}
{band}
</main>
{foot}
{lightbox if lb else ""}
<script src="js/vendor/lenis.min.js"></script><script src="js/config.js"></script>{'<script src="js/projects.js"></script>' if lb else ''}{'<script src="js/reviews.js"></script>' if sid=='testimonials' else ''}
<script src="js/smooth.js"></script><script src="js/site.js"></script><script src="js/contact.js"></script><script src="js/nav.js"></script><script src="js/lead.js"></script></body></html>
'''
    open(os.path.join(ROOT, f"{sid}.html"), "w").write(page)
print("built", ", ".join(p[0] + ".html" for p in PAGES))
