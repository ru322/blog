import type { FC } from 'hono/jsx';

export const NotFound: FC = () => {
    return (
        <section>
            <h1>404</h1>
            <p>ページが見つかりません。</p>
        </section>
    );
};
