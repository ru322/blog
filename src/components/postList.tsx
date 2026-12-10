import type { Post } from '../lib/posts';
import { withBasePath } from '../lib/paths';

type PostListProps = {
    posts: Post[];
    heading?: string;
};

export default function PostList({ posts, heading = '記事一覧' }: PostListProps) {
    return (
        <section>
            <h1>{heading}</h1>
            {posts.length === 0 ? (
                <p>記事がありません。</p>
            ) : (
                posts.map((post) => (
                    <article key={post.slug}>
                        <h2>
                            <a href={withBasePath(`/posts/${encodeURIComponent(post.slug)}`)}>{post.title}</a>
                        </h2>
                        <time datetime={post.date}>{post.date}</time>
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
                    </article>
                ))
            )}
        </section>
    );
}
