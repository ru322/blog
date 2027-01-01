export const SITE_ORIGIN = 'https://002b36.dev';
export const BASE_PATH = '/~ru322/blog';

export function withBasePath(path: string): string {
    if (path === '/') {
        return BASE_PATH;
    }
    return `${BASE_PATH}${path.startsWith('/') ? path : `/${path}`}`;
}

export function withSiteOrigin(path: string): string {
    return `${SITE_ORIGIN}${withBasePath(path)}`;
}
