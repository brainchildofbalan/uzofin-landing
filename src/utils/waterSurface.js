// A sheet of water, seen from above, in CSS pixels. It solves the damped 2D
// wave equation on a grid, so ripples spread at a fixed speed, pass through one
// another and die away. Has no knowledge of the DOM or of what floats on it.

const CELL = 16; // grid spacing, px
const BORDER = 12; // extra cells past each edge that soak waves up, so none bounce back
const WAVE_SPEED = 340; // px/s
const DAMPING = 0.75; // 1/s
const RADIUS = 40; // px, size of the dent a push makes; ripples are about 4.5x as long

export function createWaterSurface(width, height, step) {
  const cols = Math.ceil(width / CELL) + 2 * BORDER + 1;
  const rows = Math.ceil(height / CELL) + 2 * BORDER + 1;
  const level = new Float32Array(cols * rows); // height of the water
  const speed = new Float32Array(cols * rows); // how fast it is rising
  const keep = new Float32Array(cols * rows); // share left after one step of damping
  const stiffness = (WAVE_SPEED / CELL) ** 2 * step;

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const inside = Math.min(c, r, cols - 1 - c, rows - 1 - r);
      const soak = Math.max(0, 1 - inside / BORDER) ** 2 * 14;
      keep[r * cols + c] = Math.exp(-(DAMPING + soak) * step);
    }
  }

  return {
    /** Advances the waves by one fixed step. */
    advance() {
      for (let r = 1; r < rows - 1; r += 1) {
        for (let i = r * cols + 1, end = i + cols - 2; i < end; i += 1) {
          const bend = level[i - 1] + level[i + 1] + level[i - cols] + level[i + cols] - 4 * level[i];
          speed[i] = (speed[i] + bend * stiffness) * keep[i];
        }
      }
      for (let i = 0; i < level.length; i += 1) level[i] = (level[i] + speed[i] * step) * keep[i];
    },

    /** Presses the water down at a point. What is displaced piles up around it, so no water is added or lost. */
    push(x, y, impulse) {
      const cx = x / CELL + BORDER;
      const cy = y / CELL + BORDER;
      const reach = (RADIUS * 3.5) / CELL;
      const top = Math.max(1, Math.ceil(cy - reach));
      const bottom = Math.min(rows - 2, Math.floor(cy + reach));
      const left = Math.max(1, Math.ceil(cx - reach));
      const right = Math.min(cols - 2, Math.floor(cx + reach));
      for (let r = top; r <= bottom; r += 1) {
        for (let c = left; c <= right; c += 1) {
          const q = (((c - cx) ** 2 + (r - cy) ** 2) * CELL * CELL) / (2 * RADIUS * RADIUS);
          speed[r * cols + c] -= impulse * (1 - q) * Math.exp(-q);
        }
      }
    },

    /** Writes the height and slope of the water at a point into `out`. */
    read(x, y, out) {
      const gx = Math.min(Math.max(x / CELL + BORDER, 0), cols - 1.001);
      const gy = Math.min(Math.max(y / CELL + BORDER, 0), rows - 1.001);
      const c = Math.floor(gx);
      const r = Math.floor(gy);
      const fx = gx - c;
      const fy = gy - r;
      const i = r * cols + c;
      const a = level[i];
      const b = level[i + 1];
      const d = level[i + cols];
      const e = level[i + cols + 1];
      out.height = (a * (1 - fx) + b * fx) * (1 - fy) + (d * (1 - fx) + e * fx) * fy;
      out.slopeX = ((b - a) * (1 - fy) + (e - d) * fy) / CELL;
      out.slopeY = ((d - a) * (1 - fx) + (e - b) * fx) / CELL;
    },
  };
}
