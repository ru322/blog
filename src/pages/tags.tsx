import type { FC } from 'hono/jsx';
import { withBasePath } from '../lib/paths';

type Tag = {
    name: string;
    count: number;
};

export const Tags: FC<{ tags: Tag[] }> = ({ tags }) => {
    return (
        <section>
            <h1>タグ一覧</h1>
            {tags.length === 0 ? (
                <p>タグがありません。</p>
            ) : (
                <ul>
                    {tags.map((tag) => (
                        <li key={tag.name}>
                            <a href={withBasePath(`/tags/${encodeURIComponent(tag.name)}`)}>{tag.name}</a> ({tag.count})
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
};
