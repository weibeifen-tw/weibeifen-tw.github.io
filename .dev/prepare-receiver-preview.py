"""Create an owner-private preview package from the already validated Jekyll output.
Never modify _site, production deploy, credentials or database.
"""
from pathlib import Path
import re, shutil
root=Path("_site")
out=Path("_receiver_preview")
assert (root/"index.html").is_file()
assert not out.exists()
shutil.copytree(root,out,ignore=shutil.ignore_patterns(".git",".github","CNAME","sitemap.xml","admin","auth","login-test","sw.js"))
# Prevent crawler discovery, external script execution, and any connection to production auth.
csp = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self'; worker-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'none'"
meta = '<meta name="robots" content="noindex, nofollow"><meta http-equiv="Content-Security-Policy" content="'+csp+'">'
for f in out.rglob("*.html"):
    s=f.read_text(encoding="utf-8")
    s=re.sub(r'(supabaseUrl|publishableKey|siteOrigin)\s*:\s*"[^"]*"',lambda m:m.group(1)+': ""',s)
    if '<head>' in s: s=s.replace('<head>','<head>'+meta,1)
    if f.relative_to(out).as_posix()=="member/index.html":
        s=s.replace('<div class="member-page">','<p role="note">獨立預覽：正式 Google 登入及會員資料已隔離，請勿輸入帳號資料。</p><div class="member-page">',1)
    f.write_text(s,encoding="utf-8")
(out/"robots.txt").write_text("User-agent: *\nDisallow: /\n",encoding="utf-8")
assert not (out/"admin").exists() and not (out/"auth").exists()
assert not (out/"CNAME").exists()
assert "connect-src 'self'" in (out/"index.html").read_text(encoding="utf-8")
assert not re.search(r'supabaseUrl\s*:\s*"https:',"\n".join(f.read_text(encoding="utf-8") for f in out.rglob("*.html")))
print("PASS isolated public-content preview package")
