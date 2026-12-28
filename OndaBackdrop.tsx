import { useEffect, useRef, useState } from 'react';

const VERTEX = `attribute vec2 position;
void main() { gl_Position = vec4(position, 0., 1.); }`;

const FRAGMENT = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 resolution;
uniform vec2 pointer;
uniform float time;
uniform float twist;
uniform float tone;
uniform float light;
uniform float pulse;
uniform vec2 pulseAt;
uniform vec4 ring0;
uniform vec4 ring1;
uniform vec4 ring2;
mat2 rotate(float a) { float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
float shape(vec3 p, float phase) {
  p.xy=rotate(-.46+pointer.x*.45+twist*.55+phase)*p.xy;
  p.yz=rotate(.53+pointer.y*.5-twist*.3+phase*.5)*p.yz;
  p.xz=rotate(.22+sin(time*.19+phase)*.2)*p.xz;
  float angle=atan(p.y,p.x);
  float radius=.87+.06*sin(angle*3.+time*.5);
  vec2 q=vec2(length(p.xy)-radius,p.z);
  q=rotate(angle*1.5+time*.22+twist)*q;
  return length(q*vec2(1.,1.14))-.255-.012*sin(angle*52.+q.x*9.);
}
vec3 paint(vec3 back, vec2 uv, vec4 ring, float phase) {
  if(ring.w<.01 || ring.z<.01) return back;
  vec2 local=(uv-ring.xy)/ring.z;
  float reach=length(local);
  vec3 glow=mix(vec3(.45,.2,.85),vec3(.2,.5,.85),tone);
  back+=glow*.2*ring.w*light*exp(-reach*reach*1.6);
  if(reach>1.02) return back;
  vec3 origin=vec3(0.,0.,3.65);
  vec3 ray=normalize(vec3(local,-2.6));
  float travel=1.8;
  vec3 p=origin;
  bool hit=false;
  for(int i=0;i<42;i++) {
    p=origin+ray*travel;
    float stepSize=shape(p,phase);
    if(stepSize<.004) { hit=true; break; }
    travel+=stepSize*.8;
    if(travel>5.6) break;
  }
  if(!hit) return back;
  vec2 e=vec2(.008,0.);
  vec3 normal=normalize(vec3(shape(p+e.xyy,phase)-shape(p-e.xyy,phase),shape(p+e.yxy,phase)-shape(p-e.yxy,phase),shape(p+e.yyx,phase)-shape(p-e.yyx,phase)));
  vec3 view=-ray;
  vec3 reflected=reflect(ray,normal);
  vec3 sun=normalize(vec3(-2.+pointer.x*3.,3.+pointer.y*2.,4.));
  float diffuse=max(dot(normal,sun),0.);
  float fresnel=pow(1.-max(dot(normal,view),0.),2.6);
  float stripe=pow(.5+.5*sin(reflected.y*12.+reflected.x*5.+time*.6+twist*3.),12.);
  float specular=pow(max(dot(reflect(-sun,normal),view),0.),48.);
  vec3 violet=mix(vec3(.36,.11,.8),vec3(.1,.3,.8),tone);
  vec3 base=mix(violet,vec3(.7,.45,1.),diffuse*.78);
  base=mix(base,mix(vec3(.5,.86,1.),vec3(1.,.55,.9),tone),smoothstep(-.2,.9,reflected.y)*.7);
  vec3 color=base*(.3+diffuse*.6)+stripe*vec3(.55,.42,.85)+specular*.9+fresnel*vec3(.35,.24,.66);
  return mix(back,color,ring.w*light);
}
float stars(vec2 uv, float size, float drift) {
  vec2 grid=(uv+vec2(pointer.x*.05,drift))*size;
  vec2 cell=floor(grid);
  float seed=fract(sin(dot(cell,vec2(127.1,311.7)))*43758.5453);
  vec2 spot=fract(grid)-.5-(vec2(fract(seed*17.),fract(seed*31.))-.5)*.7;
  return step(.82,seed)*smoothstep(.07,0.,length(spot))*(.55+.45*sin(time*1.4+seed*40.));
}
void main() {
  vec2 uv=(gl_FragCoord.xy*2.-resolution)/min(resolution.x,resolution.y);
  float height=gl_FragCoord.y/resolution.y;
  vec3 color=mix(vec3(.07,.08,.2),vec3(.13,.08,.3),height);
  color+=vec3(.17,.07,.32)*exp(-length(uv-vec2(sin(time*.11)*.8,.7))*1.3);
  color+=vec3(.04,.13,.24)*exp(-length(uv+vec2(cos(time*.09)*.8,1.1))*1.2);
  color+=vec3(.75,.7,1.)*(stars(uv,7.,twist*.12)+stars(uv,13.,twist*.3)*.6);
  color=paint(color,uv,ring1,2.1);
  color=paint(color,uv,ring2,4.2);
  color=paint(color,uv,ring0,0.);
  float wave=length(uv-pulseAt)-(1.-pulse)*1.6;
  color+=vec3(.6,.45,1.)*pulse*exp(-wave*wave*90.)*.55;
  gl_FragColor=vec4(color,1.);
}`;

type Ring = [number, number, number, number]; // x, y, size, presence
type Scene = { rings: [Ring, Ring, Ring]; twist: number; tone: number; light: number };

/** One scene per page chapter: hero, introduction, catalogue, steps, closing. */
function scenes(tall: boolean, h: number, w: number): Scene[] {
  const low = -h * .67;
  return [
    { twist: 0, tone: 0, light: 1, rings: tall ? [[0, low, .92, 1], [-.9, low, 0, 0], [.9, low, 0, 0]] : [[w * .48, -.04, 1.05, 1], [w * .48, 0, 0, 0], [w * .48, 0, 0, 0]] },
    { twist: 2.4, tone: .25, light: .5, rings: tall ? [[.15, -.1, 2.7, 1], [-1, h * .7, 0, 0], [1, -h * .7, 0, 0]] : [[.2, 0, 2.4, 1], [-1.4, 0, 0, 0], [1.4, 0, 0, 0]] },
    { twist: 4.4, tone: .9, light: .55, rings: tall ? [[.75, h * .6, .7, 1], [-.8, 0, .55, 1], [.6, -h * .65, .65, 1]] : [[w * .8, .55, .65, 1], [-w * .82, -.2, .55, 1], [w * .7, -.65, .4, 1]] },
    { twist: 6.6, tone: .45, light: .75, rings: tall ? [[0, h * .55, .72, 1], [0, 0, .72, 1], [0, -h * .55, .72, 1]] : [[0, -.2, .72, 1], [-w * .6, -.2, .72, 1], [w * .6, -.2, .72, 1]] },
    { twist: 9, tone: 0, light: .85, rings: tall ? [[0, 0, 1.5, 1], [0, 0, .2, 0], [0, 0, .2, 0]] : [[w * .4, 0, 1.6, 1], [w * .4, 0, .2, 0], [w * .4, 0, .2, 0]] },
  ];
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Full-screen background that follows scrolling and touch. Decorative only. */
export function OndaBackdrop({ animated }: { animated: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [renderer, setRenderer] = useState('fallback');
  const moving = useRef(animated);
  const wake = useRef<() => void>(() => {});

  useEffect(() => { moving.current = animated; wake.current(); }, [animated]);

  useEffect(() => {
    const surface = canvas.current;
    if (!surface) return;
    let gl: WebGLRenderingContext | null = null;
    try { gl = surface.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }); } catch { /* Still image remains. */ }
    if (!gl || !gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT)?.precision) return;
    const context = gl;
    const program = context.createProgram();
    if (!program) return;
    for (const [type, source] of [[context.VERTEX_SHADER, VERTEX], [context.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = context.createShader(type);
      if (!shader) return;
      context.shaderSource(shader, source); context.compileShader(shader); context.attachShader(program, shader); context.deleteShader(shader);
    }
    context.linkProgram(program);
    if (!context.getProgramParameter(program, context.LINK_STATUS)) { context.deleteProgram(program); return; }
    const buffer = context.createBuffer();
    context.bindBuffer(context.ARRAY_BUFFER, buffer);
    context.bufferData(context.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), context.STATIC_DRAW);
    context.useProgram(program);
    const position = context.getAttribLocation(program, 'position');
    context.enableVertexAttribArray(position); context.vertexAttribPointer(position, 2, context.FLOAT, false, 0, 0);
    const at = (name: string) => context.getUniformLocation(program, name);
    const u = { resolution: at('resolution'), pointer: at('pointer'), time: at('time'), twist: at('twist'), tone: at('tone'), light: at('light'), pulse: at('pulse'), pulseAt: at('pulseAt'), rings: [at('ring0'), at('ring1'), at('ring2')] };

    let frame = 0, previous = 0, elapsed = 0, lost = false;
    let stage = 0, target = 0, pointerX = 0, pointerY = 0, targetX = 0, targetY = 0, pulse = 0, pulseX = 0, pulseY = 0;
    let quality = matchMedia('(pointer: coarse)').matches ? .85 : .9, slow = 0;
    const chapters = () => [...document.querySelectorAll<HTMLElement>('.onda-hero-journey, .onda-introduction, .catalog, .onda-steps, .onda-closing')];
    const measure = () => {
      const middle = innerHeight / 2;
      const nodes = chapters();
      // Each chapter holds its scene while on screen and blends into the next one.
      let value = 0;
      for (let i = 1; i < nodes.length; i++) {
        const t = Math.max(0, Math.min(1, (middle + innerHeight * .45 - nodes[i].getBoundingClientRect().top) / (innerHeight * .9)));
        value += t * t * (3 - 2 * t);
      }
      target = value;
    };
    const draw = () => {
      const width = surface.width, height = surface.height, unit = Math.min(width, height);
      const list = scenes(height > width, height / unit, width / unit);
      const index = Math.min(list.length - 2, Math.floor(stage)), t = Math.max(0, Math.min(1, stage - index));
      const a = list[index], b = list[index + 1];
      context.uniform2f(u.resolution, width, height);
      context.uniform2f(u.pointer, pointerX, pointerY);
      context.uniform1f(u.time, elapsed);
      context.uniform1f(u.twist, mix(a.twist, b.twist, t));
      context.uniform1f(u.tone, mix(a.tone, b.tone, t));
      context.uniform1f(u.light, mix(a.light, b.light, t));
      context.uniform1f(u.pulse, pulse);
      context.uniform2f(u.pulseAt, pulseX, pulseY);
      u.rings.forEach((location, i) => {
        const from = a.rings[i], to = b.rings[i];
        const bob = Math.sin(elapsed * .6 + i * 2.1) * .05;
        context.uniform4f(location, mix(from[0], to[0], t) + pointerX * .08, mix(from[1], to[1], t) + bob, mix(from[2], to[2], t), mix(from[3], to[3], t));
      });
      context.drawArrays(context.TRIANGLES, 0, 6);
    };
    const resize = () => {
      const ratio = Math.min(devicePixelRatio || 1, 1.25) * quality;
      const width = Math.max(1, Math.round(surface.clientWidth * ratio)), height = Math.max(1, Math.round(surface.clientHeight * ratio));
      if (surface.width !== width || surface.height !== height) { surface.width = width; surface.height = height; context.viewport(0, 0, width, height); }
    };
    const render = (now: number) => {
      frame = 0;
      if (lost || document.hidden) { previous = 0; return; }
      if (!moving.current) { stage = target; pulse = 0; draw(); previous = 0; return; }
      const delta = previous ? now - previous : 33;
      if (delta >= 1000 / 34) {
        // Slower devices get a smaller picture instead of a stuttering one.
        slow = previous && delta > 60 ? slow + 1 : Math.max(0, slow - 1);
        if (slow > 20 && quality > .45) { quality -= .15; slow = 0; resize(); }
        previous = now;
        elapsed += Math.min(delta / 1000, .1);
        stage += (target - stage) * .12;
        pointerX += (targetX - pointerX) * .08; pointerY += (targetY - pointerY) * .08;
        targetX *= .985; targetY *= .985;
        pulse = Math.max(0, pulse - delta / 900);
        draw();
      }
      frame = requestAnimationFrame(render);
    };
    const schedule = () => { if (!frame && !lost) frame = requestAnimationFrame(render); };
    const onScroll = () => { if (moving.current) measure(); schedule(); };
    const onResize = () => { resize(); measure(); schedule(); };
    const follow = (x: number, y: number) => { targetX = (x / innerWidth - .5) * 2; targetY = (.5 - y / innerHeight) * 2; };
    const onPointer = (event: PointerEvent) => { if (moving.current && event.pointerType !== 'touch') follow(event.clientX, event.clientY); };
    // touchmove keeps reporting while the page scrolls, unlike pointer events.
    const onTouch = (event: TouchEvent) => { if (moving.current && event.touches[0]) follow(event.touches[0].clientX, event.touches[0].clientY); };
    const onTap = (event: PointerEvent) => {
      if (!moving.current || document.querySelector('dialog[open]')) return;
      const unit = Math.min(innerWidth, innerHeight);
      pulseX = (event.clientX * 2 - innerWidth) / unit; pulseY = (innerHeight - event.clientY * 2) / unit; pulse = 1;
      follow(event.clientX, event.clientY);
    };
    const onLost = (event: Event) => { event.preventDefault(); lost = true; cancelAnimationFrame(frame); frame = 0; setRenderer('fallback'); };
    const observer = new ResizeObserver(onResize);
    observer.observe(surface); observer.observe(document.body);
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('pointermove', onPointer, { passive: true });
    addEventListener('pointerdown', onTap, { passive: true });
    addEventListener('touchmove', onTouch, { passive: true });
    document.addEventListener('visibilitychange', schedule);
    surface.addEventListener('webglcontextlost', onLost);
    wake.current = () => { measure(); schedule(); };
    resize(); measure(); stage = target; schedule();
    setRenderer('webgl');
    return () => {
      cancelAnimationFrame(frame); observer.disconnect(); wake.current = () => {};
      removeEventListener('scroll', onScroll); removeEventListener('pointermove', onPointer);
      removeEventListener('pointerdown', onTap); removeEventListener('touchmove', onTouch);
      document.removeEventListener('visibilitychange', schedule);
      surface.removeEventListener('webglcontextlost', onLost);
      context.deleteBuffer(buffer); context.deleteProgram(program);
    };
  }, []);

  return <div className="onda-backdrop" data-renderer={renderer} data-animated={String(animated)} aria-hidden="true">
    <img src={`${import.meta.env.BASE_URL}onda-orbit.jpg`} alt="" width="1200" height="1200" />
    <canvas ref={canvas} />
  </div>;
}
