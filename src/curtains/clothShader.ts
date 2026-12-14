// The moving cloth behind every Signature curtain: one photo of fabric on a fine mesh, opened in one of 16 ways.
// Each way is a branch of place() below, which says where a point of the cloth is at moment t (0 closed, 1 gone).

export const MOVES = {
  part: { id: 0, blocks: [2, 1], ms: 2600 },      // two halves slide apart, gathering into folds
  tie: { id: 1, blocks: [2, 1], ms: 3200 },       // pulled in at the waist as if by tie-backs, then away
  rise: { id: 2, blocks: [1, 1], ms: 2800 },      // theatre curtain drawn up in scallops
  roll: { id: 3, blocks: [1, 1], ms: 2800 },      // rolled up from the hem like a scroll
  drop: { id: 4, blocks: [1, 1], ms: 2100 },      // let go from the top, falls in a heap
  sweep: { id: 5, blocks: [1, 1], ms: 2700 },     // one single drape drawn to one side
  peel: { id: 6, blocks: [1, 1], ms: 2800 },      // turned back from a bottom corner like a page
  lift: { id: 7, blocks: [2, 1], ms: 3000 },      // inner corners lifted up and out, opera style
  billow: { id: 8, blocks: [1, 1], ms: 2900 },    // caught by the wind and blown upwards
  ribbons: { id: 9, blocks: [9, 1], ms: 2600 },   // strips that leave up and down in turn
  tiers: { id: 10, blocks: [1, 6], ms: 2700 },    // rows that slide left and right in turn
  swing: { id: 11, blocks: [2, 1], ms: 2500 },    // halves swing towards you like doors of cloth
  centre: { id: 12, blocks: [2, 1], ms: 2900 },   // an almond-shaped gap that opens from the middle
  blinds: { id: 13, blocks: [10, 1], ms: 2800 },  // strips that turn edge-on, then lift away
  beads: { id: 14, blocks: [22, 1], ms: 2900 },   // hanging strands brushed aside, swaying
  roman: { id: 15, blocks: [1, 1], ms: 2700 },    // pleats that stack down to the floor
} as const;
export type Move = keyof typeof MOVES;

const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec2 aP;   // point on the cloth, 0..1 from the top left
layout(location=1) in vec2 aB;   // number of the strip / row / half it belongs to
uniform int uMove; uniform float uT, uTime, uA, uImg, uFlip; uniform vec2 uN;
out vec2 vTex; out float vLight;
const float PI = 3.14159265;

float go(float from, float to) { return smoothstep(from, to, uT); }

