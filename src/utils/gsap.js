// Registers GSAP plugins once and re-exports them for the whole app.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export { gsap, ScrollTrigger, useGSAP };
export const MOTION_OK = '(prefers-reduced-motion: no-preference)';
export const prefersReducedMotion = () => !window.matchMedia(MOTION_OK).matches;
