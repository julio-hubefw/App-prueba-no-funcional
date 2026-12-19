const get = id => document.getElementById(id)
const stage = document.querySelector('main')
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)')
let reduced = motionPreference.matches
const words = get('words')
const albumLink = get('openAlbum')
Array.from(words.children).forEach((block, i) => block.style.setProperty('--i', i))
let scene = 'welcome'
function show(id, button) {
  resetSurprises()
  get(scene).hidden = true
  scene = id
  get(id).hidden = false
  get('openStars').hidden = get('enterWorkshop').hidden = !greetings[id]
  syncLandscape()
  get(button).focus({preventScroll:true})
  if (greetings[id]) scheduleMeteor()
}
function finishLetter() {
  words.classList.remove('revealing')
  albumLink.disabled = false
  get('next').textContent = 'Descubrir la posdata ♥'
}
const fox = get('fox')

// Solo hay un mensaje temporal a la vez, aunque se toquen varios objetos.
const landscape = get('landscape')
const coffee = get('coffee')
const greetings = {start:get('greeting'), end:get('farewell')}
const original = {start:greetings.start.textContent, end:greetings.end.textContent}
const notes = {
  fox:'crucé la nieve solo para darte un abrazo.',
  house:'dejé la luz encendida para ti y tu abuelita. ♥',
  tree:'tu sonrisa ilumina más que todas estas luces.',
  coffee:'¿tomamos un café bajo las estrellas?'
}
let noteTimer
function clearNote() {
  clearStarMessage()
  clearTimeout(noteTimer)
  coffee.classList.remove('warm')
  get('house').classList.remove('lit')
  get('tree').classList.remove('lit')
  const line = greetings[scene]
  if (line && line.classList.contains('note')) {
    line.classList.remove('note')
    line.textContent = original[scene]
  }
}

function discover(place) {
  if (!greetings[scene] || fox.classList.contains('giving')) return
  clearNote()
  if (place !== 'fox') get(place).classList.add(place === 'coffee' ? 'warm' : 'lit')
  const line = greetings[scene]
  const text = notes[place]
  line.textContent = scene === 'start' ? text : text.replace(/[a-z]/, c => c.toUpperCase())
  line.classList.add('note')
  noteTimer = setTimeout(clearNote, place === 'coffee' ? 4800 : 6200)
}
get('beans').onclick = get('cup').onclick = () => discover('coffee')
get('tree').onclick = () => discover('tree')

// Posiciones relativas al árbol, de abajo hacia arriba.
const garland = [
  [14,92],[29,87],[45,84],[61,87],[78,90],[94,86],
  [86,72],[71,68],[54,70],[36,73],[21,69],
  [34,55],[48,52],[63,56],[78,50],
  [71,39],[56,37],[43,40],[52,27],[65,25]
]
function addLight(x,y,i) {
  const light = document.createElement('span')
  light.setAttribute('aria-hidden','true')
  light.textContent = '✦'
  light.style.left = x + '%'
  light.style.top = y + '%'
  light.style.animationDelay = i*65 + 'ms'
  get('tree').append(light)
  return light
}
garland.forEach(([x,y],i) => addLight(x,y,i))
const topStar = addLight(59,8.33,garland.length)


function petFox() {
  if (fox.inert || fox.classList.contains('giving')) return
  discover('fox')
  if (fox.classList.contains('happy')) return
  fox.classList.add("happy")
  if (!reduced) {
    flyMeteor()
    const rect = fox.getBoundingClientRect()
    for (let i=0; i<7; i++) {
      const side = i%2 ? 1 : -1
      sparks.push({
        x:rect.left + rect.width*(.5 + side*(.24 + Math.random()*.06)),
        y:rect.top + rect.height*(.26 + Math.random()*.16),
        vx:side*(.45+Math.random()), vy:-2.5-Math.random()*1.8,
        life:1, symbol:i%3 ? '♥' : '✦', color:i%3 ? '#ff94bb' : '#ffde93'
      })
    }
  }
  setTimeout(() => fox.classList.remove('happy'), 1650)
}
get('pet').onclick = () => scene === 'welcome' ? beginStory(false) : petFox()
get('pet').onpointermove = event => {
  if (scene !== 'welcome' && event.buttons === 1 && !fox.classList.contains('happy')) petFox()
}

