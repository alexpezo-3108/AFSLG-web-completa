// Video de YouTube: con el clic se cambia la foto por el reproductor. Sin JavaScript, el enlace abre YouTube
export function iniciarVideo() {
  const video = document.querySelector('[data-video]');
  if (!video) return;
  video.addEventListener('click', (evento) => {
    evento.preventDefault();
    if (!video.dataset.video) return; // la plantilla no tiene video
    const marco = document.createElement('div');
    const reproductor = document.createElement('iframe');
    marco.className = 'video';
    reproductor.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.dataset.video)}?autoplay=1&rel=0`;
    reproductor.title = video.dataset.titulo;
    reproductor.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    reproductor.referrerPolicy = 'strict-origin-when-cross-origin';
    marco.append(reproductor);
    video.replaceWith(marco);
    reproductor.focus();
  });
}
