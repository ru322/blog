import {build} from './build.ts';

await build(
    new URL('../contents/', import.meta.url),
    new URL('../generated/', import.meta.url)
)