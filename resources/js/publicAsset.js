export function publicAsset(path) {
    if (typeof path !== 'string' || !/^\/(?:images|storage)\//.test(path)) {
        return path;
    }

    const base = document.querySelector('meta[name="public-asset-base"]')?.content || '';
    return base.replace(/\/$/, '') + path;
}
