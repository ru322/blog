import type { FC } from 'hono/jsx';

export const Layout: FC = ({ children }) => {
    return (
        <html>
            <head>
                <meta charSet="UTF-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <title>ru3の沈殿</title>
            </head>
            <body>
                <header>
                    <div>
                        <a href="/">Home</a >
                        <a href="/posts">Blog</a>
                        <a href="/tags">Tags</a>
                        <a href="/chirashinoura">チラシの裏</a>
                        <a href="/about">About Me</a>
                    </div>
                </header>
                <main>{children}</main>
                <footer>
                    Copyright © 2026 ru322. All rights reserved.
                </footer>
            </body>
        </html>
    )
}
