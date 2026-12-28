#!/usr/bin/env python3
"""Match every quotation in a note against the full text of its sources.

Why: since 2026-12-26 notes publish without a person reading them first (EDITORIAL
section 11), so "the quotes were checked" has to be something a script shows, not
something an agent says. This fetches the note's `url` and every link in its Source
and Since publication sections (HTML or PDF, and the PDF behind any arXiv abstract),
then reports each quoted phrase that does not appear there.

It also lists quotes found only in a secondary link. Check that the note does not attribute
those to the primary source: the primary may have been revised since.

A miss is not always an error: notes also put illustrative phrases in quotation marks.
Every miss needs a decision. If it is presented as the source's words, fix or cut it.
Needs network and `pypdf`, so it runs in the pipeline, not in CI.

Run: python3 scripts/verify-quotes.py content/signal/a.md content/signal/b.md
Exit 1 if a source cannot be read (never bump last_verified on an unread source).
"""
import html, logging, os, re, subprocess, sys, tempfile, unicodedata
from concurrent.futures import ThreadPoolExecutor
from pypdf import PdfReader

logging.disable(logging.CRITICAL)
UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/130 Safari/537.36")

def fetch(url):
    fd, path = tempfile.mkstemp()
    os.close(fd)
    try:
        code = subprocess.run(["curl", "-sSL", "--compressed", "-m", "60", "-A", UA, "-o", path, "-w", "%{http_code}", url],
                              capture_output=True, text=True).stdout
        raw = open(path, "rb").read()
        if raw[:4] == b"%PDF":
            return code, "\n".join(p.extract_text() or "" for p in PdfReader(path).pages)
        text = raw.decode("utf8", "ignore")
        if "raw.githubusercontent.com" in url:  # Markdown: keep link text, drop targets
            return code, re.sub(r"\]\([^)]*\)", "]", text)
        text = re.sub(r"(?is)<(script|style)\b.*?</\1>", " ", text)
        return code, html.unescape(re.sub(r"(?s)<[^>]+>", " ", text))
    except Exception as e:
        return f"error: {e}", ""
    finally:
        os.unlink(path)

def norm(s):
    return re.sub(r"[^a-z0-9%$]+", "", unicodedata.normalize("NFKC", s).lower())

def sources(text, url):
    urls = [url]
    for name in ("Source", "Since publication"):
        section = re.search(rf"\n## {name}\n(.*?)(?=\n## |\Z)", text, re.S)
        if section:
            urls += re.findall(r"\]\((https?://[^)\s]+)\)", section[1])
    for u in list(urls):
        m = re.match(r"https://arxiv\.org/abs/([\d.]+(?:v\d+)?)", u)
        if m:
            urls.append(f"https://arxiv.org/pdf/{m[1]}")
        m = re.match(r"https://github\.com/([^/]+/[^/#?]+)/?$", u)
        if m:  # the rendered repo page truncates long READMEs
            urls.append(f"https://raw.githubusercontent.com/{m[1]}/HEAD/README.md")
    return list(dict.fromkeys(u for u in urls if "doi.org" not in u))

def quotes(text):
    body = text.split("---", 2)[2].split("\n## Related")[0]
    body = re.sub(r"\[\[[^\]|]*\|([^\]]*)\]\]", r"\1", body)
    body = re.sub(r"\[([^\]]*)\]\(([^)]*)\)", r"\1", body).replace("\u201c", '"').replace("\u201d", '"')
    # pair quotation marks per paragraph first, then drop short scare quotes
    return [q for para in body.split("\n\n") for q in re.findall(r'"([^"]+)"', para) if len(norm(q)) > 10]

def check(path):
    text = open(path).read()
    m = re.search(r"^url:\s*(\S+)", text, re.M)
    if not m:
        return path, [], [], [], ["no url (original note)"], False
    urls = sources(text, m[1])
    with ThreadPoolExecutor(6) as ex:
        got = list(ex.map(fetch, urls))
    corpus = norm(" ".join(t for _, t in got))
    qs = quotes(text)
    parts = lambda q: [p for p in re.split(r"\.\.\.|\u2026|\[[^\]]*\]", q) if len(norm(p)) > 5]
    miss = [q for q in qs if any(norm(p) not in corpus for p in parts(q))]
    # A page that was revised can hide behind an older announcement that still carries the
    # old wording (Claude's constitution, 2026-12-26), so say which quotes the `url` lacks.
    alt = m[1].replace("arxiv.org/abs/", "arxiv.org/pdf/")
    primary = norm(" ".join(t for u, (_, t) in zip(urls, got) if u in (m[1], alt)))
    second = [q for q in qs if q not in miss and any(norm(p) not in primary for p in parts(q))]
    info = [f"{c} {len(t):>7} chars  {u}" for u, (c, t) in zip(urls, got)]
    return path, qs, miss, second, info, not any(c == "200" and len(x) > 200 for c, x in got)

if __name__ == "__main__":
    unread = False
    with ThreadPoolExecutor(4) as ex:
        for path, qs, miss, second, info, bad in ex.map(check, sys.argv[1:]):
            print(f"\n{path}\n  quotes matched: {len(qs) - len(miss)}/{len(qs)}")
            for line in info: print("  " + line)
            for q in miss: print("  NOT FOUND: " + " ".join(q.split())[:240])
            for q in second: print("  NOT IN THE PRIMARY url (only in another link): " + " ".join(q.split())[:240])
            if bad:
                unread = True
                print("  NO SOURCE COULD BE READ. Do not bump last_verified.")
    sys.exit(1 if unread else 0)
