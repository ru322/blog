import type { FC } from 'hono/jsx';
import type { Post } from '../lib/posts';
import { TagList } from '../components/tagList';

export const PostPage: FC<{ post: Post; html: string }> = ({ post, html }) => {
    return (
        <article>
            <header style={{ marginBottom: '2rem' }}>
                <h1>{post.title}</h1>
                {post.description && <p>{post.description}</p>}
                <p style={{ textAlign: 'right' }}>
                    公開: <time datetime={post.date}>{post.date}</time>
                    {post.updated && (
                        <>
                            {' / '}updated: <time datetime={post.updated}>{post.updated}</time>
                        </>
                    )}
                </p>
                <TagList tags={post.tags} />
            </header>
            <div dangerouslySetInnerHTML={{ __html: html }} />
        </article>
    );
};