// Screen position (x and y 0..1, z towards the viewer) of a cloth point.
vec3 place(vec2 p) {
  float u = p.x, v = p.y, x = u, y = v, z = 0.0;
  float half_ = aB.x < 0.5 ? -1.0 : 1.0;                     // for designs made of two halves
  float U = abs(u - 0.5) * 2.0;                              // 0 in the middle, 1 at the sides
  float strip = (aB.x + 0.5) / uN.x;
  float rnd = fract(sin(aB.x * 12.9898 + aB.y * 78.233) * 43758.5453);
  float alt = mod(aB.x + aB.y, 2.0) < 0.5 ? -1.0 : 1.0;

  if (uMove == 0) {
    float lag = 0.16 * v * v, e = go(lag, 0.84 + lag);
    x = 0.5 + half_ * 0.5 * (1.0 - (1.0 - U) * (1.0 - e * 0.95) + e * 0.25);
    z = 0.045 * e * sin(U * PI * 14.0);
  } else if (uMove == 1) {
    float e = go(0.0, 0.55), out_ = go(0.5, 1.0);
    float keep = mix(0.85, 0.2, smoothstep(0.0, 0.6, v)) + 0.28 * smoothstep(0.6, 1.0, v);
    x = 0.5 + half_ * 0.5 * (1.0 - (1.0 - U) * mix(1.0, keep, e) + out_ * 1.0);
    z = 0.04 * e * sin(U * PI * 12.0);
  } else if (uMove == 2) {
    float e = go(0.0, 1.0);
    y = v * (1.0 - e) - e * 0.2 + 0.16 * sin(PI * fract(u * 4.0)) * sin(PI * e) * v;
    z = 0.04 * sin(PI * min(1.0, e * 1.6)) * sin(v * PI * 14.0);
  } else if (uMove == 3) {
    float line = mix(1.06, -0.3, go(0.0, 1.0)), r = 0.035 + 0.03 * uT;
    if (v > line) { float a = (v - line) / r, rr = r * (1.0 - 0.012 * a); y = line + rr * sin(a); z = r - rr * cos(a); }
  } else if (uMove == 4) {
    float lag = 0.12 * (0.5 + 0.5 * sin(u * 9.0)), e = clamp((uT - lag) / 0.88, 0.0, 1.0); e *= e;
    y = v + e * 1.3 * (1.0 - 0.1 * v); x = u + 0.03 * e * sin(v * 7.0 + uT * 9.0);
    z = 0.07 * min(1.0, e * 3.0) * sin(v * 16.0 + u * 5.0);
  } else if (uMove == 5) {
    float lag = 0.22 * v * v, e = go(lag, 0.78 + lag);
    x = u * (1.0 - e * 0.9) - e * 0.25; z = 0.045 * e * sin(u * PI * 20.0);
  } else if (uMove == 6) {
    vec2 n = normalize(vec2(1.0, 1.0)), q = vec2(u * uA, v);
    float d = dot(q, n), line = mix(dot(vec2(uA, 1.0), n) + 0.05, -0.36, go(0.0, 1.0)), r = 0.11, over = d - line;
    if (over > 0.0) {
      float a = over / r, nd = a < PI ? line + r * sin(a) : line - (over - PI * r);
      z = a < PI ? r * (1.0 - cos(a)) : 2.0 * r;
      q += n * (nd - d); x = q.x / uA; y = q.y;
    }
  } else if (uMove == 7) {
    float e = go(0.0, 0.7), k = e * mix(0.25, 0.9, v);
    x = 0.5 + half_ * 0.5 * (1.0 - (1.0 - U) * (1.0 - k) + go(0.4, 1.0) * 1.0);
    y = v * (1.0 - 0.7 * e * (1.0 - 0.6 * U)); z = 0.045 * e * sin((U + v * 0.5) * PI * 11.0);
  } else if (uMove == 8) {
    float e = go(0.0, 1.0), w = sin(v * 6.0 - uT * 11.0 + u * 3.0);
    x = u + e * 0.2 * v + 0.04 * e * w; y = v * (1.0 - 0.55 * e) - 1.1 * e * e + 0.05 * e * sin(u * 8.0 + uT * 7.0);
    z = e * (0.4 * v + 0.11 * w);
  } else if (uMove == 9) {
    float lag = 0.3 * rnd, e = clamp((uT - lag) / 0.7, 0.0, 1.0); e = e * e * (3.0 - 2.0 * e);
    y = v + alt * 1.2 * e; x = u + 0.018 * sin(v * 5.0 + uT * 10.0 + aB.x) * sin(PI * e);
    z = 0.03 * sin(PI * e) * sin(v * 9.0 + aB.x * 2.0);
  } else if (uMove == 10) {
    float lag = 0.3 * aB.y / uN.y, e = go(lag, 0.7 + lag);
    x = u + alt * 1.25 * e; z = 0.05 * sin(PI * e) * sin(u * PI * 12.0);
  } else if (uMove == 11) {
    float a = go(0.0, 1.0) * 1.95 - 0.35 * sin(PI * uT) * (1.0 - U) * (1.0 - v * 0.6), reach = (1.0 - U) * 0.5;
    x = 0.5 + half_ * (0.5 - reach * cos(a)); z = min(reach * uA * sin(max(a, 0.0)), 1.3);
    x += half_ * 0.08 * go(0.7, 1.0);
  } else if (uMove == 12) {
    float m = (v - 0.46) * 1.9, lag = 0.4 * min(1.0, m * m), e = go(lag, lag + 0.6);
    x = 0.5 + half_ * 0.5 * (1.0 - (1.0 - U) * (1.0 - e * 0.95) + e * 0.25);
    z = 0.04 * e * sin(U * PI * 12.0);
  } else if (uMove == 13) {
    float lag = 0.25 * abs(strip - 0.5) * 2.0, a = go(lag, lag + 0.5) * PI * 0.5, dx = u - strip;
    x = strip + dx * cos(a); z = dx * uA * sin(a); y = v - 1.25 * go(0.35 + lag, 0.95);
  } else if (uMove == 14) {
    float dir = strip < 0.5 ? -1.0 : 1.0, lag = 0.25 * (1.0 - abs(strip - 0.5) * 2.0), e = go(lag, 0.75 + lag);
    x = u + dir * e * (0.62 + 0.35 * v) + 0.03 * v * sin(uT * 16.0 + rnd * 5.0) * sin(PI * min(1.0, uT * 1.1));
    z = 0.04 * rnd * e;
  } else {
    float e = go(0.0, 1.0), pleat = abs(fract(v * 7.0) * 2.0 - 1.0);
    y = 1.0 - (1.0 - v) * (1.0 - e) + e * 0.25; z = 0.13 * min(1.0, e * 2.5) * pleat;
  }
  // The cloth breathes while it waits.
  z += 0.010 * sin(u * uA * 11.0 + uTime * 0.9) * sin(v * 3.5 + uTime * 0.7);
  return vec3((x - 0.5) * uA, 0.5 - y, z);
}

