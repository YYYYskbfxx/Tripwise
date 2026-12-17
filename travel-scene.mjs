import * as THREE from './vendor/three.module.js';

export function mountTripScene(container) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 3.4, 7.5);
  camera.lookAt(0, 0, 0);
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setClearColor(0x000000, 0);
  container.append(renderer.domElement);
  container.dataset.threeReady = 'true';

  const group = new THREE.Group();
  scene.add(group);
  const points = [
    new THREE.Vector3(-3.2, -0.9, 0),
    new THREE.Vector3(-1.9, 0.85, 0.35),
    new THREE.Vector3(-0.5, -0.15, -0.35),
    new THREE.Vector3(1.15, 0.95, 0.2),
    new THREE.Vector3(3.1, -0.25, 0)
  ];
  const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.45);
  const routeGeometry = new THREE.TubeGeometry(curve, 90, 0.035, 8, false);
  const routeMaterial = new THREE.MeshBasicMaterial({ color: 0xe76343, transparent: true, opacity: 0.82 });
  group.add(new THREE.Mesh(routeGeometry, routeMaterial));

  const stationGeometry = new THREE.SphereGeometry(0.11, 14, 14);
  const stationMaterial = new THREE.MeshBasicMaterial({ color: 0x2c7c54 });
  const ringGeometry = new THREE.TorusGeometry(0.2, 0.025, 8, 28);
  const ringMaterial = new THREE.MeshBasicMaterial({ color: 0x6eaa7d, transparent: true, opacity: 0.5 });
  const rings = [];
  for (const [index, point] of points.entries()) {
    const station = new THREE.Mesh(stationGeometry, stationMaterial);
    station.position.copy(point);
    group.add(station);
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.position.copy(point);
    ring.userData.offset = index * 0.8;
    group.add(ring);
    rings.push(ring);
  }

  const travelerGeometry = new THREE.SphereGeometry(0.16, 18, 18);
  const travelerMaterial = new THREE.MeshBasicMaterial({ color: 0xff8a62 });
  const traveler = new THREE.Mesh(travelerGeometry, travelerMaterial);
  group.add(traveler);
  const haloGeometry = new THREE.TorusGeometry(0.25, 0.025, 8, 32);
  const haloMaterial = new THREE.MeshBasicMaterial({ color: 0xe76343, transparent: true, opacity: 0.45 });
  const halo = new THREE.Mesh(haloGeometry, haloMaterial);
  group.add(halo);

  const pointer = new THREE.Vector2();
  const hero = container.closest('.home-hero');
  const onPointerMove = event => {
    const rect = hero.getBoundingClientRect();
    pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, (event.clientY - rect.top) / rect.height * 2 - 1);
  };
  const onPointerLeave = () => pointer.set(0, 0);
  hero.addEventListener('pointermove', onPointerMove);
  hero.addEventListener('pointerleave', onPointerLeave);

  const resize = () => {
    const width = container.clientWidth || 1;
    const height = container.clientHeight || 1;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();

  let frame = 0;
  let disposed = false;
  const render = time => {
    if (disposed) return;
    const t = reducedMotion ? 4 : time * 0.001;
    const progress = (t * 0.075) % 1;
    const position = curve.getPointAt(progress);
    traveler.position.copy(position);
    halo.position.copy(position);
    halo.scale.setScalar(1 + Math.sin(t * 2.2) * 0.16);
    for (const ring of rings) {
      const pulse = 1 + Math.sin(t * 1.4 + ring.userData.offset) * 0.12;
      ring.scale.setScalar(pulse);
    }
    group.rotation.y += (pointer.x * 0.12 - group.rotation.y) * 0.035;
    group.rotation.x += (-pointer.y * 0.05 - group.rotation.x) * 0.035;
    group.position.y = Math.sin(t * 0.55) * 0.06;
    renderer.render(scene, camera);
    if (!reducedMotion) frame = requestAnimationFrame(render);
  };
  render(0);

  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    hero.removeEventListener('pointermove', onPointerMove);
    hero.removeEventListener('pointerleave', onPointerLeave);
    for (const geometry of [routeGeometry, stationGeometry, ringGeometry, travelerGeometry, haloGeometry]) geometry.dispose();
    for (const material of [routeMaterial, stationMaterial, ringMaterial, travelerMaterial, haloMaterial]) material.dispose();
    renderer.dispose();
  };
}
