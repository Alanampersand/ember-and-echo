const swatInterval = 60_000
const nextDragonKey = 'ember-and-echo:nest:next-dragon'
const echoTailRest = 'M672 426C672 447 639 460 609 457C588 455 570 443 566 427C557 438 567 458 590 468C615 480 646 471 678 447'

export const nestArtwork = `
  <div class="nest-scene">
    <svg class="nest-illustration" viewBox="0 0 1200 640" role="img" aria-labelledby="nest-art-title">
      <title id="nest-art-title">Echo sleeps tucked under Ember’s wing on a mossy ledge above a moonlit lake.</title>
      <defs>
        <image id="nest-landscape" href="assets/moonlit-nest-background.webp" width="1200" height="640"/>
        <clipPath id="nest-cloud-sky">
          <path d="M85 167H825V209H103L85 167Z"/>
        </clipPath>
        <linearGradient id="nest-ember" x2="0" y2="1">
          <stop stop-color="#be7e76"/>
          <stop offset="1" stop-color="#704256"/>
        </linearGradient>
        <linearGradient id="nest-wing" x2=".16" y2="1">
          <stop stop-color="#b87481"/>
          <stop offset="1" stop-color="#754f6b"/>
        </linearGradient>
        <linearGradient id="nest-echo" x2="0" y2="1">
          <stop stop-color="#83a8bd"/>
          <stop offset="1" stop-color="#4c5471"/>
        </linearGradient>
        <linearGradient id="nest-echo-tail" href="#nest-echo" gradientUnits="userSpaceOnUse" y1="338" y2="465"/>
        <g id="nest-star">
          <path d="M0-7Q1-1 7 0Q1 1 0 7Q-1 1-7 0Q-1-1 0-7Z" fill="#f8debc"/>
        </g>
        <g id="nest-fly" transform="scale(1.3)">
          <ellipse cx="-2" cy="-3" rx="3.5" ry="2.1" transform="rotate(38)" fill="#d9c9a8" stroke="#584758" stroke-width=".6"/>
          <ellipse cx="2" cy="-3" rx="3.5" ry="2.1" transform="rotate(-38)" fill="#eddec0" stroke="#584758" stroke-width=".6"/>
          <ellipse rx="2.4" ry="3.4" fill="#362d3f"/>
          <circle cy="-2.5" r="1.6" fill="#362d3f"/>
        </g>
      </defs>

      <use href="#nest-landscape"/>
      <g clip-path="url(#nest-cloud-sky)">
        <g class="nest-clouds" fill="#625573">
          <path d="M48 180C126 186 189 176 258 171 334 164 411 170 467 181 368 177 309 180 243 188 162 198 105 206 48 193Z" opacity=".76"/>
          <path d="M581 188C627 181 678 177 721 179 751 180 779 183 797 186 753 184 725 185 683 189 646 193 611 193 581 188Z" opacity=".43"/>
        </g>
      </g>
      <g class="nest-ambient" fill="none" stroke="#ecd4da" stroke-width="2" stroke-linecap="round">
        <path class="nest-waves" d="M79 404h61m-33 16h87m676-36h55m-89 14h106m-45 26h128m-84 34h74m-29 35h60"/>
      </g>
      <g class="nest-ambient">
        <g transform="translate(369 79)"><use class="nest-star" href="#nest-star"/></g>
        <g transform="translate(696 112) scale(.73)"><use class="nest-star" href="#nest-star"/></g>
        <g transform="translate(1055 50) scale(.86)"><use class="nest-star" href="#nest-star"/></g>
      </g>

      <path fill="#51434a" d="M263 454C281 420 682 414 747 453 781 479 603 484 513 484S233 480 263 454Z"/>
      <g stroke="#54394b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
        <g class="nest-ember-breath">
          <path fill="#9d6269" d="M322 366 339 343 338 309 369 321 373 282 399 299 418 261 438 286 467 268 471 289 510 286 486 332Z"/>
          <path fill="url(#nest-ember)" d="M269 421C270 389 292 365 321 357 343 349 355 307 411 293 474 277 523 299 550 327 576 354 590 386 570 422 548 457 466 463 381 463 321 463 270 453 269 421Z"/>
        </g>
        <path fill="#bf8277" d="M442 442C444 420 470 410 485 418 494 422 499 432 497 439 481 444 452 450 442 442Z"/>
        <g class="nest-ember-tail">
          <path fill="url(#nest-ember)" d="M516 434C469 444 360 476 270 443 285 479 385 488 472 465 495 459 510 449 516 434Z"/>
          <path fill="none" stroke="#d09190" stroke-width="2.5" d="M287 456C331 473 424 463 478 445"/>
        </g>
        <path fill="#efb986" d="M294 390Q285 363 313 335Q313 359 329 375Z"/>
        <path fill="#b77976" d="M348 382C343 361 357 345 381 339C373 354 378 370 362 388Z"/>
        <path fill="#e6a491" stroke="none" d="M352 377Q353 358 373 347Q368 353 368 362Q365 372 356 380Z"/>
        <path class="nest-ember-head" fill="url(#nest-ember)" d="M258 426Q257 415 288 407Q276 399 297 381C317 363 351 367 373 387 391 403 398 428 380 446 361 464 291 464 270 448Q258 440 258 426Z"/>
        <path fill="#db9688" stroke="none" d="M261 432Q291 428 317 441Q327 447 323 452Q282 453 269 444Z"/>
        <path fill="none" stroke-width="3" d="M273 430l3 1m-8 11q10 4 23 3m21-34q12 14 25 0"/>
        <path fill="none" stroke="#d99d8f" stroke-width="2" d="M300 390q15-13 34-12m7 0 7 2"/>
      </g>

      <g stroke="#34384f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
        <g class="nest-echo-breath">
          <path fill="#68829e" d="M519 401 510 366 530 372 528 343 550 357 581 329 597 345 619 337 621 358Z"/>
          <path class="nest-echo-body" fill="url(#nest-echo)" d="M503 432C517 404 528 369 567 350 611 327 657 340 682 374 697 396 707 432 675 450 631 475 527 470 503 432Z"/>
          <path fill="#637893" d="M548 407Q563 369 597 354Q639 335 668 362Q636 359 626 393Q606 379 597 410Q579 401 566 419Z"/>
          <path fill="none" stroke="#95aec5" stroke-width="2" d="M561 405Q597 362 653 359Q618 369 601 392"/>
        </g>
        <path fill="#a7b6cf" d="M479 414Q469 403 470 383Q488 384 498 405ZM497 408Q499 393 511 381Q524 392 527 411Z"/>
        <path fill="url(#nest-echo)" d="M457 429Q462 422 476 422C490 402 518 398 535 412 555 427 555 449 537 457 519 465 470 459 460 447Q453 439 457 429Z"/>
        <path fill="#9abacc" stroke="none" d="M458 437Q474 434 485 444L483 455Q465 451 461 446Z"/>
        <path fill="none" stroke-width="3" d="M467 434l3 1m-10 10q7 5 18 5m14-18q9 10 20 2"/>
        <path fill="none" stroke="#adc5d3" stroke-width="2" d="M482 419q13-11 27-10"/>
      </g>

      <g class="nest-ember-breath" stroke-linecap="round" stroke-linejoin="round">
        <path fill="url(#nest-wing)" stroke="#54394b" stroke-width="4"
          d="M374 379C385 342 424 305 470 296 535 284 606 308 667 300
             647 319 644 334 662 354 640 349 619 360 626 380 601 371 585 381 587 400
             564 391 545 400 545 418C513 403 480 391 447 391 418 390 393 386 374 379Z"/>
        <path fill="none" stroke="#db9a9e" stroke-width="2.6" opacity=".65"
          d="M387 370Q426 318 469 308C526 295 594 318 654 307
             M469 308Q559 308 650 345M469 308Q549 320 615 372
             M469 308Q528 330 576 391M469 308Q510 343 535 407"/>
      </g>

      <g stroke="#34384f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
        <path class="nest-echo-tail" fill="url(#nest-echo-tail)" d="${echoTailRest}" style="--echo-tail-rest: path('${echoTailRest}')"/>
        <path fill="none" stroke="#94b8ce" stroke-width="2.5" d="M592 463Q627 475 661 453"/>
      </g>

      <g fill="none" stroke="#adaf94" stroke-width="2.5" stroke-linecap="round">
        <path class="nest-grass" d="M96 513l-4-16m33 15-8-12m16 6q11-16 20-38m-11 22-8-14m10 12 21-14"/>
        <path class="nest-grass nest-grass-small" d="M171 495l11-19m-5 9 16-5"/>
      </g>
      <g class="nest-swat nest-swat-ember" transform="translate(303 409)"><use class="nest-fly" href="#nest-fly"/></g>
      <g class="nest-swat nest-swat-echo" transform="translate(562 414)"><use class="nest-fly" href="#nest-fly"/></g>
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
