import type { FC } from 'hono/jsx';
import { withBasePath } from '../lib/paths';

export const TagList: FC<{ tags: string[] }> = ({ tags }) => {
    if (tags.length === 0) return null;

    return (
        <ul
            style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'flex-end',
                gap: '0.5rem',
                listStyle: 'none',
                marginBlock: '0.4rem 0',
                padding: 0,
                fontSize: '0.875rem',
            }}
        >
            {tags.map((tag) => (
                <li key={tag}>
                    <a href={withBasePath(`/tags/${encodeURIComponent(tag)}`)}>{tag}</a>
                </li>
            ))}
        </ul>
    );
};
