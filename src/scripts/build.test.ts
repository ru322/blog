import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
    mkdtemp, rm, readFile, readdir, cp,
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
