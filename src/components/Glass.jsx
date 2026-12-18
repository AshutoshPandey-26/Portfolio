import { useEffect, useRef } from 'react'

// Refract the highlights inside the letter contours. The underlying image is
// also the instant first paint on low-power devices and before WebGL starts.
const vertex = `#version 300 es
out vec2 uv;
void main(){
  vec2 pos=vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  uv=vec2(pos.x, 1.0-pos.y);
  gl_Position=vec4(pos*2.0-1.0,0.,1.);
}`

const fragment = `#version 300 es
precision highp float;
uniform sampler2D art;
uniform vec2 pointer;
uniform float time;
uniform float force;
in vec2 uv;
out vec4 color;
void main(){
  vec2 scale=vec2(4.1,1.);
  vec2 v=(uv-pointer)*scale;
  float r=length(v);
  float falloff=exp(-2.9*r*r)*force;
  float ripple=sin(23.*r-time*7.)*.023+sin(13.*r-time*4.)*.024;
  vec2 drift=vec2(cos(uv.y*10.+time*3.),sin(uv.x*17.+time*3.));
  vec2 shift=(v/(r+.01)*ripple+drift*.033)*falloff/scale;
  vec4 base=texture(art,uv);
  vec4 sampleColor=texture(art,uv+shift);
  vec3 prism=vec3(texture(art,uv+1.17*shift).r,sampleColor.g,texture(art,uv+.83*shift).b);
  float glow=pow(.5+.5*cos(23.*r-time*7.+1.6),8.)*.38*falloff;
  color=vec4(mix(base.rgb,prism,sampleColor.a)+vec3(.74,.88,1.)*glow,base.a);
}`

function enableGlass(canvas, image) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: false, antialias: false })
  if (!gl) return
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return
  }
  gl.useProgram(program)
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
  gl.generateMipmap(gl.TEXTURE_2D)
  const pointer = gl.getUniformLocation(program, 'pointer')
  const time = gl.getUniformLocation(program, 'time')
  const force = gl.getUniformLocation(program, 'force')
  let frame,
    x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    wet = 0,
    target = 0
  function draw(now) {
    wet += (target - wet) * 0.13
    x += (tx - x) * 0.16
    y += (ty - y) * 0.16
    gl.uniform1f(force, wet)
    gl.uniform2f(pointer, x, y)
    gl.uniform1f(time, now * 0.001)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    if (wet < 0.004 && !target) {
      frame = null
      canvas.style.opacity = '0'
    } else {
      canvas.style.opacity = '1'
      frame = requestAnimationFrame(draw)
    }
  }
  function move(e) {
    const rect = canvas.getBoundingClientRect()
    tx = (e.clientX - rect.left) / rect.width
    ty = (e.clientY - rect.top) / rect.height
    if (!frame) {
      x = tx
      y = ty
      frame = requestAnimationFrame(draw)
    }
    target = 1
  }
  function stop() {
    target = 0
  }
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerdown', move)
  canvas.addEventListener('pointerleave', stop)
  canvas.addEventListener('pointercancel', stop)
  return () => {
    cancelAnimationFrame(frame)
    gl.deleteTexture(texture)
    gl.deleteProgram(program)
    canvas.removeEventListener('pointermove', move)
    canvas.removeEventListener('pointerdown', move)
    canvas.removeEventListener('pointerleave', stop)
    canvas.removeEventListener('pointercancel', stop)
  }
}

export function Glass({ simple }) {
  const art = useRef(null)
  const canvas = useRef(null)
  useEffect(() => {
    if (simple) return
    const img = art.current
    let dispose
    function init() {
      dispose = enableGlass(canvas.current, img)
    }
    if (img.complete && img.naturalWidth) init()
    else img.addEventListener('load', init, { once: true })
    return () => {
      img.removeEventListener('load', init)
      dispose?.()
    }
  }, [simple])
  return (
    <h1 className="word">
      <img src="/word.webp" alt="Ashuu" ref={art} width="2886" height="704" fetchPriority="high" />
      {!simple && <canvas aria-hidden="true" ref={canvas} width="1680" height="410" />}
      <i className="spark" />
      <i className="spark" />
    </h1>
  )
}
