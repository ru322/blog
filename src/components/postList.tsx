import type { Post } from '../lib/posts';
import { withBasePath } from '../lib/paths';
import { TagList } from './tagList';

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
                    <article
                        key={post.slug}
                        style={{
                            borderBottom: '1px dotted #ccc',
                            paddingBottom: '0.75rem',
                            marginBottom: '1rem',
                        }}
                    >
                        <h2 style={{ marginBlock: '0 0.25rem' }}>
                            <a href={withBasePath(`/posts/${encodeURIComponent(post.slug)}`)}>{post.title}</a>
                        </h2>
                        <time
                            datetime={post.date}
                            style={{ display: 'block', textAlign: 'right' }}
                        >
                            {post.date}
                        </time>
                        {post.description && <p>{post.description}</p>}
                        <TagList tags={post.tags} />
                    </article>
                ))
            )}
        </section>
    );
}
