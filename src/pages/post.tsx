import type { FC } from 'hono/jsx';
import type { Post } from '../lib/posts';
import { withBasePath } from '../lib/paths';

export const PostPage: FC<{ post: Post; html: string }> = ({ post, html }) => {
    return (
        <article>
            <header>
                <h1>{post.title}</h1>
                <p>
                    公開: <time datetime={post.date}>{post.date}</time>
                    {post.updated && (
                        <>
                            {' / '}更新: <time datetime={post.updated}>{post.updated}</time>
                        </>
                    )}
                </p>
                {post.description && <p>{post.description}</p>}
                {post.tags.length > 0 && (
                    <ul>
                        {post.tags.map((tag) => (
                            <li key={tag}>
                                <a href={withBasePath(`/tags/${encodeURIComponent(tag)}`)}>{tag}</a>
                            </li>
                        ))}
                    </ul>
                )}
            </header>
            <div dangerouslySetInnerHTML={{ __html: html }} />
        </article>
    );
};
