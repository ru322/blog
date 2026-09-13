import {FC} from 'hono/jsx'

export const Layout: FC = ({ children }) => {
    return (
        <html>
            <head>
                <meta charSet="UTF-8" />
                <title>My Blog</title>
            </head>
            <body>
                <header>
                    <h1>My Blog</h1>
                </header>
                <main>{children}</main>
                <footer>
                    Copyright © 2026 ru322. All rights reserved.
                </footer>
            </body>

        </html>
    )
}