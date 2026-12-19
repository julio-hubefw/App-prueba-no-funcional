// El reproductor y el cierre comparten la misma referencia temporal.
// Las marcas de cada frase se editan en data-at, en segundos desde el cierre.
const song = get('song')
const music = get('music')
const lines = [...get('closing').querySelectorAll('[data-at]')]
const outroAt = 162
const fireworksAt = 15.6
let enabled = false
let crossedCue = false
let fromIntro = false
let elapsed = 0
let lastTick = 0
let lastProgress = 0
let closingTimer
let nextLine = 0
let statusTimer

function reflectPlayback() {
  const playing = !song.paused && !song.ended
  music.setAttribute('aria-pressed',String(playing))
  music.setAttribute('aria-label',(playing ? 'Pausar ' : 'Reproducir ') + 'Le echaré la culpa al frío')
  music.firstElementChild.textContent = playing ? '' : '♫'
  music.title = music.getAttribute('aria-label')
  for (const button of [get('workshopMusic'),get('albumMusic'),get('starsMusic')]) {
    button.setAttribute('aria-label', music.title)
    button.setAttribute('aria-pressed', String(playing))
    button.textContent = playing ? '' : '♫'
  }
  get('finale').textContent = enabled ? 'Escuchar el final ♫' : 'Mirar el cielo ✦'
}

function audioUnavailable() {
  enabled = false
  song.pause()
  reflectPlayback()
  get('songStatus').textContent = 'No se pudo reproducir la canción. El cuento seguirá sin música.'
  clearTimeout(statusTimer)
  statusTimer = setTimeout(() => { get('songStatus').textContent = '' }, 4200)
}

// Algunos servidores estáticos no aceptan peticiones parciales (HTTP Range).
// Si no es posible avanzar, se usa una copia local del MP3 en memoria.
let localTrack
async function ensureSeekable(at) {
  if (!/^https?:/.test(song.src) || at <= 0) return
  for (let i = 0; i < song.seekable.length; i++) {
    if (song.seekable.start(i) <= at && at <= song.seekable.end(i)) return
  }
  if (!localTrack) {
    localTrack = fetch(song.src).then(response => {
      if (!response.ok) throw new Error('Audio ' + response.status)
      return response.blob()
    }).then(blob => URL.createObjectURL(blob))
  }
  const url = await localTrack
  if (enabled && scene === 'closing') song.src = url
}

async function playSong(at) {
  enabled = true
  get('songStatus').textContent = ''
  try {
    if (song.error) song.load()
    if (at > 0 && /^https?:/.test(song.src)) {
      await ensureSeekable(at)
      if (!enabled || scene !== 'closing') return
    }
    if (at !== undefined) song.currentTime = at
    await song.play()
  } catch (error) {
    if (error.name !== 'AbortError') {
      localTrack = null
      audioUnavailable()
    }
  }
}

music.onclick = () => {
  if (!song.paused) {
    enabled = false
    song.pause()
  } else if (scene === 'closing') {
    playSong(outroAt + elapsed)
  } else if (song.ended) {
    crossedCue = false
    playSong(0)
  } else {
    playSong()
  }
  reflectPlayback()
}
song.addEventListener('play', reflectPlayback)
song.addEventListener('pause', reflectPlayback)
song.addEventListener('error', () => { if (enabled) audioUnavailable() })
song.addEventListener('timeupdate', () => {
  if (scene === 'start' && song.currentTime >= outroAt - 12 && get('cups').loading === 'lazy') {
    get('cups').loading = 'eager'
  }
  if (song.currentTime < outroAt) {
    crossedCue = false
    return
  }
  if (crossedCue || song.paused) return
  crossedCue = true
  if (dialogOpen()) return
  // No interrumpir el regalo, el sobre ni la lectura de la carta.
  if ((scene === 'start' && !fox.classList.contains('giving')) || scene === 'postcard') {
    startClosing(true)
  }
})
reflectPlayback()

