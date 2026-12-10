import type { FC, PropsWithChildren } from 'hono/jsx';
import { withBasePath } from '../lib/paths';

const styles = `
* { box-sizing: border-box; }
body {
    max-width: 720px;
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    grid-template-rows: auto 1fr auto;
    grid-template-columns: minmax(0, 1fr);
    margin: 0 auto;
    padding: 1.5rem clamp(1rem, 4vw, 2rem) 2rem;
    background: #fff;
    color: #222;
    font-family: system-ui, -apple-system, sans-serif;
    line-height: 1.55;
    overflow-wrap: break-word;
}
a { color: #0044cc; }
a:visited { color: #551a8b; }
body > header {
    border-bottom: 1px solid #ccc;
    padding-bottom: 0.75rem;
    margin-bottom: 2rem;
}
body > header nav {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1.25rem;
}
body > footer {
    border-top: 1px solid #ccc;
    margin-top: 3rem;
    padding-top: 1rem;
    font-size: 0.875rem;
    color: #666;
}
h1 { font-size: 1.5rem; border-bottom: 1px solid #ddd; padding-bottom: 0.25rem; }
h2 { font-size: 1.2rem; margin-top: 1.5rem; }
h3 { font-size: 1.05rem; margin-top: 1.25rem; }
p, ul, ol { margin-block: 0.6rem; }
time { font-size: 0.875rem; color: #666; }
section > article {
    border-bottom: 1px dotted #ccc;
    padding-bottom: 0.75rem;
    margin-bottom: 1rem;
}
section > article h2 { margin-block: 0 0.25rem; }
article > header {
    margin-bottom: 2rem;
}
article > header > p:has(time),
article > time {
    display: block;
    text-align: right;
}
article > ul, article > header > ul {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 0.5rem;
    list-style: none;
    margin-block: 0.4rem 0;
    padding: 0;
    font-size: 0.875rem;
}
img { max-width: 100%; height: auto; }
pre {
    background: #f5f5f5;
    border: 1px solid #ddd;
    padding: 0.75rem 1rem;
    overflow-x: auto;
    line-height: 1.5;
}
code { font-family: ui-monospace, monospace; font-size: 0.9em; }
blockquote {
    margin-inline: 0;
    padding-left: 1rem;
    border-left: 3px solid #ccc;
    color: #555;
}
.katex-display { overflow-x: auto; overflow-y: hidden; }
`.trim();

const katexInitScript = `
document.addEventListener('DOMContentLoaded', () => {
    renderMathInElement(document.querySelector('main') ?? document.body, {
        delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '$', right: '$', display: false },
            { left: '\\\\(', right: '\\\\)', display: false },
            { left: '\\\\[', right: '\\\\]', display: true },
        ],
        throwOnError: false,
    });
});
`.trim();

export const Layout: FC<PropsWithChildren<{ math?: boolean }>> = ({ children, math }) => {
    return (
        <html lang="ja">
            <head>
                <meta charSet="UTF-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <title>ru3の沈殿</title>
                <style dangerouslySetInnerHTML={{ __html: styles }} />
                {math && (
                    <>
                        <link
                            rel="stylesheet"
                            href="https://cdn.jsdelivr.net/npm/katex@0.19.1/dist/katex.min.css"
                            integrity="sha384-WwGtaC6ywCHxA5cstpj/3+xIZvTez8dq2IcBQaXRkenHZ7FVVq1ZROtURwfbtTlG"
                            crossorigin="anonymous"
                        />
                        <script
                            defer
                            src="https://cdn.jsdelivr.net/npm/katex@0.19.1/dist/katex.min.js"
                            integrity="sha384-a1WQdjRj162i159OYq041X6I4K8NenkrI09LlPmiHg0YOb7CR+wJOraXwK9abpnE"
                            crossorigin="anonymous"
                        />
                        <script
                            defer
                            src="https://cdn.jsdelivr.net/npm/katex@0.19.1/dist/contrib/auto-render.min.js"
                            integrity="sha384-bjyGPfbij8/NDKJhSGZNP/khQVgtHUE5exjm4Ydllo42FwIgYsdLO2lXGmRBf5Mz"
                            crossorigin="anonymous"
                        />
                        <script dangerouslySetInnerHTML={{ __html: katexInitScript }} />
                    </>
                )}
            </head>
            <body>
                <header>
                    <nav>
                        <a href={withBasePath('/')}>Home</a>
                        <a href={withBasePath('/posts')}>Blog</a>
                        <a href={withBasePath('/tags')}>Tags</a>
                        <a href={withBasePath('/chirashinoura')}>チラシの裏</a>
                        <a href={withBasePath('/about')}>About Me</a>
                    </nav>
                </header>
                <main>{children}</main>
                <footer>
                    Copyright © 2026 ru322. All rights reserved.
                </footer>
            </body>
        </html>
    )
}
