import { useEffect, useRef } from 'react'

// Draw in a common landscape coordinate system so the field keeps its horizon
// on small phones as well as wide screens.
function drawField(ctx, width, height, progress, breeze) {
  const w = 1200
  const h = 650
  ctx.save()
  ctx.scale(width / w, height / h)
  ctx.clearRect(0, 0, w, h)
  function shape(color, trace) {
    ctx.beginPath()
    trace()
    ctx.closePath()
    ctx.fillStyle = color
    ctx.fill()
  }
  function line(color, weight, trace) {
    ctx.beginPath()
    trace()
    ctx.strokeStyle = color
    ctx.lineWidth = weight
    ctx.lineCap = 'round'
    ctx.stroke()
  }
  function oval(x, y, rx, ry, color, rotation = 0) {
    shape(color, () => ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2))
  }
  function cloud(x, y, size) {
    ctx.save()
    ctx.translate(x + progress * 38 + breeze * 4, y)
    ctx.scale(size, size)
    shape('#e8b18d', () => {
      ctx.moveTo(0, 29)
      ctx.bezierCurveTo(9, 26, 8, 9, 27, 14)
      ctx.bezierCurveTo(44, 21, 44, -12, 66, 1)
      ctx.bezierCurveTo(78, 14, 84, 6, 95, 12)
      ctx.quadraticCurveTo(114, 12, 119, 29)
    })
    ctx.restore()
  }
  const narrow = width < 760
  cloud(narrow ? 183 : 76, 154, 1.1)
  cloud(833, 86, .83)
  cloud(1010, 230, .6)
  oval(narrow ? 894 : 965, 110, 34 * (height / h) / (width / w), 34, '#efac48')
  // Each ridge has its own scroll speed.
  ctx.save()
  ctx.translate(0, progress * 37)
  shape('#afba94', () => {
    ctx.moveTo(0, 452)
    ctx.bezierCurveTo(160, 405, 251, 534, 468, 542)
    ctx.bezierCurveTo(784, 581, 915, 431, 1200, 455)
    ctx.lineTo(1200, 680); ctx.lineTo(0, 680)
  })
  shape('#619e90', () => {
    ctx.moveTo(0, 505)
    ctx.bezierCurveTo(230, 488, 337, 598, 602, 571)
    ctx.bezierCurveTo(871, 535, 965, 479, 1200, 484)
    ctx.lineTo(1200, 680); ctx.lineTo(0, 680)
  })
  ctx.restore()
  ctx.save()
  ctx.translate(0, progress * 12)
  shape('#d88c63', () => {
    ctx.moveTo(0, 470)
    ctx.bezierCurveTo(184, 452, 310, 584, 586, 607)
    ctx.bezierCurveTo(841, 622, 953, 511, 1200, 504)
    ctx.lineTo(1200, 680); ctx.lineTo(0, 680)
  })
  for (let i = 0; i < 9; i++) {
    line('#ac634d', 2, () => {
      ctx.moveTo(-50, 481+i*12)
      ctx.bezierCurveTo(162, 459+i*15, 312, 603+i*14, 567, 626+i*10)
    })
  }
  shape('#224e4c', () => {
    ctx.moveTo(0, 623)
    ctx.bezierCurveTo(240, 594, 345, 688, 676, 616)
    ctx.bezierCurveTo(934, 571, 1044, 450, 1200, 467)
    ctx.lineTo(1200, 690); ctx.lineTo(0, 690)
  })
  for (let i = 0; i < 11; i++) {
    line('#689581', 1.8, () => {
      ctx.moveTo(630+i*45, 664)
      ctx.bezierCurveTo(802+i*38, 592, 1001+i*18, 494, 1225, 476+i*10)
    })
  }
  function leaf(x,y,size,angle,color) {
    ctx.save(); ctx.translate(x,y); ctx.rotate(angle)
    shape(color, () => {
      ctx.moveTo(0,0)
      ctx.quadraticCurveTo(-size*.31, -size*.62, 0, -size)
      ctx.quadraticCurveTo(size*.35, -size*.42, 0, 0)
    })
    line('#234c49',1,()=>{ctx.moveTo(0,-2);ctx.quadraticCurveTo(2,-size*.4,0,-size*.85)})
    ctx.restore()
  }
  function sprig(x,y,size,lean,flower,growth=1) {
    ctx.save(); ctx.translate(x + (narrow ? (x < 600 ? 146 : -156) : 0),y); ctx.scale(narrow ? 1.45 : 1,1); ctx.rotate(lean + breeze*.016)
    ctx.scale(size*growth,size*growth)
    line('#24584f',3,()=>{ctx.moveTo(0,0);ctx.quadraticCurveTo(-9,-48,0,-104)})
    for(let i=0;i<5;i++) {
      leaf(-3,-12-i*16,36-i*3,(i%2?1:-1)*(.84+i*.05),i%2?'#299b86':'#4b8162')
    }
    if(flower) {
      for(let i=0;i<8;i++) {
        const a=i*Math.PI/4
        oval(Math.cos(a)*9,-107+Math.sin(a)*9,8,4,flower,a)
      }
      oval(0,-107,5,5,'#6e4735')
    }
    ctx.restore()
  }
  sprig(28,478,1.38,-.24,'#e68443')
  sprig(62,474,.76,.18,'#eeb951')
  sprig(96,478,1.05,-.15,'#e7a7a4')
  sprig(140,489,.68,.3,null)
  sprig(1018,523,1.12,-.23,'#ecb158',.62+progress*.6)
  sprig(1071,504,1.1,.32,'#e5a1a2')
  sprig(1120,479,1.5,-.19,'#ee8a49')
  sprig(1173,474,.94,.38,'#eeb951')
  ctx.restore()
  ctx.restore()
}

export default function FieldScene() {
  const canvas = useRef(null)
  useEffect(() => {
    const target = canvas.current
    const ctx = target.getContext('2d')
    if (!ctx) return
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    let raf = 0, active = true
    const start = performance.now()
    function paint(now) {
      raf = 0
      if (!active) return
      const rect = target.getBoundingClientRect()
      const ratio = Math.min(devicePixelRatio || 1, 2)
      const width = Math.round(rect.width * ratio), height = Math.round(rect.height * ratio)
      if (!width || !height) return
      if (target.width !== width || target.height !== height) {
        target.width = width; target.height = height
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      const p = media.matches ? 0 : Math.min(1, Math.max(0,-rect.top / rect.height))
      const time = Math.min(1,(now-start)/3600)
      drawField(ctx, rect.width, rect.height, p, media.matches ? 0 : Math.sin(time*Math.PI*2))
      if (!media.matches && time < 1) schedule()
    }
    function schedule() { if (active && !raf) raf = requestAnimationFrame(paint) }
    const resize = new ResizeObserver(schedule)
    resize.observe(target)
    const visibility = new IntersectionObserver(([entry]) => { active = entry.isIntersecting; schedule() })
    visibility.observe(target)
    window.addEventListener('scroll',schedule,{passive:true})
    media.addEventListener('change',schedule)
    schedule()
    return () => {
      cancelAnimationFrame(raf); resize.disconnect(); visibility.disconnect()
      window.removeEventListener('scroll',schedule); media.removeEventListener('change',schedule)
    }
  }, [])
  return <canvas className="field-scene" ref={canvas} aria-hidden="true" />
}