// Los adornos se reutilizan al repetir el cuento.
const unwrap = get('unwrap')
const envelope = get('envelope')
let deliveryTimer
// Ocho puntos de luz por transición. Las capas nunca reciben toques.
for (const container of [unwrap.querySelector('.boxScene'), get('letter')]) {
  const onLetter = container.id === 'letter'
  const motes = document.createElement('div')
  motes.className = 'motes'
  motes.setAttribute('aria-hidden','true')
  for (let i=0; i<8; i++) {
    const dot = document.createElement('i')
    dot.style.left = (onLetter ? [1,97,22,76,48,3,94,64][i] : 5 + (i*37)%92) + '%'
    dot.style.animationDelay = (onLetter ? 0 : 2100) + i*90 + 'ms'
    motes.append(dot)
  }
  container.prepend(motes)
}
for (let i=0; i<14; i++) {
  const particle = document.createElement('span')
  const butterfly = i%2 === 0
  const side = i%4 < 2 ? -1 : 1
  if (butterfly) particle.className = 'butterfly'
  else particle.textContent = '♥'
  const style = particle.style
  style.setProperty('--tone',['#ffd36a','#fffce1','#ff93ae','#d0baff','#ffc1db'][i%5])
  style.setProperty('--size',butterfly ? 'clamp(19px,4vmin,32px)' : (12+i%11)+'px')
  style.setProperty('--x',side*(12+Math.random()*33)+'vw')
  style.setProperty('--y',-(18+Math.random()*40)+'dvh')
  style.setProperty('--turn',side*(12+i)+'deg')
  style.setProperty('--delay',(2.17+Math.random()*.78)+'s')
  style.setProperty('--flight',(1.85+Math.random()*1.3)+'s')
  get('flutter').append(particle)
}

function offerGift() {
  if (scene !== 'start' || fox.classList.contains('giving')) return
  clearWish()
  clearNote()
  fox.classList.remove('happy')
  get('openStars').hidden = true
  sky.inert = landscape.inert = coffee.inert = true
  stopMeteor()
  // Ya se va a abrir la carta. Preparar el cierre mientras se lee.
  get('cups').loading = 'eager'
  if (reduced) return presentGift()
  fox.classList.add('giving')
  setTimeout(presentGift, 1050)
}
get('gift').onclick = () => scene === 'welcome' ? beginStory(false) : offerGift()
get('openGift').onclick = offerGift

function presentGift() {
  fox.inert = true
  unwrap.classList.remove('ready','skipped','opening')
  envelope.disabled = true
  get('skip').hidden = false
  show('unwrap','skip')
  if (reduced) return revealEnvelope(true)
  deliveryTimer = setTimeout(() => revealEnvelope(false), 3900)
}

function revealEnvelope(skip) {
  clearTimeout(deliveryTimer)
  if (skip) unwrap.classList.add('skipped')
  unwrap.classList.add('ready')
  get('skip').hidden = true
  envelope.disabled = false
  envelope.focus({preventScroll:true})
}
get('skip').onclick = () => revealEnvelope(true)
envelope.onclick = () => {
  if (envelope.disabled) return
  envelope.disabled = true
  unwrap.classList.add('opening')
  if (reduced) openLetter()
  else setTimeout(openLetter, 940)
}

