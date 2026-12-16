#!/usr/bin/env python3
"""Spacing check (owner's rule, 2026-12-16): every padding, margin and gap in the demo is a spacing token on the 4 px grid.

Run:  python3 tools/check-spacing.py          (exit 1 and a list when something is off)

What passes, in a padding / margin / gap (CSS, and inline styles in the JS):
  - a semantic spacing token: var(--spacing-gap-*), --spacing-padding-*, --spacing-section-*, --spacing-page-*
    (each must resolve to a multiple of 4 px; the 2 px tokens Gap/2xs and Padding/2xs are the one exception)
  - 0 and auto (no spacing)
  - a stroke width or radius token (var(--stroke-width-*), var(--radius-*)), e.g. to keep a border inside the padding
  - calc() / max() / min() made only of the above, the phone's layout measures (LAYOUT below), env(safe-area-inset-*),
    %, cqh / cqw / vh / vw / dvh, and the factors -1, 2, ±0.5 or / 2
What fails: any number with a unit (px, rem, em), a primitive like var(--spacing-12), any other variable.
A value no token fits: use the nearest token, or ask the owner — never type the number.
"""
import os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CSS = ['shared/ps-ui/ps-ui.css', 'shared/ps-ui/tune.css', 'prototypes/app/app.css']
JS_DIRS = ['shared/ps-ui', 'prototypes/app']

# The phone's layout measures: set by phone-fit.js / the page from the real screen (status bar, home indicator, keyboard,
# header height), so they are geometry, not spacing. Adding one here is a decision: say why in its comment.
LAYOUT = {
    '--sb': 'home indicator / bottom safe area (phone-fit.js)',
    '--e': 'top safe area on a real phone (phone-fit.js)',
    '--ph': 'phone height (phone-fit.js)',
    '--ftop': 'where a sheet starts (set by the sheet)',
    '--ps-status-h': 'status bar height',
    '--ps-col-top': 'where a column page\'s content starts (header + status bar)',
    '--ps-col-bottom': 'room a column page keeps for its bottom bar',
    '--ps-body-top': 'where a page body starts under its header',
    '--ps-bot-room': 'room for a bottom bar, measured',
    '--ps-lnav-h': 'landing nav height',
    '--ps-kb-room': 'room for the keyboard under a page sheet',
    '--ps-above': 'what sits above an empty state in its column, measured (coupon.js)',
}
PROP = re.compile(r'(?<![\w-])((?:padding|margin)(?:-(?:top|right|bottom|left|inline|block)(?:-(?:start|end))?)?|gap|row-gap|column-gap)\s*:\s*([^;}]+)')
JSKEY = re.compile(r'(?<![\w$])(padding|margin|gap|rowGap|columnGap|(?:padding|margin)(?:Top|Right|Bottom|Left|Inline|Block))\s*:\s*(\'[^\']*\'|"[^"]*"|-?[\d.]+)')
SPACE_TOKEN = re.compile(r'--spacing-(?:gap|padding|section|page-x|page-top|page-bottom)-[a-z0-9]+(?:-plus)?$')  # -plus: an in-between step (Padding/2xl-plus 28, Section/xl-plus 36; owner 2026-12-16)


def token_values():
    """Every semantic spacing token must be a multiple of 4 px (2xs = 2 px is the one exception)."""
    src = open(os.path.join(ROOT, 'tokens/tokens.css')).read()
    prim = {m.group(1): float(m.group(2)) for m in re.finditer(r'--spacing-(\d+):\s*([\d.]+)(?:px)?;', src)}
    bad = []
    for m in re.finditer(r'(--spacing-(?:gap|padding|section|page-[a-z]+)-[a-z0-9]+(?:-plus)?):\s*var\(--spacing-(\d+)\)', src):
        v = prim.get(m.group(2))
        if v is None or (v % 4 and not m.group(1).endswith('-2xs')):
            bad.append('tokens/tokens.css: %s = %spx is not on the 4 px grid' % (m.group(1), v))
    return bad


