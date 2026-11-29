export function reelVideo(value) {
    if (!value) return {};

    try {
        const url = new URL(value, window.location.origin);
        if (url.protocol !== 'https:' && url.origin !== window.location.origin) return {};

        const host = url.hostname.replace(/^www\./, '');
        const path = url.pathname.replace(/\/$/, '');
        let embed;
        let thumbnail;

        if (host === 'tiktok.com') {
            const id = path.match(/^\/@[^/]+\/video\/(\d+)$/)?.[1];
            if (id) embed = `https://www.tiktok.com/player/v1/${id}`;
        } else if (host === 'facebook.com' || host === 'm.facebook.com') {
            if (/^\/reel\/\d+$|^\/(?:[^/]+\/)?videos\/\d+$/.test(path) || (/^\/(?:watch|video\.php)$/.test(path) && /^\d+$/.test(url.searchParams.get('v') ?? ''))) {
                embed = `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url.href)}&show_text=false`;
            }
        } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be') {
            const id = host === 'youtu.be'
                ? path.slice(1)
                : path === '/watch' ? url.searchParams.get('v') : path.match(/^\/(?:shorts|embed)\/([^/]+)$/)?.[1];
            if (/^[\w-]{11}$/.test(id ?? '')) {
                embed = `https://www.youtube.com/embed/${id}`;
                thumbnail = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
            }
        }

        const direct = /\.(?:mp4|webm|ogg)$/i.test(path);
        return { embed, thumbnail, direct, url: url.href };
    } catch {
        return {};
    }
}