// El texto completo reserva su espacio, incluso antes del primer fundido.
words.addEventListener('animationend', event => {
  if (event.animationName !== 'sentence') return
  if (event.target === albumLink.parentElement) albumLink.disabled = false
  if (event.target === words.lastElementChild) finishLetter()
})
function openLetter(reread = false) {
  show('letter','reading')
  get('reading').scrollTop = 0
  if (reduced || reread || words.childElementCount < 2) return finishLetter()
  get('next').textContent = 'Leer todo'
  albumLink.disabled = true
  words.classList.add('revealing')
}
get('next').onclick = () => {
  if (words.classList.contains('revealing')) return finishLetter()
  show('postcard','finale')
  get('postcard').scrollTop = 0
}
get('backLetter').onclick = () => openLetter(true)
function showFireworks() {
  fox.inert = false
  sky.inert = landscape.inert = coffee.inert = false
  fox.classList.remove('giving')
  get('gift').hidden = true
  fox.classList.add("finished")
  show('end','again')
  fire = performance.now() + 980
  burst(.15,portrait ? .075 : .24,true)
  burst(.84,portrait ? .43 : .23)
}
get('again').onclick = () => {
  clearWish()
  clearNote()
  sparks.length = 0
  get('gift').hidden = false
  fox.classList.remove("finished")
  if (fromIntro) show('start','openGift')
  else welcome()
}

// Coordenadas proporcionales a cada ilustración.
const canvas = get('effects')
const farCanvas = get('snowBack')
const farCtx = farCanvas.getContext('2d')
const ctx = canvas.getContext('2d')
let w,h,portrait,warmth,artHeight
const lightsMobile = [[.88,.411],[.86,.48],[.91,.54],[.85,.61],[.95,.67]]
const lightsWide = [[.88,.065],[.89,.21],[.84,.29],[.94,.35],[.85,.44],[.89,.51],[.82,.59],[.95,.66]]
// Se reutiliza cada destello para no calcular halos en cada fotograma.
function starSprite(color) {
  const sprite = document.createElement('canvas')
  sprite.width = sprite.height = 72
  const paint = sprite.getContext('2d')
  paint.translate(36,36)
  const halo = paint.createRadialGradient(0,0,0,0,0,36)
  halo.addColorStop(0,'#ffffff')
  halo.addColorStop(.13,color+'cb')
  halo.addColorStop(.38,color+'44')
  halo.addColorStop(1,color+'00')
  paint.fillStyle = halo
  paint.fillRect(-36,-36,72,72)
  paint.fillStyle = '#fffdf1'
  paint.beginPath()
  paint.moveTo(0,-32)
  paint.quadraticCurveTo(1,-1,24,0)
  paint.quadraticCurveTo(1,1,0,32)
  paint.quadraticCurveTo(-1,1,-24,0)
  paint.quadraticCurveTo(-1,-1,0,-32)
  paint.fill()
  return sprite
}
const stars = ['#a4dfff','#ffcf80','#ceb4ff'].map(starSprite)
const sky = get('sky')
const heart = sky.querySelector('svg')
let field = [], wishTimer
function placeStars() {
  field = []
  const rows = portrait ? 7 : 6
  const cols = portrait ? 8 : 15
  for(let row=0;row<rows;row++){
    for(let col=0;col<cols;col++){
      const x = (col+.15+Math.random()*.7)/cols
      const y = (row+.15+Math.random()*.7)/rows*(portrait ? .47 : .393)
      // Dejar despejados el nombre, las dedicatorias y las copas de los pinos.
      if (portrait ? (y>.073 && y<.39 && x>.055 && x<.945) || (x>.8 && y>.38)
                   : (x>.19 && x<.81 && y<.31) || (x>.81 && y>.09) || (x<.1 && y>.12)) continue
      field.push({
        x:x*w,y:y*h,phase:Math.random()*Math.PI*2,rate:.001+Math.random()*.002,
        size:(.44+Math.random()**2)*Math.min(30,Math.max(18,w/40)),
        sprite:stars[(row+col)%stars.length]
      })
    }
  }
}
function drawSky(time) {
  for (const star of field) {
    const pulse = (.5+.5*Math.sin(star.phase+time*star.rate))**2
    const size = star.size*(.5+.65*pulse)
    ctx.globalAlpha = .24+.76*pulse
    ctx.drawImage(star.sprite,star.x-size/2,star.y-size/2,size,size)
  }
  ctx.globalAlpha = 1
}
function clearWish() {
  clearTimeout(wishTimer)
  sky.classList.remove('shining')
}
sky.onclick = event => {
  if (!greetings[scene] || fox.classList.contains('giving')) return
  clearWish()
  const edge = heart.getBoundingClientRect().width/2
  let x = event.detail ? event.clientX : w*.2
  let y = event.detail ? event.clientY : h*.07
  // Si se toca el texto, dibujar en el espacio libre más cercano.
  if (portrait && y>h*.11 && y<h*.365) y = y<h*.24 ? h*.07 : h*.41
  if (!portrait && x>w*.26 && x<w*.74 && y<h*.31) x = w*(x<w/2 ? .19 : .75)
  heart.style.left = Math.max(edge,Math.min(w-edge,x))+'px'
  heart.style.top = Math.max(edge,Math.min(sky.clientHeight-edge,y))+'px'
  sky.classList.add('shining')
  wishTimer = setTimeout(clearWish,3800)
}

