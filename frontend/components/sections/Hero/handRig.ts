export interface FingerBone {
  name: string;
  p0: [number, number];
  p1: [number, number];
  radius: number;
  gain: number;
  /** Peak curl/extension angle (degrees) at intro start */
  startAngle: number;
  /** Gentle follow-through apex angle (degrees) near arrival */
  apexAngle: number;
  /** Phase offset in [0, 0.25] so fingers move organically one after another */
  phase: number;
  /** Target bend angle (degrees) when converging to touch at scroll center */
  meetAngle: number;
}

export interface HandRigConfig {
  id: 'left' | 'right';
  src: string;
  /** Placement box inside the 1920x1080 hero stage: [x, y, width, height] */
  box: [number, number, number, number];
  /** Initial off-screen offset percentage relative to own box width/height */
  enterOffsetX: number;
  enterOffsetY: number;
  /** Scroll convergence offsets (% of own box) so index fingertips touch at stage center (50%, 50%) */
  meetOffsetX: number;
  meetOffsetY: number;
  meetScale: number;
  wristPivot: [number, number];
  forearmAnchorX: number;
  wristStartAngle: number;
  wristApexAngle: number;
  wristMeetAngle: number;
  cols: number;
  rows: number;
  bones: FingerBone[];
}

export const HERO_STAGE_WIDTH = 1920;
export const HERO_STAGE_HEIGHT = 1080;

export const LEFT_HAND_RIG: HandRigConfig = {
  id: 'left',
  src: '/images/hero-hand-left.png?v=2',
  // Extended leftward by 350px offscreen so forearm stays connected to the left edge during touch
  box: [-350, 300, 1150, 600],
  enterOffsetX: -94,
  enterOffsetY: 3.0,
  meetOffsetX: 21.2,
  meetOffsetY: -10.72,
  meetScale: 1.0,
  wristPivot: [595, 175],
  forearmAnchorX: 460,
  wristStartAngle: 5.5,
  wristApexAngle: -1.4,
  wristMeetAngle: -3.5,
  cols: 64,
  rows: 34,
  bones: [
    {
      name: 'index',
      p0: [840, 168],
      p1: [1055, 355],
      radius: 44,
      gain: 1.3,
      startAngle: 7.5,
      apexAngle: -2.2,
      phase: 0.0,
      meetAngle: -2.5,
    },
    {
      name: 'thumb',
      p0: [710, 255],
      p1: [880, 370],
      radius: 42,
      gain: 1.25,
      startAngle: 8.0,
      apexAngle: -1.5,
      phase: 0.05,
      meetAngle: 2.0,
    },
    {
      name: 'curled',
      p0: [850, 230],
      p1: [945, 375],
      radius: 52,
      gain: 1.0,
      startAngle: 12.0,
      apexAngle: -1.8,
      phase: 0.09,
      meetAngle: 3.0,
    },
  ],
};

export const RIGHT_HAND_RIG: HandRigConfig = {
  id: 'right',
  src: '/images/hero-hand-right.png?v=2',
  // Extended rightward to x=2312 offscreen and y0=240 so upper arm stays connected to the right edge
  box: [1172, 240, 1140, 600],
  enterOffsetX: 62,
  enterOffsetY: 3.5,
  meetOffsetX: -27.44,
  meetOffsetY: 7.03,
  meetScale: 1.0,
  wristPivot: [491, 262],
  forearmAnchorX: 620,
  wristStartAngle: -5.5,
  wristApexAngle: 1.4,
  wristMeetAngle: 1.5,
  cols: 64,
  rows: 34,
  bones: [
    {
      name: 'index',
      p0: [336, 247],
      p1: [95, 267],
      radius: 38,
      gain: 1.5,
      startAngle: -7.5,
      apexAngle: 2.2,
      phase: 0.0,
      meetAngle: 0.5,
    },
    {
      name: 'thumb',
      p0: [395, 280],
      p1: [235, 368],
      radius: 38,
      gain: 1.35,
      startAngle: -6.0,
      apexAngle: 1.4,
      phase: 0.04,
      meetAngle: 2.0,
    },
    {
      name: 'middle',
      p0: [316, 340],
      p1: [260, 490],
      radius: 34,
      gain: 1.15,
      startAngle: -10.5,
      apexAngle: 2.6,
      phase: 0.07,
      meetAngle: 5.0,
    },
    {
      name: 'ring',
      p0: [346, 360],
      p1: [310, 485],
      radius: 34,
      gain: 1.15,
      startAngle: -12.5,
      apexAngle: 3.0,
      phase: 0.11,
      meetAngle: 6.0,
    },
    {
      name: 'pinky',
      p0: [401, 375],
      p1: [366, 480],
      radius: 36,
      gain: 1.15,
      startAngle: -14.0,
      apexAngle: 3.4,
      phase: 0.15,
      meetAngle: 7.0,
    },
  ],
};

