import {Hono} from 'hono';
import {jsxRenderer} from 'hono/jsx-renderer';
import { Layout } from './components/layout';

const app = new Hono();

app.use('*', jsxRenderer(( {children} ) => {
    return (
        <Layout children={children} />
    )
}));

app.get('/', (c) => {
    return c.render(
        <h1>Welcome to My Blog</h1>
    )
})

export default app;
