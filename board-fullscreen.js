'use strict';

// Only the outer box is measured. Corrections on its child never feed back
// into the next measurement, even when both WebKit and standard events fire.
function boardBounds(rect, viewport, full, screenSize) {
  const { width, height, offsetTop, scale } = viewport;
  if (scale !== 1 || !width || !height) return null;
  const screenMatches = full && Math.abs(screenSize.width - width) <= 1;
  // In fullscreen Safari moves its toolbars independently of the fullscreen
  // element. The visual viewport's transient offset is not a document scroll.
  const targetHeight = full
    ? Math.max(rect.height, height, screenMatches ? screenSize.height : 0)
    : height;
  const origin = full ? 0 : offsetTop;
  return {
    top: Math.round(origin - rect.top) || 0,
    height: Math.abs(rect.height - targetHeight) > 1 ? targetHeight : null,
  };
}

function installBoardFullscreen({ host, surface, menu, button }) {
  const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const visual = window.visualViewport;
  const help = 'このブラウザでは全画面に切り替えられません。ホーム画面からの起動をお試しください。';
  const debug = new URLSearchParams(location.search).has('debug')
    ? document.createElement('output')
    : null;
  if (debug) {
    debug.id = 'viewportDebug';
    surface.append(debug);
  }
  // Keep the transition visible in a screenshot taken after Safari settles.
  let samples = [];
  let frame = 0;
  let pending = [];
  function align() {
    frame = 0;
    const full = isFull();
    const rect = host.getBoundingClientRect();
    const view = {
      width: window.innerWidth,
      height: window.innerHeight,
      offsetTop: visual?.offsetTop || 0,
      scale: visual?.scale ?? 1,
    };
    const bounds = boardBounds(rect, view, full, window.screen);
    if (!bounds) return;
    surface.style.top = bounds.top + 'px';
    surface.style.height = bounds.height === null ? '' : bounds.height + 'px';
    if (debug) {
      const card = surface.querySelector('article').getBoundingClientRect();
      const sample = [view.height, view.offsetTop, rect.top, card.top, view.height - card.bottom]
        .map(Math.round)
        .join('/');
      if (samples[samples.length - 1] !== sample) {
        samples.push(sample);
        if (samples.length > 5) samples.splice(1, 1);
      }
      debug.textContent =
        [
          full ? 'v22 FULL' : 'v22 WINDOW',
          view.width + '×' + view.height,
          'screen ' + screen.width + '×' + screen.height,
          'visual ' + visual?.height + ' @' + view.offsetTop,
          'scroll ' + window.scrollY,
          'host ' + rect.top + '/' + rect.height,
          'surface ' + surface.getBoundingClientRect().top + '/' + surface.clientHeight,
        ].join(' | ') +
        '\nH/offset/host/top/bottom  ' +
        samples.join(' → ');
    }
  }
  function queueAlign() {
    if (!frame) frame = requestAnimationFrame(align);
  }
  function settle() {
    if (host.classList.contains('is-full') !== isFull()) samples = [];
    host.classList.toggle('is-full', isFull());
    button.textContent = isFull() ? '全画面を終了' : '全画面表示';
    pending.forEach(clearTimeout);
    function restore() {
      if ((visual?.scale ?? 1) === 1) {
        if (window.scrollY || window.scrollX) window.scrollTo(0, 0);
        for (const el of [document.documentElement, document.body, host, surface]) {
          if (el.scrollTop) el.scrollTop = 0;
        }
      }
      queueAlign();
    }
    restore();
    // Safari can finish moving its toolbars after fullscreenchange.
    pending = [100, 350, 750, 1250].map((ms) => setTimeout(restore, ms));
  }
  button.onclick = async () => {
    const leaving = isFull();
    const target = leaving ? document : host;
    const method = leaving
      ? document.exitFullscreen || document.webkitExitFullscreen
      : target.requestFullscreen || target.webkitRequestFullscreen;
    if (!method) {
      alert(help);
      return;
    }
    button.blur();
    menu.hidden = true;
    try {
      if (!leaving && target.requestFullscreen)
        await target.requestFullscreen({ navigationUI: 'hide' });
      else await method.call(target);
    } catch {
      menu.hidden = false;
      alert(leaving ? '全画面表示を終了できませんでした。' : help);
    } finally {
      settle();
    }
  };
  for (const event of ['fullscreenchange', 'webkitfullscreenchange'])
    document.addEventListener(event, settle);
  for (const event of ['pageshow', 'orientationchange']) window.addEventListener(event, settle);
  window.addEventListener('resize', queueAlign);
  window.addEventListener('scroll', queueAlign);
  visual?.addEventListener('resize', queueAlign);
  visual?.addEventListener('scroll', queueAlign);
  new ResizeObserver(queueAlign).observe(host);
  settle();
}
if (typeof module !== 'undefined') module.exports = boardBounds;