void main() {
  vec3 P = place(aP), X = place(aP + vec2(0.003, 0.0)) - P, Y = place(aP + vec2(0.0, 0.003)) - P;
  vec3 n = cross(Y, X); n /= max(length(n), 1e-7);
  float back = n.z < 0.0 ? 0.72 : 1.0;                       // the reverse side of the cloth is duller
  n *= n.z < 0.0 ? -1.0 : 1.0;
  vLight = back * clamp(0.47 + 0.6 * dot(n, normalize(vec3(-0.35, 0.3, 1.0))), 0.42, 1.12);
  float s = 1.04 * 2.4 / (2.4 - P.z);
  gl_Position = vec4(uFlip * P.x * s / (uA * 0.5), P.y * s / 0.5, -P.z * 0.4, 1.0);
  vTex = vec2(0.5 + uFlip * (aP.x - 0.5) * uA / uImg, aP.y);  // on wide screens the photo repeats, mirrored
}`;

const FRAG = `#version 300 es
precision mediump float;
in vec2 vTex; in float vLight; uniform sampler2D uPhoto; out vec4 color;
void main() { color = vec4(texture(uPhoto, vTex).rgb * vLight, 1.0); }`;

export interface Cloth { draw: (t: number, seconds: number) => void; destroy: () => void }

// Puts the cloth on a canvas. Returns null where the browser has no WebGL2.
export const createCloth = (canvas: HTMLCanvasElement, photo: HTMLImageElement, move: Move, flip: boolean): Cloth | null => {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.error('Curtain shader:', gl.getProgramInfoLog(program)); return null; }
  gl.useProgram(program);

  // Every strip has its own edges, so strips can come apart.
  const { id, blocks: [nx, ny] } = MOVES[move];
  const sx = Math.max(6, Math.ceil(132 / nx)), sy = Math.max(12, Math.ceil(150 / ny));
  const points: number[] = [], index: number[] = [];
  for (let by = 0; by < ny; by++) for (let bx = 0; bx < nx; bx++) {
    const first = points.length / 4;
    for (let j = 0; j <= sy; j++) for (let i = 0; i <= sx; i++) points.push((bx + i / sx) / nx, (by + j / sy) / ny, bx, by);
    for (let j = 0; j < sy; j++) for (let i = 0; i < sx; i++) {
      const a = first + j * (sx + 1) + i, b = a + sx + 1;
      index.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, photo);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const at = (name: string) => gl.getUniformLocation(program, name);
  const uT = at('uT'), uTime = at('uTime'), uA = at('uA');
  gl.uniform1i(at('uMove'), id);
  gl.uniform2f(at('uN'), nx, ny);
  gl.uniform1f(at('uFlip'), flip ? -1 : 1);
  gl.uniform1f(at('uImg'), photo.naturalWidth / photo.naturalHeight);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);

  return {
    draw: (t, seconds) => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(uT, t); gl.uniform1f(uTime, seconds); gl.uniform1f(uA, w / h);
      gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
    },
    destroy: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  };
};
