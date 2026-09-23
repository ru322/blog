type Post = {
    slug: string;
    title: string;
    description: string;
    date: string;
    tags: string[];
    visibility: string;
}

type PostListProps = {
    posts: Post[];
}
export default function PostList({ posts }: PostListProps){
    return (
        <>
            <section>
                <h1>記事一覧</h1>
                {
                    posts.map((post) => (
                        <article key={post.slug}>
                            <h2>
                                <a href={`/posts/${post.slug}`}>{post.title}</a>
                            </h2>
                            <time datetime={post.date}>{post.date}</time>
                        </article>
                    ))
                }
            </section>
        </>
    );
}
