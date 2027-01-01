import { Hono } from 'hono';
import { jsxRenderer } from 'hono/jsx-renderer';
import { Layout, type LayoutProps } from './components/layout';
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
import { BASE_PATH } from './lib/paths';

declare module 'hono' {
    interface ContextRenderer {
        (content: string | Promise<string>, props?: LayoutProps): Response | Promise<Response>;
    }
}

const app = new Hono<{ Bindings: Bindings }>({ strict: false });

app.use('*', jsxRenderer(({ children, title, description, path, type, math }) => {
    return (
        <Layout
            title={title}
            description={description}
            path={path}
            type={type}
            math={math}
        >
            {children}
        </Layout>
    );
}));

app.get('/', (c) => c.redirect(BASE_PATH));

const blog = app.basePath(BASE_PATH);

blog.get('/', async (c) => {
    const posts = publicPosts(await loadPosts(c));
    return c.render(<Home posts={posts} />, { path: '/' });
});

blog.get('/posts', async (c) => {
    const posts = publicPosts(await loadPosts(c));
    return c.render(<PostList posts={posts} />, { title: '記事一覧', path: '/posts' });
});

blog.get('/posts/:slug', async (c) => {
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

    return c.render(<PostPage post={post} html={await response.text()} />, {
        title: post.title,
        description: post.description,
        path: `/posts/${encodeURIComponent(post.slug)}`,
        type: 'article',
        math: post.math,
    });
});


blog.get('/tags', async (c) => {
    const tags = countTags(publicPosts(await loadPosts(c)));
    return c.render(<Tags tags={tags} />, { title: 'タグ一覧', path: '/tags' });
});

blog.get('/tags/:tag', async (c) => {
    const tag = c.req.param('tag');
    const posts = publicPosts(await loadPosts(c))
        .filter((post) => post.tags.includes(tag));
    return c.render(<PostList posts={posts} heading={`#${tag} の記事`} />, {
        title: `#${tag} の記事`,
        path: `/tags/${encodeURIComponent(tag)}`,
    });
});

blog.get('/chirashinoura', async (c) => {
    const posts = (await loadPosts(c))
        .filter((post) => post.visibility === 'chirashinoura');
    return c.render(<PostList posts={posts} heading="チラシの裏" />, {
        title: 'チラシの裏',
        path: '/chirashinoura',
    });
});

blog.get('/about', (c) => {
    return c.render(<About />, {
        title: 'About',
        description: 'TUATMCC所属のru3です。',
        path: '/about',
    });
});

blog.get('*', async (c) => {
    const assetUrl = new URL(c.req.url);
    if (!assetUrl.pathname.startsWith(`${BASE_PATH}/`)) {
        return c.notFound();
    }

    const assetPath = assetUrl.pathname.slice(BASE_PATH.length);
    if (assetPath.endsWith('/index.html')) {
        return c.notFound();
    }

    assetUrl.pathname = assetPath;
    const response = await c.env.ASSETS.fetch(new Request(assetUrl, c.req.raw));
    if (response.status !== 404) {
        return response;
    }
    return c.notFound();
});

app.notFound((c) => {
    c.status(404);
    return c.render(<NotFound />, { title: '404' });
});

export default app;
