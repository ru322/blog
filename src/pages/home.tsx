import type { FC } from 'hono/jsx';
import type { Post } from '../lib/posts';
import PostList from '../components/postList';

export const Home: FC<{ posts: Post[] }> = ({ posts }) => {
    return (
        <>
            <h1>まえがき</h1>
            <p>思っていることの0.001くらいの内容がここにあります。たぶん</p>
            <PostList posts={posts} heading="記事一覧" />
        </>
    );
};
