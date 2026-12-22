#!/usr/bin/env python3
"""Writes admin/data.js (blog posts and services) for the admin panel.  python3 tools/build_admin.py"""
import os, sys, json, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
from services_data import S
posts = json.load(open(os.path.join(ROOT, "tools/posts.json")))
data = {"posts": [{"title": p["title"], "slug": p["slug"], "cat": p["cat"], "img": p["img"] + "_t.webp", "words": len(re.sub(r"<[^>]+>", " ", p["body"]).split())} for p in posts],
        "services": [{"title": s[1], "slug": s[0], "tag": s[3], "img": s[6][0] + ".webp", "items": len(s[5]), "images": len(s[6])} for s in S]}
open(os.path.join(ROOT, "admin/data.js"), "w").write("window.DW_ADMIN = " + json.dumps(data, ensure_ascii=False) + ";\n")
print("admin data:", len(data["posts"]), "posts,", len(data["services"]), "services")
