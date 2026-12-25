// The public site proxy can return a full 200 for a media range request.
// Stream directly from the same published Pages build for native seeking.
// Only the clicked movie loads. Keep posters, saves and game links local.
if (location.hostname === 'boston-drive.aecohen.chatgpt.site') {
  const origin = 'https://acoh64.github.io/Boston-Drive/trailer/'
  for (const movie of document.querySelectorAll('video')) {
    const file = movie.dataset.save
    movie.crossOrigin = 'anonymous'
    movie.src = origin + file
    movie.addEventListener('error', () => {
      // A browser or a network policy may block a cross-origin video. Keep
      // a same-origin path to the same film and let the viewer play it.
      const at = movie.currentTime
      movie.removeAttribute('crossorigin')
      movie.src = file
      if (at > 0) movie.currentTime = at
      if (!movie.hidden && movie.controls) movie.play().catch(() => {})
    }, {once:true})
  }
}
