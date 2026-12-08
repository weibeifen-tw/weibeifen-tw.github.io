#!/usr/bin/env python3
"""Fingerprint built static CSS/JS references, not HTML, public JSON or private data."""
import argparse
import hashlib
import re
import tempfile
from pathlib import Path

ASSET = r"/assets/[A-Za-z0-9_.-]+(?:/[A-Za-z0-9_.-]+)*\.(?:css|js)"
VERSION = r"(?:[0-9]+|h-[0-9a-f]{24})"
REF = re.compile(r"""(?P<prefix>\b(?:src|href)\s*=\s*["']|\bauth\s*:\s*["'])(?P<path>""" + ASSET + r")\?v=" + VERSION + r"""(?=["'])""")
CORE = ("/assets/style.css", "/assets/js/reading-store.js", "/assets/app.js")


def rewrite(root):
    root = root.resolve()
    versions = {}

    def version(path):
        if path not in versions:
            asset = (root / path.lstrip("/")).resolve()
            if not asset.is_relative_to(root / "assets") or not asset.is_file():
                raise ValueError("Missing or invalid static asset: " + path)
            versions[path] = "h-" + hashlib.sha256(asset.read_bytes()).hexdigest()[:24]
        return versions[path]

    # Build the edits before writing; a missing asset fails the entire build.
    edits = []
    for page in sorted(root.rglob("*.html")):
        original = page.read_text(encoding="utf-8")
        updated = REF.sub(lambda m: m["prefix"] + m["path"] + "?v=" + version(m["path"]), original)
        if updated != original:
            edits.append((page, updated))
    worker = root / "sw.js"
    original = worker.read_text(encoding="utf-8")
    updated = original
    for path in CORE:
        expression = re.compile(r"'" + re.escape(path) + r"\?v=(?:' \+ VER|" + VERSION + r"')")
        updated, count = expression.subn("'" + path + "?v=" + version(path) + "'", updated)
        if count != 1:
            raise ValueError("Expected exactly one service-worker precache reference: " + path)
    if updated != original:
        edits.append((worker, updated))
    for path, content in edits:
        path.write_text(content, encoding="utf-8")
    print(f"Static fingerprints: {len(versions)} assets; updated {len(edits)} output files.")
    return versions


def self_test():
    with tempfile.TemporaryDirectory() as directory:
        root = Path(directory)
        for path in CORE + ("/assets/auth.js",):
            file = root / path.lstrip("/")
            file.parent.mkdir(parents=True, exist_ok=True)
            file.write_bytes(path.encode())
        page = root / "index.html"
        original = '<link href="/assets/style.css?v=100"><script src="/assets/app.js?v=100"></script><script>const x={auth:"/assets/auth.js?v=100"};window.VER="100";</script><a href="/assets/posts.json?v=100">json</a>'
        page.write_text(original, encoding="utf-8")
        (root / "sw.js").write_text("const PRECACHE = [" + ",".join("'" + p + "?v=' + VER" for p in CORE) + "];", encoding="utf-8")
        first = rewrite(root)
        rendered = page.read_bytes()
        assert rewrite(root) == first and page.read_bytes() == rendered
        assert b"/assets/posts.json?v=100" in rendered and b'window.VER="100"' in rendered
        page.write_text(original.replace("100", "200"), encoding="utf-8")
        assert rewrite(root) == first
        assert first["/assets/app.js"].encode() in page.read_bytes()
        (root / "assets/app.js").write_bytes(b"new application")
        second = rewrite(root)
        assert second["/assets/app.js"] != first["/assets/app.js"]
        assert all(second[p] == first[p] for p in first if p != "/assets/app.js")
        assert second["/assets/app.js"].encode() in (root / "sw.js").read_bytes()
        print("PASS unchanged build, single-file change, auth URL, JSON isolation and precache parity")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("root", nargs="?", default="_site", type=Path)
    parser.add_argument("--self-test", action="store_true")
    args = parser.parse_args()
    if args.self_test:
        self_test()
    else:
        rewrite(args.root)
