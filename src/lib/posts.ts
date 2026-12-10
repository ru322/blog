import type { Context } from 'hono';
import type { Post } from '../scripts/build.ts';

export type { Post } from '../scripts/build.ts';

export type Bindings = {
    ASSETS: {
        fetch(input: Request | string | URL, init?: RequestInit): Promise<Response>;
    };
};

export async function loadPosts(
    c: Context<{ Bindings: Bindings }>,
): Promise<Post[]> {
    const response = await c.env.ASSETS.fetch(
        new URL('/posts.json', c.req.url),
    );
    if (!response.ok) return [];
    return await response.json() as Post[];
}

export function publicPosts(posts: Post[]): Post[] {
    return posts.filter((post) => post.visibility === 'public');
}

export function countTags(posts: Post[]): { name: string; count: number }[] {
    const counts = new Map<string, number>();
    for (const post of posts) {
        for (const tag of post.tags) {
            counts.set(tag, (counts.get(tag) ?? 0) + 1);
        }
    }
    return [...counts]
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => a.name.localeCompare(b.name));
}
