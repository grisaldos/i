const LASTFM_API_KEY = '6b417d69b4ac4516b38433d91859cb7d';
const LASTFM_USERNAME = 'Nuha';
const LASTFM_API_URL = `https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&user=${encodeURIComponent(LASTFM_USERNAME)}&api_key=${LASTFM_API_KEY}&format=json&limit=1`;

let lastRenderedTrackKey = '';

function setOfflineState() {
    const trackLabel = document.getElementById('spotify-label');
    const trackName = document.getElementById('spotify-title');
    const trackArtist = document.getElementById('spotify-artist');
    const dot = document.getElementById('spotify-dot');
    const playIcon = document.getElementById('spotify-play-icon');
    const img = document.getElementById('spotify-image');
    const placeholder = document.getElementById('spotify-placeholder');
    const progress = document.getElementById('spotify-progress');

    if (trackLabel) trackLabel.innerText = 'Offline';
    if (trackName) trackName.innerText = 'Tidak ada lagu';
    if (trackArtist) trackArtist.innerText = '-';

    if (dot) dot.classList.remove('playing');
    if (playIcon) playIcon.className = 'ti ti-player-play';

    if (img) {
        img.src = '';
        img.classList.remove('loaded');
    }
    if (placeholder) placeholder.style.display = '';

    if (progress) {
        progress.style.transition = 'none';
        progress.style.width = '0%';
    }

    lastRenderedTrackKey = 'OFFLINE';
}

async function updateNowPlaying() {
    const trackLabel = document.getElementById('spotify-label');
    const trackName = document.getElementById('spotify-title');
    const trackArtist = document.getElementById('spotify-artist');

    try {
        const response = await fetch(LASTFM_API_URL, { cache: 'no-store' });
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        const track = data?.recenttracks?.track?.[0];
        const isPlaying = Boolean(track && track['@attr'] && track['@attr'].nowplaying === 'true');

        if (!isPlaying) {
            setOfflineState();
            return;
        }

        const title = track.name || 'Judul tidak diketahui';
        const artist = track.artist?.['#text'] || 'Artis tidak diketahui';
        const image =
            track.image?.find((item) => item.size === 'extralarge')?.['#text'] ||
            track.image?.[2]?.['#text'] ||
            '';

        if (trackLabel) trackLabel.innerText = 'Now Playing';
        if (trackName) trackName.innerText = title;
        if (trackArtist) trackArtist.innerText = artist;

        const dot = document.getElementById('spotify-dot');
        if (dot) dot.classList.add('playing');

        const playIcon = document.getElementById('spotify-play-icon');
        if (playIcon) playIcon.className = 'ti ti-player-pause';

        const img = document.getElementById('spotify-image');
        const placeholder = document.getElementById('spotify-placeholder');
        if (image && img) {
            if (img.src !== image) {
                img.src = image;
            }
            img.classList.add('loaded');
            if (placeholder) placeholder.style.display = 'none';
        } else {
            if (img) {
                img.src = '';
                img.classList.remove('loaded');
            }
            if (placeholder) placeholder.style.display = '';
        }

        // Reset progress bar hanya saat lagu berganti
        const trackKey = `${title} - ${artist}`;
        if (trackKey !== lastRenderedTrackKey) {
            const progress = document.getElementById('spotify-progress');
            if (progress) {
                progress.style.transition = 'none';
                progress.style.width = '0%';
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        progress.style.transition = '';
                        progress.style.width = '100%';
                    });
                });
            }
            lastRenderedTrackKey = trackKey;
        }
    } catch (error) {
        console.error('Error fetching Last.fm data:', error);
        setOfflineState();
    }
}

document.addEventListener('DOMContentLoaded', function() {
    updateNowPlaying();
    setInterval(updateNowPlaying, 15000);
});
