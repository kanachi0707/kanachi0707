"""Update only the latest-note block; keep the three selected articles intact."""
import argparse
from email.utils import parsedate_to_datetime
from html import escape
from pathlib import Path
import re
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]


def update(feed):
    items = ET.fromstring(feed).findall('./channel/item')
    if not items:
        raise ValueError('RSS contains no articles')
    item = max(items, key=lambda node: parsedate_to_datetime(node.findtext('pubDate')))
    title = item.findtext('title', '').strip()
    link = item.findtext('link', '').strip()
    image = item.findtext('{http://search.yahoo.com/mrss/}thumbnail', '').strip()
    if not title or not link.startswith('https://note.com/kanach/n/'):
        raise ValueError('Invalid article title or URL')
    if image and not image.startswith('https://assets.st-note.com/'):
        raise ValueError('Unexpected image URL')
    date = parsedate_to_datetime(item.findtext('pubDate')).strftime('%Y.%m.%d')
    visual = (f'<div class="essay-visual"><img class="essay-ogp" src="{escape(image, quote=True)}" alt="" loading="lazy"></div>' if image else '')
    block = f'''<!-- latest-note:start -->
        <article class="essay-card essay-card--media latest-note">
          {visual}
          <div class="essay-content">
            <p class="meta-line">Latest Note · {date}</p>
            <h3>{escape(title)}</h3>
            <a class="text-link" href="{escape(link, quote=True)}" target="_blank" rel="noreferrer">記事を読む</a>
          </div>
        </article>
        <!-- latest-note:end -->'''
    path = ROOT / 'index.html'
    source = path.read_text(encoding='utf-8')
    result, count = re.subn(r'<!-- latest-note:start -->.*?<!-- latest-note:end -->', lambda _: block, source, flags=re.S)
    if count != 1:
        raise ValueError('Expected exactly one latest-note block')
    if result != source:
        path.write_text(result, encoding='utf-8', newline='\n')
    print(f'Latest note: {title} ({date})')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--feed', type=Path, help='Use a saved RSS file for verification')
    args = parser.parse_args()
    if args.feed:
        data = args.feed.read_bytes()
    else:
        request = Request('https://note.com/kanach/rss', headers={'User-Agent': 'kanachi.art RSS updater'})
        with urlopen(request, timeout=30) as response:
            data = response.read()
    update(data)
