import { Hono } from 'hono';
import { jsxRenderer } from 'hono/jsx-renderer';
import { Layout } from './components/layout';
import PostList from './components/postList';
import { Home } from './pages/home';
import { PostPage } from './pages/post';
import { Tags } from './pages/tags';
import { About } from './pages/about';
import { NotFound } from './pages/notFound';
import {
    countTags,
    loadPosts,
    publicPosts,
    type Bindings,
} from './lib/posts';

declare module 'hono' {
    interface ContextRenderer {
        (content: string | Promise<string>, props?: { math?: boolean }): Response | Promise<Response>;
    }
}

const app = new Hono<{ Bindings: Bindings }>();

app.use('*', jsxRenderer(({ children, math }) => {
    return (
        <Layout math={math}>{children}</Layout>
    );
}));

app.get('/', async (c) => {
    const posts = publicPosts(await loadPosts(c));
    return c.render(<Home posts={posts} />);
});

app.get('/posts', async (c) => {
    const posts = publicPosts(await loadPosts(c));
    return c.render(<PostList posts={posts} />);
});

app.get('/posts/:slug', async (c) => {
    const slug = c.req.param('slug');
    const post = (await loadPosts(c)).find((post) => post.slug === slug);

    if (!post || post.visibility === 'private') {
        return c.notFound();
    }

    const response = await c.env.ASSETS.fetch(
        new URL(`/${encodeURIComponent(post.slug)}/index.html`, c.req.url),
    );
    if (!response.ok) {
        return c.notFound();
    }

    return c.render(<PostPage post={post} html={await response.text()} />, { math: post.math });
});


app.get('/tags', async (c) => {
    const tags = countTags(publicPosts(await loadPosts(c)));
    return c.render(<Tags tags={tags} />);
});

app.get('/tags/:tag', async (c) => {
    const tag = c.req.param('tag');
    const posts = publicPosts(await loadPosts(c))
        .filter((post) => post.tags.includes(tag));
    return c.render(<PostList posts={posts} heading={`#${tag} の記事`} />);
});

app.get('/chirashinoura', async (c) => {
    const posts = (await loadPosts(c))
        .filter((post) => post.visibility === 'chirashinoura');
    return c.render(<PostList posts={posts} heading="チラシの裏" />);
});

app.get('/about', (c) => {
    return c.render(<About />);
});

app.get('*', async (c) => {
    const { pathname } = new URL(c.req.url);
    if (pathname.endsWith('/index.html')) {
        return c.notFound();
    }

    const response = await c.env.ASSETS.fetch(c.req.raw);
    if (response.status !== 404) {
        return response;
    }
    return c.notFound();
});

app.notFound((c) => {
    c.status(404);
    return c.render(<NotFound />);
});

export default app;
