import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
    mkdtemp, rm, readFile, readdir, cp, mkdir, writeFile,
} from 'node:fs/promises';
import { tmpdir} from 'node:os';
import { join } from 'node:path';
import {pathToFileURL} from 'node:url';
import { build } from './build.ts';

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
