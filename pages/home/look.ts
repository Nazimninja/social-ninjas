/* The ninja's head follows the cursor or a finger while he waits, in the film and also in the still picture (Low Power Mode). The film is laid over a ball the size of his head and
   the ball is turned a little. Only a small square around the head is drawn, with soft edges. No WebGL: he just breathes. */

/* middle and half size of his head in the breathing film (wide picture), as parts of the picture */
export const HEAD = { x: .698, y: .447, rx: .114, ry: .163 };
/* the same in the tall picture */
const HEAD_TALL = { x: .4925, y: .632, rx: .198, ry: .099 };
type Pic = HTMLVideoElement | HTMLImageElement;
const PAD = 1.12;

const VERT = 'attribute vec2 a;varying vec2 q;void main(){q=a;gl_Position=vec4(a,0.,1.);}';
const FRAG = `precision highp float;varying vec2 q;uniform sampler2D t;uniform vec2 c,r,d;
void main(){vec2 p=vec2(q.x,-q.y)*${PAD.toFixed(2)};float k=max(0.,1.-dot(p,p));vec2 s=p-d*k*(1.+.35*k);
gl_FragColor=vec4(texture2D(t,c+s*r).rgb,1.)*smoothstep(0.,.10,k);}`;

export function startLook(canvas: HTMLCanvasElement, area: HTMLElement, film: () => Pic | null, signal: AbortSignal, tall = false) {
  const HEAD_ = tall ? HEAD_TALL : HEAD;
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl) return { on: (_: boolean) => {} };
  const add = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram()!; gl.attachShader(prog, add(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, add(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'a'), 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const at = (n: string) => gl.getUniformLocation(prog, n);
  gl.uniform2f(at('c'), HEAD_.x, HEAD_.y); gl.uniform2f(at('r'), HEAD_.rx, HEAD_.ry);
  const turn = at('d');
  Object.assign(canvas.style, { left: `${(HEAD_.x - HEAD_.rx * PAD) * 100}%`, top: `${(HEAD_.y - HEAD_.ry * PAD) * 100}%`, width: `${HEAD_.rx * PAD * 200}%`, height: `${HEAD_.ry * PAD * 200}%` });

  let on = false, raf = 0, x = 0, y = 0, tx = 0, ty = 0, seen = 0;
  const toward = (e: PointerEvent) => {
    const b = area.querySelector('.stage')!.getBoundingClientRect(), dx = (e.clientX - b.left) / b.width - HEAD_.x, dy = (e.clientY - b.top) / b.height - HEAD_.y;
    tx = Math.max(-1, Math.min(1, dx / .42)) * .33; ty = Math.max(-1, Math.min(1, dy / .5)) * .20;
  };
  for (const n of ['pointermove', 'pointerdown'] as const) area.addEventListener(n, toward, { signal, passive: true });
  area.addEventListener('pointerleave', () => { tx = ty = 0; }, { signal });
  /* a finger: he looks where it is, and a moment later at you again */
  let back = 0;
  const away = (e: PointerEvent) => { if (e.pointerType === 'touch') { clearTimeout(back); back = window.setTimeout(() => { tx = ty = 0; }, 1400); } };
  for (const n of ['pointerup', 'pointercancel'] as const) area.addEventListener(n, away, { signal, passive: true });

  const draw = (now: number) => {
    raf = requestAnimationFrame(draw);
    const v = film(), dt = Math.min(50, now - seen); seen = now;
    if (!v || !(v instanceof HTMLVideoElement ? v.readyState >= 2 : v.complete && v.naturalWidth)) return;
    const vw = v instanceof HTMLVideoElement ? v.videoWidth : v.naturalWidth, vh = v instanceof HTMLVideoElement ? v.videoHeight : v.naturalHeight;
    const k = 1 - Math.exp(-dt / 130); x += ((on ? tx : 0) - x) * k; y += ((on ? ty : 0) - y) * k;
    const still = Math.abs(x) + Math.abs(y) < .002;
    if (still) { x = on ? x : 0; canvas.style.visibility = 'hidden'; if (!on) { cancelAnimationFrame(raf); raf = 0; } return; }
    const W = Math.round(vw * HEAD_.rx * PAD * 2), H = Math.round(vh * HEAD_.ry * PAD * 2);
    if (canvas.width !== W) { canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H); }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, v);
    gl.uniform2f(turn, x, y); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    canvas.style.visibility = 'visible';
  };
  signal.addEventListener('abort', () => { cancelAnimationFrame(raf); });
  return { on: (o: boolean) => { on = o; if (o && !raf) { seen = performance.now(); raf = requestAnimationFrame(draw); } if (!o) { x = y = 0; canvas.style.visibility = 'hidden'; } } };
}
