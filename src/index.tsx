import {Hono} from 'hono';
import {jsxRenderer} from 'hono/jsx-renderer';
import { Layout } from './components/layout';
import { Home } from './pages/home';

const app = new Hono();

app.use('*', jsxRenderer(( {children} ) => {
    return (
        <Layout children={children} />
    )
}));

app.get('/', (c) => {
    return c.render(<Home />);
})

export default app;
