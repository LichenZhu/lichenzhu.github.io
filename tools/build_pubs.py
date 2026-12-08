#!/usr/bin/env python3
"""Render the publication markup on both pages from one pool.

Every paper used to be written twice — once as a card in index.html and once
as an entry in publications.html — with the title, authors, venue, summary,
figure, links and BibTeX duplicated between them. That is the same duplication
that has already produced bugs on this site, and it gets worse with every
paper. `data/publications.json` is the single copy now; this writes it into
both pages, between markers, leaving everything outside them alone.

    python3 tools/build_pubs.py            # rewrite the generated regions
    python3 tools/build_pubs.py --check    # report drift, change nothing

It is not a build step for the *site*: what ships is still plain static HTML,
and a visitor never needs this to have run. It is
a build step for the *author*, and tools/check.py fails if the pages and the
pool disagree, so a forgotten run is a caught error rather than a silent one.

The pool holds data, not markup — every tag below is produced here, so the
JSON stays something you can read and edit without counting angle brackets.
The two exceptions are `bibtex`, which is a verbatim code block and has to be,
and `figure.cls`, which is an escape hatch for the one figure that is a
university mark rather than a teaser.

    id            anchor on publications.html, e.g. #absent-answer
    group         peer | preprint | thesis — which band it files under
    badges        [{text, kind}]; kind omitted = accepted venue (accent),
                  "muted" = preprint or arXiv, "award" = Oral, Spotlight…
    title         plain text
    url           optional; the title becomes a link when present
    authors       [{name, me, equal}]; `me` gets .author-me, `equal` gets an
                  asterisk, and the "* equal contribution" note appears by
                  itself as soon as any author carries one
    venue         {name, detail} — rendered as <em>name</em>, detail
    summary       one or two sentences for the list; optional, for a
                  manuscript with nothing public to summarise yet
    figure        {src, alt, w, h, cls}; src is the 480px list copy and
                  <name>-lg.webp beside it the full export (w x h), opened on
                  click; tools/thumbs.py makes the first from the second
    links         [{label, href}]
    bibtex        verbatim from arxiv.org/bibtex/<id>, or absent
    selected      whether it also appears on the homepage; the homepage order
                  is `selected_order`, and there each paper is the same row as
                  on publications.html, without the summary
    demo          true if assets/js/demos.js has a demo under this paper's id;
                  publications.html then gets a "Try it" pill after BibTeX
                  (never the homepage). The pill is a <details>, built on first
                  open, so the page costs nothing until someone asks.
"""
import json
import pathlib
import sys
import textwrap

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / 'data' / 'publications.json'

GROUPS = [('peer', 'Peer-Reviewed'), ('preprint', 'Preprints'), ('thesis', 'Theses')]
BADGE_CLASS = {None: 'badge', 'muted': 'badge badge--muted', 'award': 'badge badge--award'}
EQUAL_NOTE = '<sup>*</sup> denotes equal contribution'
BEGIN = '<!-- GENERATED: %s — from data/publications.json via tools/build_pubs.py -->'
END = '<!-- /GENERATED: %s -->'

# Column at which each reflowed paragraph wraps. They differ because the two
# layouts sit at different indents and the file reads better at ~100 columns.
COLS = {'title': 92, 'authors': 96, 'venue': 96, 'summary': 88, 'alt': 110}


# ── pieces ───────────────────────────────────────────────────────────────────

def fill(text, col, indent=''):
    """Reflow one paragraph.

    break_on_hyphens is off because a line break inside a hyphenated word is
    folded back to a space by the browser: "inference-reuse" wrapped at the
    hyphen renders as "inference- reuse". break_long_words is off for the same
    reason applied to URLs.
    """
    return textwrap.fill(text, width=col, initial_indent=indent,
                         subsequent_indent=indent,
                         break_on_hyphens=False, break_long_words=False)


def para(lines, indent, tag, text, col):
    """<tag>…</tag> with the text reflowed under it."""
    lines.append(f'{indent}<{tag}>')
    lines.append(fill(text, col, indent + '  '))
    lines.append(f'{indent}</{tag.split()[0]}>')


def title_html(p, link=True):
    return f'<a href="{p["url"]}">{p["title"]}</a>' if link and p.get('url') else p['title']


def authors_html(p):
    out = []
    for a in p['authors']:
        name = f'<span class="author-me">{a["name"]}</span>' if a.get('me') else a['name']
        out.append(('<sup>*</sup>' if a.get('equal') else '') + name)
    return ', '.join(out)


def shares_first(p):
    return any(a.get('equal') for a in p['authors'])


def venue_html(p):
    v = p['venue']
    return f'<em>{v["name"]}</em>' + (f', {v["detail"]}' if v.get('detail') else '')


def badges_html(p, indent):
    inner = ''.join(f'<span class="{BADGE_CLASS[b.get("kind")]}">{b["text"]}</span>'
                    for b in p['badges'])
    return f'{indent}<p class="badges">{inner}</p>'


THUMB_W = 480   # tools/thumbs.py writes the list copies at this width
# The list draws a figure 184 to 216px wide on a desktop and close to the full
# width of a phone, so a desktop at 2x takes the 480px copy and a phone the
# full export.
SIZES = '(max-width: 720px) 92vw, 216px'


