#!/usr/bin/env python3
"""Validate the CSP and executable script sources of published HTML."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import json
import sys

ROOT = Path(__file__).resolve().parents[1]
REQUIRED = {
    "default-src": ["'none'"], "script-src": ["'self'"],
    "object-src": ["'none'"], "base-uri": ["'none'"],
    "form-action": ["'none'"], "frame-src": ["'none'"],
    "worker-src": ["'none'"], "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:"], "font-src": ["'self'"],
    "manifest-src": ["'none'"], "upgrade-insecure-requests": [],
}
ERRORS = []

class Audit(HTMLParser):
    def __init__(self, file):
        super().__init__(convert_charrefs=True)
        self.file = file
        self.csp = []
        self.seen_resource = False

    def fail(self, message):
        ERRORS.append(f"{self.file.relative_to(ROOT)}:{self.getpos()[0]}: {message}")

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "meta" and a.get("http-equiv", "").lower() == "content-security-policy":
            if self.seen_resource:
                self.fail("CSP must precede scripts and resources")
            policy = {}
            for directive in a.get("content", "").split(";"):
                pieces = directive.split()
                if pieces:
                    if pieces[0] in policy:
                        self.fail("Duplicate CSP directive")
                    policy[pieces[0]] = pieces[1:]
            self.csp.append(policy)
        if tag in {"script", "style", "img", "iframe", "object", "embed"} or (tag == "link" and a.get("rel") in {"stylesheet", "preload", "modulepreload"}):
            self.seen_resource = True
        if tag == "script":
            if a.get("type", "").lower() == "application/ld+json" and "src" not in a:
                return
            src = a.get("src")
            if not src:
                self.fail("Inline executable script is not permitted")
            else:
                url = urlsplit(src)
                target = (self.file.parent / unquote(url.path)).resolve()
                if url.scheme or url.netloc or not url.path or url.path.startswith("/") or not target.is_relative_to(ROOT) or not target.is_file():
                    self.fail("Script must reference a local file")
        for name, value in attrs:
            if name.startswith("on"):
                self.fail("Inline event handlers are not permitted")
            if name in {"href", "src", "action", "formaction"} and value and value.strip().lower().startswith("javascript:"):
                self.fail("Executable URL is not permitted")

    def finish(self):
        if len(self.csp) != 1:
            self.fail("Expected exactly one CSP")
            return
        expected = dict(REQUIRED)
        expected["connect-src"] = ["https://www.ebi.ac.uk"] if self.file.relative_to(ROOT).as_posix() == "observatorio/index.html" else ["'none'"]
        for name, values in expected.items():
            if self.csp[0].get(name) != values:
                self.fail(f"Missing or unexpected value for {name}")
        if set(self.csp[0]) != set(expected):
            self.fail("Unexpected additional CSP directives")

files = sorted(p for p in ROOT.rglob("*.html") if ".git" not in p.parts)
for file in files:
    audit = Audit(file)
    audit.feed(file.read_text(encoding="utf-8"))
    audit.close()
    audit.finish()
if ERRORS:
    print("\n".join(ERRORS), file=sys.stderr)
    sys.exit(1)
print(f"Security checks passed: {len(files)} HTML pages")
