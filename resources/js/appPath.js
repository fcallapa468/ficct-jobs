export function appPath(path, home = route('home')) {
    const base = new URL(home).pathname.replace(/\/$/, '');

    if (!base || !path.startsWith('/') || path.startsWith('//')) {
        return path;
    }

    const pathname = path.split(/[?#]/, 1)[0];

    return pathname === base || pathname.startsWith(base + '/') ? path : base + path;
}