def figure_html(p, indent):
    """The list figure. A paper figure is a link to its full export, which
    main.js opens in a viewer; a university mark standing in for a figure is
    a plain image, because there is nothing more to see by enlarging it."""
    f = p['figure']
    alt = fill(f['alt'], COLS['alt'])
    big = f['src'].replace('.webp', '-lg.webp')
    if f.get('cls') or not (ROOT / big).exists():
        cls = f'class="{f["cls"]}" ' if f.get('cls') else ''
        return (f'{indent}<img {cls}src="{f["src"]}"\n'
                f'{indent}     alt="{alt}"\n'
                f'{indent}     loading="lazy" width="{f["w"]}" height="{f["h"]}">')
    i = indent
    return (f'{i}<a class="figure-link" href="{big}">\n'
            f'{i}  <img src="{f["src"]}"\n'
            f'{i}       srcset="{f["src"]} {THUMB_W}w, {big} {f["w"]}w"\n'
            f'{i}       sizes="{SIZES}"\n'
            f'{i}       alt="{alt}"\n'
            f'{i}       loading="lazy" width="{f["w"]}" height="{f["h"]}">\n'
            f'{i}</a>')


def links_html(p, indent, cls, demo=False):
    demo = demo and p.get('demo')
    if not p.get('links') and not p.get('bibtex') and not demo:
        return None
    out = [f'{indent}<div class="{cls}">']
    out += [f'{indent}  <a href="{l["href"]}">{l["label"]}</a>' for l in p.get('links', [])]
    if p.get('bibtex'):
        out += [f'{indent}  <details class="bibtex">',
                f'{indent}    <summary>BibTeX</summary>',
                f'{indent}    <pre>{p["bibtex"]}</pre>',
                f'{indent}  </details>']
    if demo:
        out += [f'{indent}  <details class="demo" data-demo="{p["id"]}">',
                f'{indent}    <summary>Try it</summary>',
                f'{indent}    <div class="demo-body"></div>',
                f'{indent}  </details>']
    out.append(f'{indent}</div>')
    return '\n'.join(out)


# ── the two layouts ──────────────────────────────────────────────────────────

def entry_html(p, indent, summary=True, anchor=True, demo=True):
    """One <li><article class="entry"> row: figure left, text right.

    publications.html and the homepage both use it, so a paper looks the same
    on both; the homepage passes summary=False to stay short, anchor=False
    because the ids belong to publications.html, and demo=False because the
    demos live on publications.html only.
    """
    i = indent
    # no figure: the designed single-column layout, not a body squeezed into
    # the 216px column the figure would have used
    cls = 'entry' if p.get('figure') else 'entry entry--notease'
    ident = f' id="{p["id"]}"' if anchor else ''
    out = ['', f'{i}<li>', f'{i}  <article class="{cls}"{ident}>']
    if p.get('figure'):
        out += [f'{i}    <figure class="entry-figure">',
                figure_html(p, i + '      '),
                f'{i}    </figure>']
    b = i + '      '
    out.append(f'{i}    <div class="entry-body">')
    out.append(badges_html(p, b))
    para(out, b, 'h3 class="entry-title"', title_html(p), COLS['title'])
    para(out, b, 'p class="entry-authors"', authors_html(p), COLS['authors'])
    para(out, b, 'p class="entry-venue"', venue_html(p), COLS['venue'])
    if summary and p.get('summary'):
        para(out, b, 'p class="entry-summary"', p['summary'], COLS['summary'])
    links = links_html(p, b, 'entry-links', demo)
    if links:
        out.append(links)
    out += [f'{i}    </div>', f'{i}  </article>', f'{i}</li>']
    return out


def render_entries(papers):
    out = []
    if any(shares_first(p) for p in papers):
        out += [f'  <p class="equal-note">{EQUAL_NOTE}</p>', '']
    for key, heading in GROUPS:
        group = [p for p in papers if p['group'] == key]
        if not group:
            continue
        out += [f'  <section class="group" aria-labelledby="g-{key}">',
                f'    <h2 class="group-title" id="g-{key}">{heading}</h2>',
                '    <ul class="entry-list">']
        for p in group:
            out += entry_html(p, '      ')
        out += ['', '    </ul>', '  </section>', '']
    return '\n'.join(out).rstrip('\n')


def render_selected(papers, selected_order):
    by_id = {p['id']: p for p in papers}
    chosen = [by_id[pid] for pid in selected_order]
    out = ['  <ul class="entry-list entry-list--compact">']
    for p in chosen:
        out += entry_html(p, '    ', summary=False, anchor=False, demo=False)
    out += ['', '  </ul>']
    if any(shares_first(p) for p in chosen):
        # the page-level legend lives on publications.html, so the homepage
        # carries its own, under the list as a footnote
        out.append(f'  <p class="equal-note equal-note--foot">{EQUAL_NOTE}</p>')
    return '\n'.join(out)


# ── splice ───────────────────────────────────────────────────────────────────

def splice(path, name, body, check):
    text = path.read_text()
    begin, end = BEGIN % name, END % name
    if begin not in text:
        print(f'  {path.name}: no "{name}" markers — add them first')
        return 1
    i, j = text.index(begin) + len(begin), text.index(end)
    if text[i:j].strip('\n') == body.strip('\n'):
        print(f'  {path.name:20} {name:22} up to date')
        return 0
    if check:
        print(f'  {path.name:20} {name:22} STALE — run tools/build_pubs.py')
        return 1
    path.write_text(text[:i] + '\n' + body.strip('\n') + '\n' + text[j:])
    print(f'  {path.name:20} {name:22} rewritten')
    return 0


def main():
    check = '--check' in sys.argv
    data = json.loads(DATA.read_text())
    drift = splice(ROOT / 'publications.html', 'publication-entries',
                   render_entries(data['papers']), check)
    drift += splice(ROOT / 'index.html', 'selected-publications',
                    render_selected(data['papers'], data['selected_order']), check)
    if drift and check:
        sys.exit(1)


if __name__ == '__main__':
    main()
