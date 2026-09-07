import {FC} from 'hono/jsx'

export const Layout: FC = ({ children, title }) => {
    return (
        <html>
            <head>
                <meta charSet="UTF-8" />
                <title>{title}</title>
            </head>
            <body>
                <header>
                    <h1>{title}</h1>
                </header>
                <main>{children}</main>
                <footer>
                    Copyright © 2026 ru322. All rights reserved.
                </footer>
            </body>

        </html>
    )
}