export interface HandMeshData {
  vertexCount: number;
  indexCount: number;
  baseX: Float32Array;
  baseY: Float32Array;
  uvs: Float32Array;
  indices: Uint16Array;
  wristWeights: Float32Array;
  fingerWeights: Float32Array[];
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep01(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

function distanceToSegment(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): number {
  const vx = bx - ax;
  const vy = by - ay;
  const wx = px - ax;
  const wy = py - ay;
  const denom = vx * vx + vy * vy + 1e-6;
  const t = clamp01((wx * vx + wy * vy) / denom);
  const dx = px - (ax + t * vx);
  const dy = py - (ay + t * vy);
  return Math.hypot(dx, dy);
}

export function buildHandMeshData(rig: HandRigConfig): HandMeshData {
  const [, , width, height] = rig.box;
  const { cols, rows, bones, wristPivot, forearmAnchorX, id } = rig;
  const vxCount = cols + 1;
  const vyCount = rows + 1;
  const vertexCount = vxCount * vyCount;

  const baseX = new Float32Array(vertexCount);
  const baseY = new Float32Array(vertexCount);
  const uvs = new Float32Array(vertexCount * 2);
  const wristWeights = new Float32Array(vertexCount);
  const fingerWeights = bones.map(() => new Float32Array(vertexCount));

  const isLeft = id === 'left';
  const wristSpan = Math.max(1, isLeft ? wristPivot[0] - forearmAnchorX : forearmAnchorX - wristPivot[0]);

  for (let r = 0; r <= rows; r++) {
    const v = r / rows;
    const py = v * height;
    for (let c = 0; c <= cols; c++) {
      const u = c / cols;
      const px = u * width;
      const idx = r * vxCount + c;

      baseX[idx] = px;
      baseY[idx] = py;
      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = v;

      const rawWrist = isLeft ? (px - forearmAnchorX) / wristSpan : (forearmAnchorX - px) / wristSpan;
      wristWeights[idx] = smoothstep01(rawWrist);

      let totalAff = 0.05;
      const affs = bones.map((b) => {
        const d = distanceToSegment(px, py, b.p0[0], b.p0[1], b.p1[0], b.p1[1]);
        const aff = Math.exp(-0.5 * (d / b.radius) ** 2) * b.gain;
        totalAff += aff;
        return aff;
      });

      for (let bi = 0; bi < bones.length; bi++) {
        const b = bones[bi];
        const share = affs[bi] / totalAff;
        const dx = b.p1[0] - b.p0[0];
        const dy = b.p1[1] - b.p0[1];
        const len = Math.hypot(dx, dy) + 1e-6;
        const proj = ((px - b.p0[0]) * dx + (py - b.p0[1]) * dy) / len;
        const ramp = smoothstep01((proj + 12) / 56);
        fingerWeights[bi][idx] = share * ramp;
      }
    }
  }

  const indexCount = cols * rows * 6;
  const indices = new Uint16Array(indexCount);
  let ptr = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tl = r * vxCount + c;
      const tr = tl + 1;
      const bl = tl + vxCount;
      const br = bl + 1;
      indices[ptr++] = tl;
      indices[ptr++] = bl;
      indices[ptr++] = tr;
      indices[ptr++] = tr;
      indices[ptr++] = bl;
      indices[ptr++] = br;
    }
  }

  return { vertexCount, indexCount, baseX, baseY, uvs, indices, wristWeights, fingerWeights };
}

const DEG_TO_RAD = Math.PI / 180;

export function deformHandVertices(
  rig: HandRigConfig,
  mesh: HandMeshData,
  wristDeg: number,
  boneDegs: number[],
  outClipPositions: Float32Array
): void {
  const [, , width, height] = rig.box;
  const { wristPivot, bones } = rig;
  const { vertexCount, baseX, baseY, wristWeights, fingerWeights } = mesh;
  const wRadBase = wristDeg * DEG_TO_RAD;
  const bRads = boneDegs.map((d) => d * DEG_TO_RAD);

  for (let i = 0; i < vertexCount; i++) {
    let x = baseX[i];
    let y = baseY[i];

    for (let bi = 0; bi < bones.length; bi++) {
      const rad = bRads[bi] * fingerWeights[bi][i];
      if (Math.abs(rad) > 1e-5) {
        const c = Math.cos(rad);
        const s = Math.sin(rad);
        const px = bones[bi].p0[0];
        const py = bones[bi].p0[1];
        const ox = x - px;
        const oy = y - py;
        x = px + ox * c - oy * s;
        y = py + ox * s + oy * c;
      }
    }

    const wRad = wRadBase * wristWeights[i];
    if (Math.abs(wRad) > 1e-5) {
      const c = Math.cos(wRad);
      const s = Math.sin(wRad);
      const wx = x - wristPivot[0];
      const wy = y - wristPivot[1];
      x = wristPivot[0] + wx * c - wy * s;
      y = wristPivot[1] + wx * s + wy * c;
    }

    // Clip space: x in [-1, 1] left->right, y in [-1, 1] bottom->top
    outClipPositions[i * 2] = (x / width) * 2 - 1;
    outClipPositions[i * 2 + 1] = 1 - (y / height) * 2;
  }
}
