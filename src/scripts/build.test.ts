import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
    mkdtemp, rm, readFile, readdir, cp, mkdir, writeFile,
} from 'node:fs/promises';
import { tmpdir} from 'node:os';
import { join } from 'node:path';
import {pathToFileURL} from 'node:url';
import { build, type Post } from './build.ts';
import { withBasePath } from '../lib/paths.ts';

test('記事のJSONと画像を出力', async () =>{
    const temp = await mkdtemp(join(tmpdir(), 'blog-build-'));
    const root = pathToFileURL(temp + '/');
    const contentsDir = new URL('contents/', root);
    const outputDir = new URL('generated/', root);
    const articleDir = new URL('sample/', contentsDir);

    try {
        await cp(
            new URL('./fixtures/sample_01/', import.meta.url),
            articleDir,
            { recursive: true },
        );
      
        await build(contentsDir, outputDir);

        const posts = JSON.parse(
            await readFile(new URL('posts.json', outputDir), 'utf-8'),
        );

        assert.equal(posts.length, 1);
        assert.equal(posts[0].slug, 'sample');
        assert.equal(posts[0].title, 'test article');
        assert.equal(posts[0].description, 'test description');
        assert.equal(posts[0].date, '2024-01-01');
        assert.deepEqual(posts[0].tags, ['test', 'sample']);
        assert.equal(posts[0].visibility, 'public');
        
        const image = await readFile(
            new URL('./fixtures/sample_01/images/photo.png', import.meta.url),
        )
        const copied = await readFile(
            new URL('sample/images/photo.png', outputDir),
        )
        assert.deepEqual(copied, image);
        assert.deepEqual(
            await readdir(new URL('sample/images/', outputDir)),
            ['photo.png'],);

        const html = await readFile(
            new URL('sample/index.html', outputDir),
        )
        assert.ok(html.toString().includes('<p>本文</p>'));
    } finally {
        await rm(temp, { recursive: true, force: true });
    }
})

test('math: true の記事に math フラグを出力', async () => {
    const temp = await mkdtemp(join(tmpdir(), 'blog-build-math-'));
    const root = pathToFileURL(temp + '/');
    const contentsDir = new URL('contents/', root);
    const outputDir = new URL('generated/', root);
    const articleDir = new URL('math-post/', contentsDir);

    try {
        await mkdir(articleDir, { recursive: true });
        await writeFile(
            new URL('index.md', articleDir),
            "---\ntitle: 'math'\ndate: '2025-01-01'\nmath: true\n---\n\n$x^2$\n",
        );

        await build(contentsDir, outputDir);

        const posts = JSON.parse(
            await readFile(new URL('posts.json', outputDir), 'utf-8'),
        );
        assert.equal(posts.length, 1);
        assert.equal(posts[0].math, true);
    } finally {
        await rm(temp, { recursive: true, force: true });
    }
})

test('段落内の単一改行を <br /> に変換しコードブロックとネストリストは維持', async () => {
    const temp = await mkdtemp(join(tmpdir(), 'blog-build-breaks-'));
    const root = pathToFileURL(temp + '/');
    const contentsDir = new URL('contents/', root);
    const outputDir = new URL('generated/', root);
    const articleDir = new URL('breaks-post/', contentsDir);

    try {
        await mkdir(articleDir, { recursive: true });
        await writeFile(
            new URL('index.md', articleDir),
            [
                '---',
                "title: 'breaks'",
                "date: '2026-01-01'",
                '---',
                '',
                '1行目',
                '2行目  ',
                '3行目',
                '',
                '```',
                'code1',
                'code2',
                '```',
                '',
                '- parent',
                '  - child',
                '',
            ].join('\n'),
        );

        await build(contentsDir, outputDir);

        const html = await readFile(
            new URL('breaks-post/index.html', outputDir),
            'utf-8',
        );
        assert.ok(html.includes('<p>1行目<br />\n2行目<br />\n3行目</p>'));
        assert.ok(!html.includes('<br /><br />'));
        assert.ok(html.includes('<pre><code>code1\ncode2\n</code></pre>'));
        assert.ok(html.includes('<li>parent\n<ul>\n<li>child</li>\n</ul>\n</li>'));
    } finally {
        await rm(temp, { recursive: true, force: true });
    }
})

