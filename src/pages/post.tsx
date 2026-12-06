import type { FC } from 'hono/jsx';
import type { Post } from '../lib/posts';

export const PostPage: FC<{ post: Post; html: string }> = ({ post, html }) => {
    return (
        <article>
            <header>
                <h1>{post.title}</h1>
                <time datetime={post.date}>{post.date}</time>
                {post.description && <p>{post.description}</p>}
                {post.tags.length > 0 && (
                    <ul>
                        {post.tags.map((tag) => (
                            <li key={tag}>
                                <a href={`/tags/${encodeURIComponent(tag)}`}>{tag}</a>
                            </li>
                        ))}
                    </ul>
                )}
            </header>
            <div dangerouslySetInnerHTML={{ __html: html }} />
        </article>
    );
};