function startClosing(followSong) {
  fromIntro = scene === 'start'
  clearNote()
  clearWish()
  sky.inert = landscape.inert = coffee.inert = fox.inert = true
  sparks.length = 0
  for (const line of lines) line.classList.remove('visible')
  show('closing','skipClosing')
  get('closing').scrollTop = 0
  elapsed = 0
  nextLine = 0
  lastTick = lastProgress = performance.now()
  if (enabled && !followSong) {
    crossedCue = true
    playSong(outroAt)
  }
  scheduleClosing()
}

// Los fundidos se hacen con CSS. Solo hay que comprobar las cuatro marcas.
function scheduleClosing() {
  clearTimeout(closingTimer)
  if (scene === 'closing' && !document.hidden) closingTimer = setTimeout(updateClosing, 80)
}
document.addEventListener('visibilitychange', () => {
  if (scene !== 'closing') return
  lastTick = lastProgress = performance.now()
  scheduleClosing()
})

function updateClosing() {
  const now = performance.now()
  const delta = (now - lastTick) / 1000
  lastTick = now
  // En silencio, o si la pista se bloquea, el tiempo visual sigue su curso.
  if (enabled && !song.paused) {
    const position = song.currentTime - outroAt
    if (!song.seeking && position > elapsed) {
      elapsed = position
      lastProgress = now
    } else if (now - lastProgress > 3500) {
      audioUnavailable()
    }
  } else {
    elapsed += delta
    lastProgress = now
  }
  while (nextLine < lines.length && elapsed >= Number(lines[nextLine].dataset.at)) {
    lines[nextLine++].classList.add('visible')
  }
  if (elapsed >= fireworksAt) return finishClosing()
  scheduleClosing()
}

function finishClosing() {
  if (scene !== 'closing') return
  clearTimeout(closingTimer)
  get('again').textContent = fromIntro ? 'Volver al regalo ✧' : '↻  Volver a empezar'
  showFireworks()
}

get('finale').onclick = () => startClosing(false)
get('skipClosing').onclick = () => {
  song.pause()
  enabled = false
  finishClosing()
}
get('again').addEventListener('click', () => {
  song.pause()
  song.currentTime = 0
  crossedCue = enabled = false
  reflectPlayback()
})

// La postal se abre por elección de Jackeline, una vez que llega al cielo.
const film = get('film')
const shortFilm = get('shortFilm')
const filmSound = get('filmSound')
let resumeSong = false

function syncFilmSound() {
  filmSound.hidden = !shortFilm.muted
}
filmSound.onclick = () => {
  shortFilm.muted = false
  if (shortFilm.volume === 0) shortFilm.volume = 1
  shortFilm.focus()
}
shortFilm.addEventListener('volumechange', syncFilmSound)

get('watch').onclick = () => {
  // Puede quedar un cierre pendiente si se vuelve a tocar la postal enseguida.
  resumeSong = resumeSong || (!song.paused && !song.ended)
  song.pause()
  clearNote()
  stopMeteor()
  film.returnValue = ''
  film.showModal()
  syncLandscape()
  get('filmError').hidden = true
  if (shortFilm.error) shortFilm.load()
  shortFilm.muted = !enabled
  syncFilmSound()
  shortFilm.currentTime = 0
  shortFilm.play().catch(error => {
    if (error.name === 'NotSupportedError') get('filmError').hidden = false
  })
}
shortFilm.onerror = () => { get('filmError').hidden = false }
get('closeFilm').onclick = () => film.close()
shortFilm.onended = () => {
  if (film.open) film.close('finished')
}
film.onclose = () => {
  if (film.open) return
  shortFilm.pause()
  if (scene === 'end' && film.returnValue === 'finished') {
    film.returnValue = ''
    sayGoodbye()
  } else {
    syncLandscape()
    if (greetings[scene] && !dialogOpen()) scheduleMeteor()
  }
  if (resumeSong && enabled) playSong()
  resumeSong = false
}