function resize(){
  w = canvas.clientWidth
  h = canvas.clientHeight
  portrait = w <= h
  // Centrar el recorte en tabletas y aplicar la misma escala a luces y botones.
  artHeight = portrait ? Math.max(h,w*1672/941) : h
  stage.style.setProperty('--art-height',artHeight+'px')
  topStar.style.top = portrait ? '11.5%' : '8.33%'
  // Limitar el tamaño de los dos lienzos en pantallas de alta densidad.
  const maxScale = Math.sqrt(2100000 / Math.max(w*h,1))
  const scale = Math.min(devicePixelRatio,1.5,maxScale)
  canvas.width = w*scale
  canvas.height = h*scale
  ctx.scale(scale,scale)
  const farScale = Math.min(1,maxScale)
  farCanvas.width = w*farScale
  farCanvas.height = h*farScale
  farCtx.scale(farScale,farScale)
  const x = w*(portrait ? .156 : .147)
  const y = h/2 + artHeight*(portrait ? .074 : .136)
  const size = Math.min(w,h)*(portrait ? .11 : .12)
  const halo = ctx.createRadialGradient(x,y,0,x,y,size)
  halo.addColorStop(0,'#ffcb69')
  halo.addColorStop(1,'#ff8b1c00')
  warmth = {x,y,size,halo}
  clearWish()
  placeStars()
  if (reduced) drawSky(0)
}
resize()
let resizeFrame
addEventListener('resize', () => {
  cancelAnimationFrame(resizeFrame)
  resizeFrame = requestAnimationFrame(resize)
})
// Los copos lejanos pasan detrás del personaje. Los cercanos usan un halo
// precalculado para no procesar un desenfoque de pantalla completa en cada cuadro.
const flakes = count => Array.from({length:count}, () => ({
  x:Math.random(), y:Math.random(), depth:Math.random()
}))
const farSnow = flakes(88)
const nearSnow = flakes(12)
const softFlake = document.createElement('canvas')
softFlake.width = softFlake.height = 24
const soft = softFlake.getContext('2d')
soft.filter = 'blur(2px)'
soft.fillStyle = '#fffcfa'
soft.beginPath()
soft.arc(12,12,4,0,Math.PI*2)
soft.fill()
function snowfall(time,step) {
  farCtx.clearRect(0,0,w,h)
  farCtx.fillStyle = '#fff'
  for (const f of farSnow) {
    f.y = (f.y + (.38 + f.depth*.62)*step/h)%1
    farCtx.globalAlpha = .32 + f.depth*.48
    farCtx.beginPath()
    farCtx.arc(f.x*w+6*Math.sin(time/2100+f.y*9),f.y*h,.55+f.depth,0,Math.PI*2)
    farCtx.fill()
  }
  for (const f of nearSnow) {
    f.y = (f.y + (1.7 + f.depth*1.45)*step/h)%1
    const size = 15 + f.depth*12
    ctx.globalAlpha = .36 + f.depth*.22
    ctx.drawImage(softFlake, f.x*w+16*Math.sin(time/1350+f.y*6)-size/2, f.y*h-size/2, size,size)
  }
}
const sparks = []
// Resplandor de la casa.
function illuminate(time) {
  const {x,y,size,halo} = warmth
  ctx.globalAlpha = .22 + .08*Math.sin(time/730) + .04*Math.cos(time/340)
  ctx.fillStyle = halo
  ctx.fillRect(x-size,y-size,2*size,2*size)
}
function burst(x,y,hearts=false){
  if(reduced) return
  for(let i=0;i<48;i++){
    const angle = i*Math.PI/24
    const speed = (1+Math.random()*3)*Math.min(w,h)/650
    sparks.push({x:x*w,y:y*h,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
      life:1,symbol:hearts && i%4===0?'♥':'✦',color:['#ffe188','#fff','#ff97bc'][i%3]})
  }
}
let last=0, fire=0, landscapeFrame
const outdoorScenes = new Set(['welcome','start','end','goodbye'])
function dialogOpen() {
  return !!document.querySelector('dialog[open]')
}
function syncLandscape() {
  const covered = !outdoorScenes.has(scene)
  stage.classList.toggle('dimmed', covered)
  const obscured = document.hidden || dialogOpen()
  stage.classList.toggle('obscured', obscured)
  const paused = obscured || covered
  stage.classList.toggle('paused', paused)
  cancelAnimationFrame(landscapeFrame)
  if (paused || reduced) return
  last = performance.now() - 34
  landscapeFrame = requestAnimationFrame(draw)
}

