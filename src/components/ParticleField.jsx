import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createWaterSurface } from '../utils/waterSurface.js';

const MAX_STARS = 900;
const AREA_PER_STAR = 2400; // px², keeps the density equal on every screen
const PALETTE = ['#37ccf7', '#9c83ff', '#e151ff', '#19fb9b'];

// Physics, in CSS pixels and seconds
const STEP = 1 / 120; // fixed, so the motion is the same at any frame rate
const PUSH = 0.22; // pressure per pixel the pointer travels
const TAP = 32; // pressure of a click or tap
const GRAVITY = 90000; // how hard a slope in the water moves a star
const SPRING = 22; // pull back home
const DRAG = 5; // a little under critical: stars settle with one soft sway
const DRIFT = 5; // px/s, idle wandering

const VERTEX = `
uniform vec2 uSize;
uniform float uDpr;
attribute vec3 color;
attribute float diameter;
attribute float nearness;
varying vec3 vColor;
varying float vRadius;
varying float vLight;

void main() {
  // position.xy: CSS pixels from the top left. position.z: height of the water there.
  float crest = clamp(position.z * nearness, -0.4, 1.0);
  float size = diameter * (1.0 + 0.5 * crest);
  vColor = color;
  vRadius = size * 0.5 * uDpr;
  vLight = 0.75 * nearness * (1.0 + 2.4 * crest); // waves light the stars they lift
  gl_PointSize = size * 3.0 * uDpr; // room for the glow
  gl_Position = vec4((position.xy / uSize * 2.0 - 1.0) * vec2(1.0, -1.0), 0.0, 1.0);
}`;

const FRAGMENT = `
varying vec3 vColor;
varying float vRadius; // device pixels
varying float vLight;

void main() {
  float d = length(gl_PointCoord - 0.5) * 6.0; // 1 at the rim of the disc, 3 at the edge of the sprite
  float soft = min(0.75 / vRadius, 1.0);
  float disc = 1.0 - smoothstep(1.0 - soft, 1.0 + soft, d);
  float glow = 0.22 * exp(-d * d * 0.7) * (1.0 - smoothstep(1.5, 3.0, d));
  gl_FragColor = vec4(vColor, min((disc + glow) * vLight, 1.0));
  #include <colorspace_fragment>
}`;

/**
 * Three.js layer: round stars floating on water. The pointer presses on the
 * surface as it moves; the waves it sends out carry the stars, and each one is
 * drawn back home by its own spring. Nearer stars ride the waves more.
 * Loaded lazily by the hero, and paused while off screen or in a hidden tab.
 */
