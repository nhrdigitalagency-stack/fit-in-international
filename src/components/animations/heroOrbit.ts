import gsap from 'gsap';
import {
  BufferGeometry,
  Group,
  LineBasicMaterial,
  LineLoop,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';
import { EASE } from '../../animations/easings';

export function mountHeroOrbit(canvas: HTMLCanvasElement, host: HTMLElement) {
  const context = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  });
  if (!context) return;

  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.1, 20);
  camera.position.z = 6;

  const orbit = new Group();
  scene.add(orbit);
  const center = { x: -0.48, y: 0.24 };
  orbit.rotation.set(center.x, center.y, -0.42);

  const geometry = new BufferGeometry().setFromPoints(
    Array.from({ length: 128 }, (_, index) => {
      const angle = (index / 128) * Math.PI * 2;
      return new Vector3(Math.cos(angle), Math.sin(angle), 0);
    }),
  );
  const gold = new LineBasicMaterial({ color: '#e4b864', transparent: true, opacity: 0.76 });
  const blue = new LineBasicMaterial({ color: '#9ebdfa', transparent: true, opacity: 0.42 });
  const back = new LineLoop(geometry, blue);
  back.scale.set(1.82, 0.67, 1);
  back.rotation.set(-0.9, 0.32, 0.53);
  const middle = new LineLoop(geometry, blue);
  middle.scale.set(1.64, 0.96, 1);
  middle.rotation.set(0.72, -0.22, -0.28);
  const front = new LineLoop(geometry, gold);
  front.scale.set(1.74, 0.72, 1);
  front.rotation.set(-0.18, 0.48, 0.12);
  orbit.add(back, middle, front);

  const render = () => {
    if (!context.isContextLost()) renderer.render(scene, camera);
  };
  const resize = () => {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(clientWidth, clientHeight, false);
    render();
  };
  const shiftX = gsap.quickTo(orbit.rotation, 'x', { duration: 0.7, ease: EASE.out, onUpdate: render });
  const shiftY = gsap.quickTo(orbit.rotation, 'y', { duration: 0.7, ease: EASE.out, onUpdate: render });
  const onMove = (event: PointerEvent) => {
    const bounds = host.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    shiftX(center.x - y * 0.52);
    shiftY(center.y + x * 0.75);
  };
  const reset = () => {
    shiftX(center.x);
    shiftY(center.y);
  };
  const onLost = () => { delete canvas.dataset.ready; };
  const onRestore = () => {
    resize();
    canvas.dataset.ready = 'true';
  };

  resize();
  canvas.dataset.ready = 'true';
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestore);
  host.addEventListener('pointermove', onMove, { passive: true });
  host.addEventListener('pointerleave', reset);

  return () => {
    host.removeEventListener('pointermove', onMove);
    host.removeEventListener('pointerleave', reset);
    canvas.removeEventListener('webglcontextlost', onLost);
    canvas.removeEventListener('webglcontextrestored', onRestore);
    resizeObserver.disconnect();
    shiftX.tween.kill();
    shiftY.tween.kill();
    geometry.dispose();
    gold.dispose();
    blue.dispose();
    renderer.dispose();
    delete canvas.dataset.ready;
  };
}
