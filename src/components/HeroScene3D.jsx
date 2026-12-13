import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Interactive Three.js WebGL sculpture inspired by CY-202 Two-Port Networks:
 * a brushed-gold wireframe icosahedral core, nested orbital rings, and a
 * flowing harmonic signal wave of particles representing energy transfer.
 */
export default function HeroScene3D({ isPaused }) {
  const containerRef = useRef(null);
  const pausedRef = useRef(isPaused);

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0.4, 8.8);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Lighting
    const ambient = new THREE.AmbientLight(0xdce6f5, 0.65);
    scene.add(ambient);
    const keyLight = new THREE.DirectionalLight(0xf3d286, 1.5);
    keyLight.position.set(5, 6, 7);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x5282c8, 1.1);
    rimLight.position.set(-6, -3, 4);
    scene.add(rimLight);

    // Main sculpture group offset to the right side of the hero banner
    const sculpture = new THREE.Group();
    sculpture.position.set(3.2, 0.0, 0);
    scene.add(sculpture);

    // Inner faceted core (subtle dark sapphire)
    const coreGeo = new THREE.IcosahedronGeometry(1.38, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x162947,
      metalness: 0.72,
      roughness: 0.28,
      flatShading: true,
      transparent: true,
      opacity: 0.88,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    sculpture.add(coreMesh);

    // Brushed gold geodesic lattice wireframe
    const wireGeo = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.56, 1));
    const wireMat = new THREE.LineBasicMaterial({
      color: 0xc89b3c,
      transparent: true,
      opacity: 0.72,
    });
    const wireMesh = new THREE.LineSegments(wireGeo, wireMat);
    sculpture.add(wireMesh);

    // Outer architectural node rings (representing Port 1 & Port 2 coupling)
    const ringGeo1 = new THREE.TorusGeometry(2.35, 0.018, 16, 120);
    const ringMat1 = new THREE.MeshStandardMaterial({
      color: 0xd9b15f,
      metalness: 0.85,
      roughness: 0.22,
      transparent: true,
      opacity: 0.85,
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI * 0.34;
    ring1.rotation.y = Math.PI * 0.14;
    sculpture.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(2.85, 0.012, 16, 140);
    const ringMat2 = new THREE.MeshStandardMaterial({
      color: 0x7aa2d9,
      metalness: 0.6,
      roughness: 0.35,
      transparent: true,
      opacity: 0.55,
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.x = -Math.PI * 0.28;
    ring2.rotation.z = Math.PI * 0.2;
    sculpture.add(ring2);

    // Glowing port nodes along ring1
    const nodeGeo = new THREE.SphereGeometry(0.085, 16, 16);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xf7dfa0,
      emissive: 0xc89b3c,
      emissiveIntensity: 0.6,
      metalness: 0.5,
      roughness: 0.2,
    });
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2;
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      node.position.set(Math.cos(angle) * 2.35, Math.sin(angle) * 2.35, 0);
      ring1.add(node);
    }

    // Subtle harmonic wave field across the banner background
    const waveCount = 260;
    const positions = new Float32Array(waveCount * 3);
    const baseCoords = [];
    for (let i = 0; i < waveCount; i++) {
      const x = (Math.random() - 0.5) * 18;
      const y = (Math.random() - 0.5) * 5.2;
      const z = (Math.random() - 0.5) * 4.5 - 1.5;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      baseCoords.push({ x, y, z, phase: Math.random() * Math.PI * 2 });
    }
    const waveGeo = new THREE.BufferGeometry();
    waveGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const waveMat = new THREE.PointsMaterial({
      color: 0xe6c87a,
      size: 0.055,
      transparent: true,
      opacity: 0.52,
    });
    const wavePoints = new THREE.Points(waveGeo, waveMat);
    scene.add(wavePoints);

    // Responsive sizing
    const resize = () => {
      const { width, height } = container.getBoundingClientRect();
      if (width === 0 || height === 0) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      // Adjust sculpture offset cleanly for narrower viewports
      sculpture.position.x = width < 768 ? 1.1 : width < 1080 ? 2.5 : 3.35;
      sculpture.scale.setScalar(width < 768 ? 0.78 : 1.0);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);

    // Subtle pointer parallax
    const target = { x: 0, y: 0 };
    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      target.x = nx * 0.28;
      target.y = ny * 0.22;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let frameId = 0;
    const clock = new THREE.Clock();

    const renderFrame = (elapsed) => {
      coreMesh.rotation.y = elapsed * 0.18;
      coreMesh.rotation.x = Math.sin(elapsed * 0.22) * 0.22;
      wireMesh.rotation.y = -elapsed * 0.14;
      wireMesh.rotation.z = Math.cos(elapsed * 0.18) * 0.15;
      ring1.rotation.z = elapsed * 0.16;
      ring2.rotation.y = -elapsed * 0.12;

      sculpture.rotation.y += (target.x - sculpture.rotation.y) * 0.04;
      sculpture.rotation.x += (target.y - sculpture.rotation.x) * 0.04;

      const attr = waveGeo.attributes.position;
      for (let i = 0; i < waveCount; i++) {
        const b = baseCoords[i];
        attr.setY(i, b.y + Math.sin(elapsed * 0.8 + b.x * 0.45 + b.phase) * 0.16);
      }
      attr.needsUpdate = true;

      renderer.render(scene, camera);
    };

    // Draw initial frame
    renderFrame(0.6);

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      if (pausedRef.current || prefersReduced) {
        return;
      }
      renderFrame(clock.getElapsedTime());
    };
    if (!prefersReduced) {
      animate();
    }

    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      coreGeo.dispose();
      coreMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      ringGeo1.dispose();
      ringMat1.dispose();
      ringGeo2.dispose();
      ringMat2.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      waveGeo.dispose();
      waveMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="hero-canvas-wrap" aria-hidden="true" />;
}