function draw(time){
  landscapeFrame = requestAnimationFrame(draw)
  // Conservar la fracción sobrante para pantallas de 60, 90 y 120 Hz.
  const period = 1000/30
  const delta = time - last
  if(delta < period - .5) return
  const ticks = Math.floor((delta+.5)/period)
  const step = Math.min(ticks,2)
  last += ticks*period
  ctx.clearRect(0,0,w,h)
  drawSky(time)
  illuminate(time)
  snowfall(time,step)
  const lights = portrait ? lightsMobile : lightsWide
  for (let i=0;i<lights.length;i++) {
    const [x,y] = lights[i]
    const lamp = i ? treeLamp : treeStar
    ctx.globalAlpha=.5+.49*Math.sin(time/450+i*2)
    ctx.drawImage(lamp,x*w-lamp.width/4,h/2+(y-.5)*artHeight-lamp.height/4,lamp.width/2,lamp.height/2)
  }
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  if(scene==='end' && time>fire){
    const side = Math.random() < .5 ? .14 : .86
    const altitude = portrait ? (Math.random() < .5 ? .075 : .43) : .12 + Math.random()*.3
    burst(side,altitude,Math.random()<.4)
    fire=time+850
  }
  ctx.font='16px serif'
  for(let i=sparks.length-1;i>=0;i--){
    const s=sparks[i]
    ctx.fillStyle=s.color
    ctx.globalAlpha=s.life
    if (portrait && scene==='end' && s.y>h*.13 && s.y<h*.36) ctx.globalAlpha*=.09
    if (scene==='end' && s.symbol==='✦') {
      ctx.beginPath()
      ctx.arc(s.x,s.y,1.8*s.life+.35,0,2*Math.PI)
      ctx.fill()
    } else {
      ctx.fillText(s.symbol,s.x,s.y)
    }
    s.x+=s.vx*step
    s.y+=s.vy*step
    s.vy+=.045*step
    s.life-=.021*step
    if(s.life<=0) sparks.splice(i,1)
  }
}
// Calcular el desenfoque una sola vez para cada tamaño de luz.
function makeLamp(size) {
  const surface = document.createElement('canvas')
  surface.width = surface.height = (size+32)*2
  const light = surface.getContext('2d')
  light.fillStyle='#fff4ac'
  light.shadowColor='#ffbe42'
  light.shadowBlur=20
  light.font=(size*2)+'px serif'
  light.textAlign='center'
  light.textBaseline='middle'
  light.fillText('✦',surface.width/2,surface.height/2)
  return surface
}
const treeLamp = makeLamp(15)
const treeStar = makeLamp(32)
document.addEventListener('visibilitychange',syncLandscape)
motionPreference.addEventListener('change', event => {
  reduced = event.matches
  if (reduced && words.classList.contains('revealing')) finishLetter()
  if (reduced) sparks.length = 0
  resize()
  syncLandscape()
  if (greetings[scene] && !dialogOpen()) scheduleMeteor()
})
syncLandscape()


