"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export const ESP32ThreeScene: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 460;
    const height = container.clientHeight || 460;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 1.2, 5.2);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Lighting setup - dramatic cinematic orange tech aesthetic
    const ambientLight = new THREE.AmbientLight(0x221a15, 1.8);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 2.2);
    dirLight.position.set(5, 8, 6);
    dirLight.castShadow = true;
    scene.add(dirLight);

    const orangeRimLight = new THREE.DirectionalLight(0xff6a00, 4.5);
    orangeRimLight.position.set(-6, -2, -3);
    scene.add(orangeRimLight);

    const orangeSpotLight = new THREE.PointLight(0xff7700, 3.5, 12);
    orangeSpotLight.position.set(0, -1.8, 1);
    scene.add(orangeSpotLight);

    const blueAccentLight = new THREE.PointLight(0x38bdf8, 1.2, 8);
    blueAccentLight.position.set(3, 2, -2);
    scene.add(blueAccentLight);

    // Group to hold the ESP32 assembly
    const boardGroup = new THREE.Group();
    scene.add(boardGroup);

    // Materials
    const pcbMat = new THREE.MeshStandardMaterial({
      color: 0x111317,
      roughness: 0.35,
      metalness: 0.2,
    });

    const chipMat = new THREE.MeshStandardMaterial({
      color: 0x1a1a1e,
      roughness: 0.25,
      metalness: 0.85,
    });

    const metalShieldMat = new THREE.MeshStandardMaterial({
      color: 0xd4d8df,
      roughness: 0.2,
      metalness: 0.95,
    });

    const goldPinMat = new THREE.MeshStandardMaterial({
      color: 0xffb703,
      roughness: 0.2,
      metalness: 0.9,
    });

    // 1. Main PCB Board
    const pcbGeo = new THREE.BoxGeometry(2.4, 0.08, 4.2);
    const pcb = new THREE.Mesh(pcbGeo, pcbMat);
    pcb.castShadow = true;
    pcb.receiveShadow = true;
    boardGroup.add(pcb);

    // 2. Metal RF Shielding Can (ESP-WROOM-32 module)
    const shieldGeo = new THREE.BoxGeometry(1.6, 0.18, 1.9);
    const shield = new THREE.Mesh(shieldGeo, metalShieldMat);
    shield.position.set(0, 0.11, -0.7);
    shield.castShadow = true;
    boardGroup.add(shield);

    // 3. Antenna Trace Area (meandered gold PCB pattern)
    const antennaGeo = new THREE.BoxGeometry(1.5, 0.09, 0.7);
    const antennaMat = new THREE.MeshStandardMaterial({ color: 0x090a0c, roughness: 0.8 });
    const antenna = new THREE.Mesh(antennaGeo, antennaMat);
    antenna.position.set(0, 0.08, -1.75);
    boardGroup.add(antenna);

    const traceGeo = new THREE.BoxGeometry(1.2, 0.095, 0.4);
    const trace = new THREE.Mesh(traceGeo, goldPinMat);
    trace.position.set(0, 0.085, -1.75);
    boardGroup.add(trace);

    // 4. CP2102 USB Bridge Chip
    const cp2102Geo = new THREE.BoxGeometry(0.55, 0.12, 0.55);
    const cp2102 = new THREE.Mesh(cp2102Geo, chipMat);
    cp2102.position.set(0, 0.09, 0.75);
    boardGroup.add(cp2102);

    // 5. Micro USB Port
    const usbGeo = new THREE.BoxGeometry(0.8, 0.32, 0.65);
    const usb = new THREE.Mesh(usbGeo, metalShieldMat);
    usb.position.set(0, 0.16, 1.95);
    boardGroup.add(usb);

    // 6. Header Pin Rows (left & right)
    for (let side = -1; side <= 1; side += 2) {
      const blockGeo = new THREE.BoxGeometry(0.24, 0.35, 3.6);
      const blockMat = new THREE.MeshStandardMaterial({ color: 0x1f242d, roughness: 0.6 });
      const block = new THREE.Mesh(blockGeo, blockMat);
      block.position.set(side * 1.05, 0.2, 0);
      boardGroup.add(block);

      for (let i = 0; i < 15; i++) {
        const pinGeo = new THREE.BoxGeometry(0.06, 0.6, 0.06);
        const pin = new THREE.Mesh(pinGeo, goldPinMat);
        pin.position.set(side * 1.05, 0.32, -1.6 + i * 0.23);
        boardGroup.add(pin);
      }
    }

    // 7. Status LEDs
    const ledGeo = new THREE.BoxGeometry(0.1, 0.09, 0.15);
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
    const led = new THREE.Mesh(ledGeo, ledMat);
    led.position.set(-0.5, 0.09, 1.4);
    boardGroup.add(led);

    const blueLedMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const blueLed = new THREE.Mesh(ledGeo, blueLedMat);
    blueLed.position.set(0.5, 0.09, 1.4);
    boardGroup.add(blueLed);

    // 8. Holographic Energy Rings beneath the ESP32
    const ringGroup = new THREE.Group();
    scene.add(ringGroup);

    const ringGeo1 = new THREE.RingGeometry(1.9, 2.05, 64);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0xff6a00,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.45,
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI / 2;
    ring1.position.y = -1.2;
    ringGroup.add(ring1);

    const ringGeo2 = new THREE.RingGeometry(2.4, 2.5, 64);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0xff8c38,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.25,
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.x = Math.PI / 2;
    ring2.position.y = -1.35;
    ringGroup.add(ring2);

    // 9. Floating glowing particle nodes
    const particleCount = 45;
    const pGeom = new THREE.BufferGeometry();
    const pPos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      pPos[i] = (Math.random() - 0.5) * 7;
      pPos[i + 1] = (Math.random() - 0.5) * 5;
      pPos[i + 2] = (Math.random() - 0.5) * 7;
    }
    pGeom.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xff7700,
      size: 0.055,
      transparent: true,
      opacity: 0.7,
    });
    const particles = new THREE.Points(pGeom, pMat);
    scene.add(particles);

    // Interactive tilt response to mouse
    let targetRotX = 0.45;
    let targetRotY = -0.55;

    const handleMouseMove = (e: MouseEvent) => {
      const mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      const mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
      targetRotY = -0.55 + mouseX * 0.4;
      targetRotX = 0.45 - mouseY * 0.35;
    };

    window.addEventListener("mousemove", handleMouseMove);

    // Render Animation Loop
    const clock = new THREE.Clock();
    let animId: number;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Gentle levitation float
      boardGroup.position.y = Math.sin(elapsedTime * 1.5) * 0.15;

      // Smooth rotation with mouse influence
      boardGroup.rotation.x += (targetRotX - boardGroup.rotation.x) * 0.05;
      boardGroup.rotation.y += (targetRotY - boardGroup.rotation.y) * 0.05;
      boardGroup.rotation.z = Math.sin(elapsedTime * 0.8) * 0.04;

      // Energy rings pulsing rotation
      ring1.rotation.z = elapsedTime * 0.4;
      ring2.rotation.z = -elapsedTime * 0.25;
      ring1.scale.setScalar(1 + Math.sin(elapsedTime * 2) * 0.04);

      // Particles gentle drift
      particles.rotation.y = elapsedTime * 0.08;

      renderer.render(scene, camera);
    };
    animate();

    // Window Resize handling
    const handleResize = () => {
      if (!container) return;
      const newWidth = container.clientWidth || 460;
      const newHeight = container.clientHeight || 460;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} className="w-full h-full bg-transparent relative z-10" />;
};
