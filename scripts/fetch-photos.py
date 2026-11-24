#!/usr/bin/env python3
"""Downloads every photograph of the five series from Hava's old Adobe Portfolio
site (havamasaeva.myportfolio.com) into assets/photography/<series>/01.jpg, 02.jpg, ...

Run it ONCE from the root of the repo, in a terminal on your own machine:

    python3 scripts/fetch-photos.py

It only needs Python 3 (no installs). Picture sizes: the largest version up to
1920px wide, which is plenty for the website and keeps the repo light.
Safe to run again: files that already exist are skipped.
"""
import json, os, re, sys, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://havamasaeva.myportfolio.com/'
# our series id -> page on the old site
PAGES = {'people': 'antwerp', 'summer-digital': 'italy-on-digital', 'observations': 'observations',
         'summer-film': 'italy-on-film', 'outdoors': 'alps'}
# the old single-photograph covers, removed after a fully successful download
OLD_COVERS = ['people.jpg', 'summer-digital.jpg', 'observations.jpg', 'summer-film.jpg', 'outdoors.jpg']
PATTERN = re.compile(r'https://cdn\.myportfolio\.com/[0-9a-f-]+/([0-9a-f-]+)_rw_(\d+)\.jpe?g\?h=[0-9a-f]+', re.I)
HEADERS = {'User-Agent': 'Mozilla/5.0 (Macintosh) photo-migration-script'}


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=HEADERS), timeout=60) as response:
        return response.read()


def photos_on_page(slug):
    """Photo URLs in page order, one per photograph, best size up to 1920px wide."""
    html = get(SITE + slug).decode('utf-8', 'replace')
    found = {}  # photo id -> {width: url}, in order of first appearance
    for match in PATTERN.finditer(html):
        found.setdefault(match.group(1), {})[int(match.group(2))] = match.group(0)
    urls = []
    for sizes in found.values():
        usable = [w for w in sizes if w <= 1920]
        urls.append(sizes[max(usable) if usable else min(sizes)])
    return urls


def main():
    with open(os.path.join(ROOT, 'content', 'photography.json'), encoding='utf-8') as f:
        wanted = {s['id']: s['images'] for s in json.load(f)['photography']}

    # 1. look at every page first, and only download when everything matches
    plan = {}
    for series_id, slug in PAGES.items():
        urls = photos_on_page(slug)
        expected = wanted[series_id]
        print(f'{series_id}: {len(urls)} photographs found on the old site (content/photography.json lists {len(expected)})')
        if len(urls) != len(expected):
            sys.exit(f'Stopping: the old site has {len(urls)} photographs for "{series_id}" but content/photography.json lists {len(expected)}. '
                     'Nothing was downloaded. Tell Claude about this output.')
        plan[series_id] = list(zip(expected, urls))

    # 2. download
    for series_id, items in plan.items():
        for path, url in items:
            target = os.path.join(ROOT, path)
            if os.path.exists(target) and os.path.getsize(target) > 0:
                continue
            os.makedirs(os.path.dirname(target), exist_ok=True)
            data = get(url)
            if data[:2] != b'\xff\xd8':
                sys.exit(f'Stopping: {url} did not return a JPEG.')
            with open(target, 'wb') as out:
                out.write(data)
            print('  saved', path)

    # 3. tidy up the old single-photograph covers
    for name in OLD_COVERS:
        old = os.path.join(ROOT, 'assets', name)
        if os.path.exists(old):
            os.remove(old)
            print('  removed old', 'assets/' + name)
    print('Done. Now start the site locally and check each series.')


if __name__ == '__main__':
    main()
