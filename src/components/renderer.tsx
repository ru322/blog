import { jsxRenderer } from "hono/jsx-renderer"
import { Layout } from "./layout"

export const renderer = jsxRenderer(({children}) => {
    return (
        <Layout>
            {children}
        </Layout>
    )
})
