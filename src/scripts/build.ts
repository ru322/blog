import { readFile, writeFile, mkdir, readdir, cp, stat } from 'node:fs/promises';
import { toHtml } from '@mizchi/markdown';
import matter from 'gray-matter';
import { withBasePath } from '../lib/paths.ts';

export type Visibility = 'public' | 'chirashinoura' | 'private';

export type Post = {
    slug: string;
    title: string;
    description: string;
    date: string;
    updated?: string;
    tags: string[];
    visibility: Visibility;
    math?: boolean;
};

type Frontmatter = {
    slug?: string;
    title?: string;
    description?: string;
    date?: string | Date;
    updated?: string | Date;
    tags?: string[];
    visibility?: Visibility;
    math?: boolean;
};

function formatDate(value?: string | Date): string {
    if (value instanceof Date) {
        return value.toISOString().slice(0, 10);
    }
    return value ?? '';
}

function preserveExtraBlankLines(markdown: string): string {
    const lines = markdown.replace(/\r\n/g, '\n').split('\n');
    const result: string[] = [];
    let fence: { char: string; length: number } | null = null;
    let inMathBlock = false;
    let blankCount = 0;

    for (const line of lines) {
        if (fence) {
            result.push(line);
            const closePattern = new RegExp(`^\\s*${fence.char}{${fence.length},}\\s*$`);
            if (closePattern.test(line)) {
                fence = null;
            }
            continue;
        }

        if (inMathBlock) {
            result.push(line);
            if (/^\s*\$\$\s*$/.test(line)) {
                inMathBlock = false;
            }
            continue;
        }

        if (line.trim() === '') {
            if (result.length > 0) {
                blankCount++;
            }
            continue;
        }

        if (blankCount > 0) {
            result.push('');
            for (let i = 1; i < blankCount; i++) {
                result.push('<br />');
            }
            if (blankCount > 1) {
                result.push('');
            }
            blankCount = 0;
        }

        const fenceMatch = line.match(/^\s*(`{3,}|~{3,})(.*)$/);
        if (fenceMatch && !(fenceMatch[1][0] === '`' && fenceMatch[2].includes('`'))) {
            fence = { char: fenceMatch[1][0], length: fenceMatch[1].length };
        } else if (/^\s*\$\$\s*$/.test(line)) {
            inMathBlock = true;
        }

        result.push(line);
    }

    return result.join('\n');
}

const NON_RELATIVE_SRC = /^(?:[a-zA-Z][a-zA-Z\d+\-.]*:|\/|#)/;

function rewriteImageSources(html: string, slug: string): string {
    const base = `https://example.invalid/${encodeURIComponent(slug)}/`;
    return html.replace(
        /<img\b([^>]*?\s)src=(["'])([^"']+)\2/gi,
        (match, before: string, quote: string, src: string) => {
            if (NON_RELATIVE_SRC.test(src.trim())) {
                return match;
            }
            const resolved = new URL(src, base);
            const rewritten = withBasePath(`${resolved.pathname}${resolved.search}${resolved.hash}`);
            return `<img${before}src=${quote}${rewritten}${quote}`;
        },
    );
}

function renderMarkdown(markdown: string, slug: string): string {
    const html = toHtml(preserveExtraBlankLines(markdown)).replace(
        /<pre\b[^>]*>[\s\S]*?<\/pre>|<p>([\s\S]*?)<\/p>/g,
        (match, paragraph?: string) => {
            if (paragraph === undefined) {
                return match;
            }
            return `<p>${paragraph.replace(/(?<!<br\s*\/?>)\n/g, '<br />\n')}</p>`;
        },
    );
    return rewriteImageSources(html, slug);
}

export async function build(contentsDir: URL, outputDir: URL) {
    const posts: Post[] = [];
    const entries = await readdir(contentsDir, { withFileTypes: true });

    for (const entry of entries) {
        if (!entry.isDirectory()) continue;

        const sourceDir = new URL(`${encodeURIComponent(entry.name)}/`, contentsDir);
        const markdown = await readFile(new URL('index.md', sourceDir), 'utf-8');
        const { data, content } = matter(markdown);
        const frontmatter = data as Frontmatter;
        const slug = frontmatter.slug ?? entry.name;
        const visibility = frontmatter.visibility ?? 'public';

        if (visibility === 'private') continue;

        const updated = formatDate(frontmatter.updated);

        posts.push({
            slug,
            title: frontmatter.title ?? slug,
            description: frontmatter.description ?? '',
            date: formatDate(frontmatter.date),
            ...(updated ? { updated } : {}),
            tags: frontmatter.tags ?? [],
            visibility,
            ...(frontmatter.math ? { math: true } : {}),
        });

        const articleDir = new URL(`${encodeURIComponent(slug)}/`, outputDir);
        await mkdir(articleDir, { recursive: true });
        await writeFile(new URL('index.html', articleDir), renderMarkdown(content, slug));

        await cp(sourceDir, articleDir, {
            recursive: true,
            filter: async (source) =>
                (await stat(source)).isDirectory() || /\.(png|jpe?g|gif|svg|webp)$/i.test(source),
        });
    }

    posts.sort((a, b) =>
        b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug),
    );

    await mkdir(outputDir, { recursive: true });
    await writeFile(
        new URL('posts.json', outputDir),
        JSON.stringify(posts, null, 2),
    );
}
