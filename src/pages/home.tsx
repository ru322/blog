import type { FC } from 'hono/jsx';
import type { Post } from '../lib/posts';
import PostList from '../components/postList';

export const Home: FC<{ posts: Post[] }> = ({ posts }) => {
    return (
        <>
            <h1>ようこそ</h1>
            <p>ru322 のブログです。</p>
            <PostList posts={posts} heading="記事一覧" />
        </>
    );
};