test('2行以上の連続空行を <br /> で反映し先頭末尾とコードブロック内は維持', async () => {
    const temp = await mkdtemp(join(tmpdir(), 'blog-build-blank-lines-'));
    const root = pathToFileURL(temp + '/');
    const contentsDir = new URL('contents/', root);
    const outputDir = new URL('generated/', root);
    const articleDir = new URL('blanks-post/', contentsDir);

    try {
        await mkdir(articleDir, { recursive: true });
        await writeFile(
            new URL('index.md', articleDir),
            [
                '---',
                "title: 'blanks'",
                "date: '2026-01-01'",
                '---',
                '',
                '',
                'A',
                '',
                'B',
                '',
                '',
                'C',
                '',
                '',
                '',
                'D',
                '',
                '```',
                'line1',
                '',
                '',
                'line2',
                '```',
                '',
                '',
            ].join('\n'),
        );

        await build(contentsDir, outputDir);

        const html = await readFile(
            new URL('blanks-post/index.html', outputDir),
            'utf-8',
        );
        assert.equal(
            html,
            '<p>A</p>\n<p>B</p>\n<br />\n<p>C</p>\n<br />\n<br />\n<p>D</p>\n<pre><code>line1\n\n\nline2\n</code></pre>\n',
        );
    } finally {
        await rm(temp, { recursive: true, force: true });
    }
})

test('updated の指定有無を posts.json に反映', async () => {
    const temp = await mkdtemp(join(tmpdir(), 'blog-build-updated-'));
    const root = pathToFileURL(temp + '/');
    const contentsDir = new URL('contents/', root);
    const outputDir = new URL('generated/', root);

    try {
        await mkdir(new URL('with-string/', contentsDir), { recursive: true });
        await writeFile(
            new URL('with-string/index.md', contentsDir),
            "---\ntitle: 'string'\ndate: '2025-01-01'\nupdated: '2025-02-03'\n---\n\nbody\n",
        );

        await mkdir(new URL('with-date/', contentsDir), { recursive: true });
        await writeFile(
            new URL('with-date/index.md', contentsDir),
            "---\ntitle: 'date'\ndate: 2025-01-02\nupdated: 2025-03-04\n---\n\nbody\n",
        );

        await mkdir(new URL('without-updated/', contentsDir), { recursive: true });
        await writeFile(
            new URL('without-updated/index.md', contentsDir),
            "---\ntitle: 'none'\ndate: '2025-01-03'\n---\n\nbody\n",
        );

        await build(contentsDir, outputDir);

        const posts = JSON.parse(
            await readFile(new URL('posts.json', outputDir), 'utf-8'),
        ) as Post[];
        const bySlug = new Map(posts.map((post) => [post.slug, post]));

        assert.equal(bySlug.get('with-string')?.updated, '2025-02-03');
        assert.equal(bySlug.get('with-date')?.updated, '2025-03-04');
        const withoutUpdated = bySlug.get('without-updated');
        assert.ok(withoutUpdated);
        assert.equal('updated' in withoutUpdated, false);
    } finally {
        await rm(temp, { recursive: true, force: true });
    }
})

test('記事内の相対パス画像 src を BASE_PATH と slug 付きに書き換え、外部・絶対パスは維持', async () => {
    const temp = await mkdtemp(join(tmpdir(), 'blog-build-img-'));
    const root = pathToFileURL(temp + '/');
    const contentsDir = new URL('contents/', root);
    const outputDir = new URL('generated/', root);
    const articleDir = new URL('img-post/', contentsDir);

    try {
        await mkdir(articleDir, { recursive: true });
        await writeFile(
            new URL('index.md', articleDir),
            [
                '---',
                "title: 'images'",
                "date: '2026-01-01'",
                '---',
                '',
                '![](img/a.png)',
                '![](./img/b.jpg)',
                '![](https://example.com/c.png)',
                '![](/absolute/d.png)',
                '<img alt="raw" src="img/e.webp" />',
                '<img src="data:image/png;base64,AAAA" alt="" />',
                '',
            ].join('\n'),
        );

        await build(contentsDir, outputDir);

        const html = await readFile(
            new URL('img-post/index.html', outputDir),
            'utf-8',
        );
        assert.ok(html.includes(`src="${withBasePath('/img-post/img/a.png')}"`));
        assert.ok(html.includes(`src="${withBasePath('/img-post/img/b.jpg')}"`));
        assert.ok(html.includes('src="https://example.com/c.png"'));
        assert.ok(html.includes('src="/absolute/d.png"'));
        assert.ok(html.includes(`src="${withBasePath('/img-post/img/e.webp')}"`));
        assert.ok(html.includes('src="data:image/png;base64,AAAA"'));
    } finally {
        await rm(temp, { recursive: true, force: true });
    }
})
