// The boring page (boring/index.html): its text and pictures need no script. This adds what does: a picture opens
// large over the page, and where the browser has WebGPU the boxes hold River's models to turn (box.ts, fetched only then).
const big = document.body.appendChild(document.createElement('dialog')), img = big.appendChild(new Image())
big.onclick = () => big.close()
for (const a of document.querySelectorAll<HTMLAnchorElement>('a.pic'))
  a.onclick = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return // (a new tab, as asked)
    e.preventDefault()
    ;(img.src = a.href), (img.alt = a.querySelector('img')!.alt)
    big.showModal()
  }
if (navigator.gpu) import('./box').then((m) => m.boxes(document.querySelectorAll<HTMLElement>('.box')))