def check(value):
    """Return the problems in one padding / margin / gap value ([] when it passes)."""
    v = value.replace('!important', '').strip()
    probs = []
    inner = re.compile(r'([a-z-]*)\(([^()]*)\)')
    while True:
        m = inner.search(v)
        if not m:
            break
        fn, args = m.group(1), m.group(2).strip()
        out = '\u00a7X'
        if fn == 'var':
            name, _, fb = args.partition(',')
            name, fb = name.strip(), fb.strip()
            if SPACE_TOKEN.match(name):
                out = '\u00a7T'
            elif re.match(r'--(stroke-width|radius)-[a-z0-9-]+$', name):
                out = '\u00a7S'
            elif name in LAYOUT:
                out = '\u00a7L'
                if fb and not re.fullmatch(r'(\u00a7[TSL]|0(px)?)', fb):
                    probs.append('fallback "%s" of %s' % (fb, name))
            else:
                probs.append('var(%s) is not a spacing token' % name)
        elif fn == 'env':
            if not args.startswith('safe-area-inset-'):
                probs.append('env(%s)' % args)
            out = '\u00a7L'
        elif fn in ('calc', 'max', 'min', ''):
            for part in re.split(r'[\s,+*/]+|(?<=\S)-(?=\s)', args):
                part = part.strip()
                if not part or part in ('-', '+'):
                    continue
                if re.fullmatch(r'\u00a7[TSLC]|0|-1|2|-?0\.5|-?[\d.]+(%|cqh|cqw|vh|vw|dvh|svh)', part):
                    continue
                probs.append('"%s" inside %s()' % (part, fn or 'calc'))
            out = '\u00a7C'
        else:
            probs.append('%s()' % fn)
        v = v[:m.start()] + out + v[m.end():]
    for part in v.split():
        if part in ('\u00a7T', '\u00a7S', '\u00a7C', '\u00a7L', '0', 'auto', 'inherit', 'unset', 'initial') or part == '\u00a7X':
            continue
        probs.append('"%s"' % part)
    return probs


def strip_comments(src, js=False):
    keep_nl = lambda m: re.sub(r'[^\n]', ' ', m.group(0))
    src = re.sub(r'/\*.*?\*/', keep_nl, src, flags=re.S)
    if js:
        src = re.sub(r'(?m)(^|[^:\'"\\])//[^\n]*', lambda m: m.group(1) + ' ' * (len(m.group(0)) - len(m.group(1))), src)
    return src


def main():
    out = token_values()
    for rel in CSS:
        path = os.path.join(ROOT, rel)
        if not os.path.exists(path):
            continue
        src = strip_comments(open(path).read())
        for m in PROP.finditer(src):
            p = check(m.group(2))
            if p:
                out.append('%s:%d  %s: %s  — %s' % (rel, src.count('\n', 0, m.start()) + 1, m.group(1), m.group(2).strip(), '; '.join(p)))
    for d in JS_DIRS:
        for f in sorted(os.listdir(os.path.join(ROOT, d))):
            if not f.endswith('.js'):
                continue
            rel = d + '/' + f
            src = strip_comments(open(os.path.join(ROOT, rel)).read(), js=True)
            # inline style objects: style: { … }  and  el.style.cssText = '…'
            for blk in re.finditer(r'style\s*:\s*\{([^{}]*)\}', src):
                for m in JSKEY.finditer(blk.group(1)):
                    raw = m.group(2).strip('\'"')
                    p = check(raw) if not re.fullmatch(r'-?[\d.]+', raw) or float(raw) else []
                    if re.fullmatch(r'-?[\d.]+', raw) and float(raw):
                        p = ['a number (%s)' % raw]
                    if p:
                        out.append('%s:%d  %s: %s  — %s' % (rel, src.count('\n', 0, blk.start() + m.start()) + 1, m.group(1), m.group(2), '; '.join(p)))
            for blk in re.finditer(r'cssText\s*[+]?=\s*(\'[^\']*\'|"[^"]*")', src):
                for m in PROP.finditer(blk.group(1)):
                    p = check(m.group(2).strip('\'"'))
                    if p:
                        out.append('%s:%d  %s: %s  — %s' % (rel, src.count('\n', 0, blk.start()) + 1, m.group(1), m.group(2), '; '.join(p)))
    if out:
        print('Spacing check: %d value(s) are not spacing tokens on the 4 px grid (rule: docs/agents/components.md → "Spacing"):' % len(out))
        print('\n'.join(out))
        sys.exit(1)
    print('Spacing check: every padding, margin and gap is a 4 px spacing token.')


if __name__ == '__main__':
    main()
