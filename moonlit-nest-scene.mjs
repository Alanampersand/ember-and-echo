const swatInterval = 60_000
const nextDragonKey = 'ember-and-echo:nest:next-dragon'

export const nestArtwork = `
  <div class="nest-scene">
    <img class="nest-illustration" src="assets/moonlit-nest.webp" loading="lazy" width="1200" height="640"
      alt="Ember and Echo sleep curled up on a mossy ledge above a moonlit lake.">
    <svg class="nest-motion" viewBox="0 0 1200 640" aria-hidden="true">
      <defs>
        <image id="nest-art" href="assets/moonlit-nest.webp" width="1200" height="640"/>
        <radialGradient id="nest-motion-edge">
          <stop offset=".54" stop-color="white"/>
          <stop offset="1" stop-color="white" stop-opacity="0"/>
        </radialGradient>
        <mask id="nest-cloud-mask" maskUnits="userSpaceOnUse" width="1200" height="640">
          <ellipse cx="274" cy="184" rx="184" ry="42" fill="url(#nest-motion-edge)"/>
          <ellipse cx="709" cy="224" rx="119" ry="30" fill="url(#nest-motion-edge)"/>
          <ellipse cx="1062" cy="235" rx="86" ry="34" fill="url(#nest-motion-edge)"/>
        </mask>
        <mask id="nest-water-mask" maskUnits="userSpaceOnUse" width="1200" height="640">
          <ellipse cx="143" cy="406" rx="113" ry="40" fill="url(#nest-motion-edge)"/>
          <ellipse cx="978" cy="436" rx="169" ry="73" fill="url(#nest-motion-edge)"/>
        </mask>
        <mask id="nest-ember-mask" maskUnits="userSpaceOnUse" width="1200" height="640">
          <ellipse cx="457" cy="344" rx="129" ry="105" fill="url(#nest-motion-edge)"/>
        </mask>
        <mask id="nest-echo-mask" maskUnits="userSpaceOnUse" width="1200" height="640">
          <ellipse cx="666" cy="374" rx="95" ry="76" fill="url(#nest-motion-edge)"/>
        </mask>
        <linearGradient id="nest-ember-tail" x2="0" y2="1">
          <stop stop-color="#965e64"/>
          <stop offset="1" stop-color="#6e4257"/>
        </linearGradient>
        <linearGradient id="nest-echo-tail" x2="0" y2="1">
          <stop stop-color="#7d9db8"/>
          <stop offset="1" stop-color="#464a68"/>
        </linearGradient>
        <linearGradient id="nest-tail-edge">
          <stop offset=".77" stop-color="white"/>
          <stop offset="1" stop-color="white" stop-opacity="0"/>
        </linearGradient>
        <mask id="nest-tail-mask" maskContentUnits="objectBoundingBox">
          <rect width="1" height="1" fill="url(#nest-tail-edge)"/>
        </mask>
        <g id="nest-fly" transform="scale(1.3)">
          <ellipse cx="-2" cy="-3" rx="3.5" ry="2.1" transform="rotate(38)" fill="#d9c9a8" stroke="#584758" stroke-width=".6"/>
          <ellipse cx="2" cy="-3" rx="3.5" ry="2.1" transform="rotate(-38)" fill="#eddec0" stroke="#584758" stroke-width=".6"/>
          <ellipse rx="2.4" ry="3.4" fill="#362d3f"/>
          <circle cy="-2.5" r="1.6" fill="#362d3f"/>
        </g>
      </defs>
      <g mask="url(#nest-cloud-mask)"><use class="nest-clouds" href="#nest-art"/></g>
      <g mask="url(#nest-water-mask)"><use class="nest-waves" href="#nest-art"/></g>
      <g mask="url(#nest-ember-mask)"><use class="nest-ember-breath" href="#nest-art"/></g>
      <g mask="url(#nest-echo-mask)"><use class="nest-echo-breath" href="#nest-art"/></g>
      <g class="nest-swat nest-swat-ember">
        <path class="nest-tail-bed" fill="#594748" d="M277 448 Q302 462 343 458 Q369 457 401 453 L411 470 Q347 483 300 470 Q281 464 277 455Z"/>
        <g class="nest-tail" mask="url(#nest-tail-mask)">
          <path fill="url(#nest-ember-tail)" stroke="#583849" stroke-width="3.5" stroke-linejoin="round"
            d="M407 454 Q331 466 276 447 Q292 468 335 474 Q369 478 407 469Z"/>
          <path d="M289 455 Q332 471 400 458" fill="none" stroke="#cb8890" stroke-width="2" stroke-linecap="round"/>
        </g>
        <g transform="translate(304 395)"><use class="nest-fly" href="#nest-fly"/></g>
      </g>
      <g class="nest-swat nest-swat-echo">
        <path class="nest-tail-bed" fill="#594748" d="M576 466 Q631 462 706 445 L718 465 Q637 485 584 472Z"/>
        <g class="nest-tail" mask="url(#nest-tail-mask)">
          <path fill="url(#nest-echo-tail)" stroke="#30364f" stroke-width="3.5" stroke-linejoin="round"
            d="M710 445 Q666 463 576 467 Q628 485 713 462Z"/>
          <path d="M596 468 Q655 469 704 452" fill="none" stroke="#95b7d0" stroke-width="2" stroke-linecap="round"/>
        </g>
        <g transform="translate(598 407)"><use class="nest-fly" href="#nest-fly"/></g>
      </g>
    </svg>
  </div>
`

export function createNestScene(scene) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  let nextDragon = 'ember'
  let swatTimer

  function swat() {
    try {
      const savedDragon = sessionStorage.getItem(nextDragonKey)
      if (savedDragon === 'ember' || savedDragon === 'echo') nextDragon = savedDragon
    } catch {
      // Keep alternating in this page if storage is unavailable.
    }

    scene.dataset.swat = nextDragon
    nextDragon = nextDragon === 'ember' ? 'echo' : 'ember'
    try {
      sessionStorage.setItem(nextDragonKey, nextDragon)
    } catch {
      // The in-memory turn still advances.
    }
    swatTimer = setTimeout(swat, swatInterval)
  }

  function resetMotion() {
    clearTimeout(swatTimer)
    delete scene.dataset.motion
    delete scene.dataset.swat
  }

  function syncMotion() {
    resetMotion()
    if (reducedMotion.matches) return
    scene.dataset.motion = ''
    swatTimer = setTimeout(swat, swatInterval)
  }

  scene.addEventListener('animationend', event => {
    if (event.animationName === 'nest-fly') delete scene.dataset.swat
  })

  return {
    start() {
      reducedMotion.addEventListener('change', syncMotion)
      window.addEventListener('pagehide', resetMotion)
      window.addEventListener('pageshow', syncMotion)
      syncMotion()
    },
    stop() {
      reducedMotion.removeEventListener('change', syncMotion)
      window.removeEventListener('pagehide', resetMotion)
      window.removeEventListener('pageshow', syncMotion)
      resetMotion()
    }
  }
}
