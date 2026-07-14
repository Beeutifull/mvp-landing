// Full-viewport WebGL pozadina — tehnika sa reference (fixed canvas iza
// celog sadržaja, glow + film grain se renderuju svaki frejm, pa tekstura
// "živi"). Bez dependency-ja: goli WebGL1, jedan fullscreen trougao.

const VERT = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = uv;
  float aspect = u_res.x / u_res.y;
  p.x *= aspect;

  vec3 base = vec3(0.016, 0.018, 0.012);
  vec3 lime = vec3(0.58, 0.82, 0.08);

  float t = u_time * 0.06;
  // veliko polje uz levu ivicu, manje gore-desno, diskretno dole-desno
  vec2 c1 = vec2(-0.28 + 0.04 * sin(t), 0.48 + 0.05 * cos(t * 0.7));
  vec2 c2 = vec2(aspect + 0.18, 1.02 + 0.03 * sin(t * 0.9));
  vec2 c3 = vec2(aspect * 0.78, -0.18);

  float g1 = exp(-pow(distance(p, c1), 2.0) * 3.4) * 0.50;
  float g2 = exp(-pow(distance(p, c2), 2.0) * 4.2) * 0.20;
  float g3 = exp(-pow(distance(p, c3), 2.0) * 4.8) * 0.14;
  float glow = g1 + g2 + g3;

  vec3 col = base + lime * glow;

  // film grain: nova random vrednost po pikselu u svakom frejmu,
  // izraženiji unutar glow polja (kao noise post-processing na referenci)
  float grain = hash(gl_FragCoord.xy + vec2(fract(u_time) * 1013.0, fract(u_time * 0.7) * 719.0));
  col += (grain - 0.5) * (0.045 + glow * 0.11);

  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  return s;
}

export function initBackground(canvas, { animate = true } = {}) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
  if (!gl) return false;

  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const loc = gl.getAttribLocation(prog, 'a_pos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, 'u_res');
  const uTime = gl.getUniformLocation(prog, 'u_time');

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(innerWidth * dpr);
    canvas.height = Math.round(innerHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uRes, canvas.width, canvas.height);
  };
  resize();
  window.addEventListener('resize', resize);

  const render = (t) => {
    gl.uniform1f(uTime, t);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  if (!animate) {
    render(7.31); // jedan statičan frejm (reduced-motion / mobile)
    return true;
  }

  let last = 0;
  const tick = (ms) => {
    // ~30fps je dovoljno za grain, štedi GPU
    if (ms - last > 33) {
      last = ms;
      render(ms / 1000);
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  return true;
}
