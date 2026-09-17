import { readFile, writeFile, mkdir, readdir, cp, stat} from 'node:fs/promises'; 
import { toHtml} from '@mizchi/markdown'
import  matter from 'gray-matter';
type Post = {
    slug: string;
    title: string;
    description: string;
    date: string;
    tags: string[];
    visibility: string;
}

export async function build(contentsDir: URL, outputDir: URL) {
    const posts: Post[] = [];

    const entries = await readdir(contentsDir, { withFileTypes: true });

    for( const entry of entries) {
        if(!entry.isDirectory()) continue;

        const file = new URL(
            `${encodeURIComponent(entry.name)}/index.md`,
            contentsDir
        )
        const markdown = await readFile(file, 'utf-8');
        const { slug, title, description, date, tags, visibility } = matter(markdown).data;
        const html = toHtml(markdown);
        

        posts.push({
            slug,
            title,
            description,
            date,
            tags,
            visibility,
        })

        const directory = `${encodeURIComponent(entry.name)}/`;
        const articleOutputDir = new URL(directory, outputDir);
        await mkdir(articleOutputDir, { recursive: true });
        await writeFile(new URL('index.html', articleOutputDir), html);

        await cp(
            new URL(directory, contentsDir),
            new URL(directory, outputDir),
            { 
                recursive: true,
                filter: async (source) =>
                    (await stat(source)).isDirectory() || /\.(png|jpg|jpeg|gif|svg|webp)$/.test(source),
            }
        )
    }

    posts.sort((a, b) => 
        b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug),
    )

    await mkdir(outputDir, { recursive: true });
    await writeFile(
        new URL('posts.json', outputDir),
        JSON.stringify(posts, null, 2),
    )
}