export default function ParticleField({ className }) {
  const host = useRef(null);

  useEffect(() => {
    const el = host.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
    } catch {
      return undefined; // no WebGL: the hero artwork stands on its own
    }
    const dpr = Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(dpr);
    el.appendChild(renderer.domElement);

    const positions = new Float32Array(MAX_STARS * 3);
    const colors = new Float32Array(MAX_STARS * 3);
    const diameters = new Float32Array(MAX_STARS);
    const nearness = new Float32Array(MAX_STARS);
    const color = new THREE.Color();
    const stars = Array.from({ length: MAX_STARS }, (_, i) => {
      const near = Math.random() ** 3.5; // most stars are far away
      diameters[i] = 1.4 + near * 2.4;
      nearness[i] = 0.4 + near * 0.6;
      color.set(PALETTE[i % PALETTE.length]).toArray(colors, i * 3);
      const heading = Math.random() * Math.PI * 2;
      return {
        homeX: Math.random(), homeY: Math.random(), // share of the width and height
        driftX: Math.cos(heading) * DRIFT * nearness[i], driftY: Math.sin(heading) * DRIFT * nearness[i],
        x: 0, y: 0, vx: 0, vy: 0, // offset from home, and velocity
        pull: GRAVITY * nearness[i],
      };
    });

    const geometry = new THREE.BufferGeometry();
    const position = new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('position', position);
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('diameter', new THREE.BufferAttribute(diameters, 1));
    geometry.setAttribute('nearness', new THREE.BufferAttribute(nearness, 1));
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: { uSize: { value: new THREE.Vector2(1, 1) }, uDpr: { value: dpr } },
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false; // the shader places the stars, not the camera
    const scene = new THREE.Scene().add(points);
    const camera = new THREE.Camera();

    let water = null;
    let width = 0;
    let height = 0;
    let count = 0;
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = el;
      if (!w || !h) return;
      width = w;
      height = h;
      count = Math.min(MAX_STARS, Math.round((w * h) / AREA_PER_STAR));
      water = createWaterSurface(w, h, STEP);
      renderer.setSize(w, h);
      material.uniforms.uSize.value.set(w, h);
      geometry.setDrawRange(0, count);
    };
    const sizeObserver = new ResizeObserver(resize);
    sizeObserver.observe(el);
    resize();

    // Each stretch the pointer travels presses on the water along its path.
    let last = null;
    const press = (e, impulse, fromX = e.clientX, fromY = e.clientY) => {
      const box = el.getBoundingClientRect();
      const parts = Math.max(1, Math.ceil(Math.hypot(e.clientX - fromX, e.clientY - fromY) / 16));
      for (let i = 1; i <= parts; i += 1) {
        const at = i / parts;
        water?.push(fromX + (e.clientX - fromX) * at - box.left, fromY + (e.clientY - fromY) * at - box.top, impulse / parts);
      }
    };
    const onMove = (e) => {
      if (last && last.id === e.pointerId) {
        press(e, PUSH * Math.hypot(e.clientX - last.x, e.clientY - last.y), last.x, last.y);
      }
      last = { id: e.pointerId, x: e.clientX, y: e.clientY };
    };
    const onDown = (e) => {
      press(e, TAP);
      last = { id: e.pointerId, x: e.clientX, y: e.clientY };
    };
    // Coming back in elsewhere must not count as one long stroke.
    const onLeave = () => { last = null; };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);

    const surface = { height: 0, slopeX: 0, slopeY: 0 };
    const wrap = (n) => n - Math.floor(n);
    const simulate = () => {
      water.advance();
      for (let i = 0; i < count; i += 1) {
        const s = stars[i];
        s.homeX = wrap(s.homeX + (s.driftX * STEP) / width);
        s.homeY = wrap(s.homeY + (s.driftY * STEP) / height);
        water.read(s.homeX * width + s.x, s.homeY * height + s.y, surface);
        s.vx += (-s.pull * surface.slopeX - SPRING * s.x - DRAG * s.vx) * STEP;
        s.vy += (-s.pull * surface.slopeY - SPRING * s.y - DRAG * s.vy) * STEP;
        s.x += s.vx * STEP;
        s.y += s.vy * STEP;
        positions[i * 3 + 2] = surface.height;
      }
    };

    let before = 0;
    let owed = 0; // time not simulated yet
    const render = (ms) => {
      owed += Math.min((ms - before) / 1000, 0.05); // no jump after a pause
      before = ms;
      if (!water) return;
      for (; owed >= STEP; owed -= STEP) simulate();
      for (let i = 0; i < count; i += 1) {
        const s = stars[i];
        positions[i * 3] = s.homeX * width + s.x + s.vx * owed;
        positions[i * 3 + 1] = s.homeY * height + s.y + s.vy * owed;
      }
      position.needsUpdate = true;
      renderer.render(scene, camera);
    };
    const visibility = new IntersectionObserver(([entry]) => {
      renderer.setAnimationLoop(entry.isIntersecting ? render : null);
    });
    visibility.observe(el);

    return () => {
      visibility.disconnect();
      sizeObserver.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      renderer.setAnimationLoop(null);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={host} className={className} aria-hidden="true" />;
}