// Bienvenida y despedida comparten el paisaje y la ilustración del zorrito.
const meteor = get('meteor')
let meteorTimer, messageTimer

function welcome() {
  stage.classList.add('sleeping')
  get('music').hidden = true
  sky.inert = landscape.inert = coffee.inert = true
  get('pet').setAttribute('aria-label','Despertar al zorrito sin música')
  get('gift').disabled = true
  if (scene !== 'welcome') show('welcome','begin')
}
function beginStory(withMusic) {
  if (scene !== 'welcome') return
  stage.classList.remove('sleeping')
  fox.classList.add('waking')
  setTimeout(() => fox.classList.remove('waking'), 1200)
  get('music').hidden = false
  sky.inert = landscape.inert = coffee.inert = false
  get('pet').setAttribute('aria-label','Acariciar al zorrito')
  get('gift').disabled = false
  show('start','openGift')
  if (withMusic) playSong(0)
}
get('begin').onclick = () => beginStory(true)
get('silent').onclick = () => beginStory(false)

function sayGoodbye() {
  clearWish()
  sparks.length = 0
  sky.inert = landscape.inert = coffee.inert = true
  get('pet').disabled = true
  fox.classList.add('waving')
  show('goodbye','returnSky')
}
get('returnSky').onclick = () => {
  fox.classList.remove('waving')
  get('pet').disabled = false
  sky.inert = landscape.inert = coffee.inert = false
  show('end','watch')
}

// El destello frena un momento para que sea fácil atraparlo en el celular.
function stopMeteor() {
  clearTimeout(meteorTimer)
  meteor.hidden = true
}
function scheduleMeteor(delay = 2400) {
  stopMeteor()
  meteorTimer = setTimeout(flyMeteor, delay)
}
function flyMeteor() {
  if (!greetings[scene] || fox.classList.contains('giving') || dialogOpen()) return
  clearTimeout(meteorTimer)
  meteor.hidden = false
  if (!reduced) meteorTimer = setTimeout(() => {
    if (document.activeElement !== meteor) scheduleMeteor(8000 + Math.random()*5500)
  }, 6500)
}
function clearStarMessage() {
  clearTimeout(messageTimer)
  get('wishMessage').hidden = true
  stage.classList.remove('wishing')
}
meteor.onclick = () => {
  clearNote()
  clearWish()
  const rect = meteor.getBoundingClientRect()
  burst((rect.x+rect.width/2)/w,(rect.y+rect.height/2)/h,true)
  scheduleMeteor(11500)
  stage.classList.add('wishing')
  get('wishMessage').hidden = false
  messageTimer = setTimeout(clearStarMessage, 7300)
}
meteor.onblur = () => {
  if (!meteor.hidden && !reduced) scheduleMeteor(9500)
}

// Cada cactus tiene su propio mensaje, que se puede cerrar con otro toque.
const cacti = document.querySelectorAll('.cactus')
function hug(button, open) {
  button.setAttribute('aria-expanded', String(open))
  get(button.getAttribute('aria-controls')).hidden = !open
}
for (const button of cacti) {
  button.onclick = () => hug(button, button.getAttribute('aria-expanded') !== 'true')
}
function resetSurprises() {
  stopMeteor()
  clearStarMessage()
  for (const button of cacti) hug(button,false)
}
welcome()
