"""Check repository links and require changelog entries for game changes."""

import argparse
from collections import Counter
from html import unescape
from html.parser import HTMLParser
import os
from pathlib import Path
import re
from subprocess import check_output
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parent.parent
CHANGELOG = Path('CHANGELOG.md')
INLINE_LINK = re.compile(r'\[[^\[\]\n]*\]\(\s*(?:<([^>\n]+)>|([^\s)]+))(?:[ \t]+["\'][^\n]*?["\'])?[ \t]*\)')
HEADING = re.compile(r'^ {0,3}#{1,6}\s+(.+?)\s*#*$', re.MULTILINE)
EXCEPTION = re.compile(r'^Changelog exception: internal-only - [ \t]*\S')


def git(*args):
    return check_output(['git', *args], cwd=ROOT, text=True).rstrip('\n')


def markdown_source(source):
    source = re.sub(r'<!--.*?-->', '', source, flags=re.DOTALL)
    return re.sub(r'^ {0,3}(`{3,}|~{3,}).*\n[\s\S]*?^ {0,3}\1[ \t]*$', '', source, flags=re.MULTILINE)


class HtmlIds(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()

    def handle_starttag(self, tag, attrs):
        self.ids.update(value for name, value in attrs if name == 'id' or (tag == 'a' and name == 'name'))


def anchors(path):
    source = path.read_text(encoding='utf-8')
    if path.suffix == '.html':
        parser = HtmlIds()
        parser.feed(source)
        return parser.ids

    ids = set()
    seen = Counter()
    for heading in HEADING.findall(markdown_source(source)):
        heading = re.sub(INLINE_LINK, lambda link: link[0].split('](', 1)[0][1:], heading)
        slug = re.sub(r'[^\w -]', '', unescape(heading).lower()).replace(' ', '-')
        suffix = seen[slug]
        identifier = f'{slug}-{suffix}' if suffix else slug
        while identifier in ids:
            suffix += 1
            identifier = f'{slug}-{suffix}'
        seen[slug] = suffix + 1
        ids.add(identifier)
    return ids


def check_links():
    paths = git('ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', '*.md').split('\0')
    for path in sorted(set(paths) - {''}):
        document = ROOT / path
        if not document.is_file():
            continue
        source = markdown_source(document.read_text(encoding='utf-8'))
        for match in INLINE_LINK.finditer(source):
            destination = match[1] or match[2]
            url = urlsplit(destination)
            if url.scheme or url.netloc:
                continue

            if url.path.startswith('/'):
                target = ROOT / unquote(url.path).lstrip('/')
            elif url.path:
                target = document.parent / unquote(url.path)
            else:
                target = document
            target = target.resolve()

            if not target.is_relative_to(ROOT) or not target.exists():
                yield f'{path}: missing repository link target {destination}'
            elif url.fragment and target.suffix in ('.md', '.html') and unquote(url.fragment) not in anchors(target):
                yield f'{path}: missing anchor in {destination}'


def unreleased_entries(source):
    section = re.split(r'^## Unreleased[ \t]*$', markdown_source(source), maxsplit=1, flags=re.MULTILINE)
    if len(section) == 1:
        return set()
    body = re.split(r'^#{1,2} ', section[1], maxsplit=1, flags=re.MULTILINE)[0]
    return {line.strip() for line in re.findall(r'^[-*+][ \t]+(\S[^\n]*)', body, re.MULTILINE)}


def check_changelog(base):
    merge_base = git('merge-base', base, 'HEAD')
    changed = git('diff', '--name-only', '-z', '--no-renames', merge_base, '--').split('\0')
    changed += git('ls-files', '-z', '--others', '--exclude-standard').split('\0')
    game_paths = [
        name for name in sorted(set(changed))
        if name.startswith('assets/') or ('/' not in name and Path(name).suffix in ('.html', '.css', '.js', '.mjs'))
    ]
    if not game_paths:
        return True
    if any(EXCEPTION.match(line) for line in markdown_source(os.environ.get('PR_BODY', '')).splitlines()):
        print('Using the internal-only changelog exception from the PR body.')
        return True

    previous = git('show', f'{merge_base}:{CHANGELOG}') if git('ls-tree', merge_base, str(CHANGELOG)) else ''
    current = (ROOT / CHANGELOG).read_text(encoding='utf-8') if (ROOT / CHANGELOG).is_file() else ''
    if unreleased_entries(current) - unreleased_entries(previous):
        return True

    print('Add a new bullet under ## Unreleased in CHANGELOG.md for changes to:')
    for name in game_paths:
        print(f'  {name}')
    print('For an internal-only change, see the exception in docs/engineering-spec.md.')
    return False


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('base', help='PR base ref or commit, such as origin/main')
    args = parser.parse_args()

    link_errors = list(check_links())
    for error in link_errors:
        print(error)
    changelog_ok = check_changelog(args.base)
    if link_errors or not changelog_ok:
        return 1

    print('Documentation links and changelog check passed.')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
