// Keep the paragraph or frame under the reader's eyes when the line width changes.
// Safari also resizes the viewport for its toolbars, so height alone is not a turn.
(() => {
  const row = '.frame,.volume,main > .plate,main > p,main > blockquote'
  let width = document.documentElement.clientWidth
  let anchor, pending, settling
  function remember() {
    pending = 0
    if (settling || width !== document.documentElement.clientWidth) return
    if (scrollY < 8 || document.querySelector('.single')) {
      anchor = null
      return
    }
    const mid = innerHeight / 2
    for (const y of [mid, mid - 34, mid + 34]) {
      const node = document.elementFromPoint(innerWidth * .32, y)?.closest(row)
      if (!node) continue
      const box = node.getBoundingClientRect()
      anchor = { node, fraction: (mid - box.top) / box.height }
      return
    }
    anchor = null
  }
  function schedule() {
    if (!pending && !settling) pending = requestAnimationFrame(remember)
  }
  function realign() {
    const w = document.documentElement.clientWidth
    if (w === width) return
    width = w
    if (!anchor?.node.isConnected) return
    const saved = anchor
    const restore = () => {
      if (!settling || !saved.node.isConnected) return
      const box = saved.node.getBoundingClientRect()
      scrollBy(0, box.top + saved.fraction * box.height - innerHeight / 2)
    }
    clearTimeout(settling)
    settling = setTimeout(() => {
      restore()
      settling = 0
      schedule()
    }, 280)
    requestAnimationFrame(restore)
  }
  addEventListener('touchstart', () => {
    clearTimeout(settling)
    settling = 0
  }, {passive:true})
  addEventListener('scroll', schedule, {passive:true})
  addEventListener('resize', realign)
  addEventListener('pageshow', schedule)
  addEventListener('hashchange', schedule)
})()
