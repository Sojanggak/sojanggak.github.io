#!/usr/bin/env python3
"""3D 소장각 빌드: src/ 조각들을 이어 붙여 저장소 맨 위의 index.html 한 파일을 만든다.

  python3 src/build.py              → index.html
  python3 src/build.py --test t269  → t269/index.html (테스트 폴더: <base href="/">, ?ax / ?ex=khmer 훅)
  python3 src/build.py --check      → 문법 검사만 (node --check)

결과물은 그냥 이어 붙인 것이라 실행 순서·동작은 한 파일일 때와 같다.
"""
import os, re, sys, subprocess, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')


def rd(p):
    with open(os.path.join(SRC, p), encoding='utf-8') as f:
        return f.read()


def build_js():
    order = [l.strip() for l in rd('js/ORDER').splitlines() if l.strip()]
    js = ''.join(rd('js/' + n) for n in order)
    # /*@inc data/파일*/ → 파일 내용 그대로
    return re.sub(r'/\*@inc ([\w./-]+)\*/', lambda m: rd(m.group(1)), js)


def build():
    page = rd('page.html')
    assert page.count('/*@css*/') == 1 and page.count('/*@js*/') == 1
    return page.replace('/*@css*/', rd('style.css'), 1).replace('/*@js*/', build_js(), 1)


def check(js):
    with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8') as f:
        f.write(js)
    r = subprocess.run(['node', '--check', f.name], capture_output=True, text=True)
    os.unlink(f.name)
    if r.returncode:
        sys.exit('문법 오류:\n' + r.stderr[-2000:])


def main():
    a = sys.argv[1:]
    out = build()
    check(build_js())
    if '--check' in a:
        print('문법 OK')
        return
    if '--test' in a:
        name = a[a.index('--test') + 1]
        out = out.replace('<head>', '<head><base href="/">', 1)
        hook = 'exhParse(o.exh);EXH.door=false;EXH.door2=false;'
        assert out.count(hook) == 1
        out = out.replace(hook, hook + "if(/[?&]ax/.test(location.search)){EXH.cur=exbAxis();EXH.o=true;}"
                          "if(/[?&]ex=khmer/.test(location.search)){EXH.cur=exbKhmer();EXH.o=true;}", 1)
        os.makedirs(os.path.join(ROOT, name), exist_ok=True)
        path = os.path.join(ROOT, name, 'index.html')
    else:
        path = os.path.join(ROOT, 'index.html')
    with open(path, 'w', encoding='utf-8') as f:
        f.write(out)
    print(os.path.relpath(path, ROOT), f'{len(out.encode()) // 1024} KB')


if __name__ == '__main__':
    main()
