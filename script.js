const LASTFM_API_KEY = '6b417d69b4ac4516b38433d91859cb7d';
const LASTFM_USERNAME = 'grisaldos';
const LASTFM_API_URL = `https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&user=${LASTFM_USERNAME}&api_key=${LASTFM_API_KEY}&format=json&limit=1`;

async function updateNowPlaying() {
    const trackLabel = document.getElementById('spotify-label');
    const trackName = document.getElementById('spotify-title');
    const trackArtist = document.getElementById('spotify-artist');
    const trackIcon = document.getElementById('spotify-icon');

    try {
        const response = await fetch(LASTFM_API_URL);
        const data = await response.json();

        const track = data.recenttracks.track[0];
        const isPlaying = track['@attr'] && track['@attr'].nowplaying === 'true';

        if (isPlaying) {
    const title = track.name;
    const artist = track.artist['#text'];
    const image = track.image[2]['#text'];

    if (trackLabel) trackLabel.innerText = 'Now Playing';
    if (trackName) trackName.innerText = title;
    if (trackArtist) trackArtist.innerText = artist;

    // Dot animasi
    const dot = document.getElementById('spotify-dot');
    if (dot) dot.classList.add('playing');

    // Play icon
    const playIcon = document.getElementById('spotify-play-icon');
    if (playIcon) playIcon.className = 'ti ti-player-pause';

    // Album art
    if (image) {
        const img = document.getElementById('spotify-image');
        const placeholder = document.getElementById('spotify-placeholder');
        if (img) {
            img.src = image;
            img.classList.add('loaded');
        }
        if (placeholder) placeholder.style.display = 'none';
    }

    // Progress bar animasi
    const progress = document.getElementById('spotify-progress');
    if (progress) {
        progress.style.width = '0%';
        setTimeout(() => { progress.style.width = '100%'; }, 100);
    }

} else {
    if (trackLabel) trackLabel.innerText = 'Offline';
    if (trackName) trackName.innerText = 'Tidak ada lagu';
    if (trackArtist) trackArtist.innerText = '-';

    const dot = document.getElementById('spotify-dot');
    if (dot) dot.classList.remove('playing');

    const playIcon = document.getElementById('spotify-play-icon');
    if (playIcon) playIcon.className = 'ti ti-player-play';

    const progress = document.getElementById('spotify-progress');
    if (progress) progress.style.width = '0%';
}
    } catch (error) {
        console.error('Error fetching Last.fm data:', error);
    }
}

document.addEventListener('DOMContentLoaded', function() {
    updateNowPlaying();
    setInterval(updateNowPlaying, 15000);
});
