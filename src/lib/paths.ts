export const BASE_PATH = '/~ru322/blog';

export function withBasePath(path: string): string {
    if (path === '/') {
        return BASE_PATH;
    }
    return `${BASE_PATH}${path.startsWith('/') ? path : `/${path}`}`;
}
