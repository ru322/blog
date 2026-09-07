import {Hono} from 'hono';
import {jsxRenderer} from 'hono/jsx-renderer';

const app = new Hono();

app.use('*', jsxRenderer(( {children} ) => {
    return (
        
    )
}));