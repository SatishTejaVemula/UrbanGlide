import React, { useEffect, useRef } from "react";
import * as THREE from "three";

const VehicleShowcase3D = ({ color = 0x00f5ff, title = "Next-Gen Cruiser" }) => {
    const containerRef = useRef(null);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const w = container.clientWidth || 300;
        const h = container.clientHeight || 220;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
        camera.position.set(4, 3, 5);
        camera.lookAt(0, 0.4, 0);

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(w, h);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        container.appendChild(renderer.domElement);

        // Lights
        const ambient = new THREE.AmbientLight(0xffffff, 1.5);
        scene.add(ambient);

        const pointCyan = new THREE.PointLight(0x00f5ff, 4, 20);
        pointCyan.position.set(3, 4, 3);
        scene.add(pointCyan);

        const pointLime = new THREE.PointLight(0xd4ff00, 3, 20);
        pointLime.position.set(-3, 3, -3);
        scene.add(pointLime);

        // Vehicle Model Group
        const vehicleGroup = new THREE.Group();

        // Holographic pedestal disc
        const pedestalGeom = new THREE.CylinderGeometry(2, 2.2, 0.1, 32);
        const pedestalMat = new THREE.MeshStandardMaterial({
            color: 0x0b1528,
            metalness: 0.9,
            roughness: 0.1,
        });
        const pedestal = new THREE.Mesh(pedestalGeom, pedestalMat);
        pedestal.position.y = -0.05;
        scene.add(pedestal);

        const ringGeom = new THREE.RingGeometry(1.9, 2.1, 32);
        const ringMat = new THREE.MeshBasicMaterial({
            color: 0x00f5ff,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.8,
        });
        const ring = new THREE.Mesh(ringGeom, ringMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.01;
        scene.add(ring);

        // Car Body
        const bodyGeom = new THREE.BoxGeometry(2.4, 0.6, 1.2);
        const bodyMat = new THREE.MeshStandardMaterial({
            color: color,
            emissive: color,
            emissiveIntensity: 0.3,
            metalness: 0.85,
            roughness: 0.15,
        });
        const body = new THREE.Mesh(bodyGeom, bodyMat);
        body.position.y = 0.5;
        vehicleGroup.add(body);

        // Cabin
        const cabinGeom = new THREE.BoxGeometry(1.2, 0.5, 1.0);
        const cabinMat = new THREE.MeshStandardMaterial({
            color: 0x060b14,
            metalness: 0.95,
            roughness: 0.05,
        });
        const cabin = new THREE.Mesh(cabinGeom, cabinMat);
        cabin.position.set(-0.15, 0.95, 0);
        vehicleGroup.add(cabin);

        // Wheels
        const wheelGeom = new THREE.CylinderGeometry(0.32, 0.32, 0.25, 24);
        const wheelMat = new THREE.MeshStandardMaterial({
            color: 0x111827,
            metalness: 0.8,
            roughness: 0.3,
        });
        const wheelRimMat = new THREE.MeshBasicMaterial({ color: 0x00f5ff });

        const wheelPositions = [
            [-0.75, 0.32, 0.62],
            [0.75, 0.32, 0.62],
            [-0.75, 0.32, -0.62],
            [0.75, 0.32, -0.62],
        ];

        wheelPositions.forEach(([wx, wy, wz]) => {
            const wheel = new THREE.Mesh(wheelGeom, wheelMat);
            wheel.rotation.x = Math.PI / 2;
            wheel.position.set(wx, wy, wz);
            vehicleGroup.add(wheel);

            const rim = new THREE.Mesh(
                new THREE.RingGeometry(0.12, 0.22, 16),
                wheelRimMat
            );
            rim.position.set(wx, wy, wz > 0 ? wz + 0.13 : wz - 0.13);
            if (wz < 0) rim.rotation.y = Math.PI;
            vehicleGroup.add(rim);
        });

        // Headlight glow
        const headlight = new THREE.PointLight(0xffffff, 2, 6);
        headlight.position.set(1.3, 0.55, 0);
        vehicleGroup.add(headlight);

        scene.add(vehicleGroup);

        // Animation
        let animId;
        let clock = new THREE.Clock();

        const animate = () => {
            animId = requestAnimationFrame(animate);
            const elapsed = clock.getElapsedTime();

            vehicleGroup.rotation.y = elapsed * 0.7;
            ring.rotation.z = -elapsed * 0.5;

            // Subtle float
            vehicleGroup.position.y = Math.sin(elapsed * 2) * 0.06;

            renderer.render(scene, camera);
        };

        animate();

        const handleResize = () => {
            if (!container) return;
            const newW = container.clientWidth;
            const newH = container.clientHeight || 220;
            camera.aspect = newW / newH;
            camera.updateProjectionMatrix();
            renderer.setSize(newW, newH);
        };
        window.addEventListener("resize", handleResize);

        return () => {
            window.removeEventListener("resize", handleResize);
            cancelAnimationFrame(animId);
            if (renderer.domElement && container.contains(renderer.domElement)) {
                container.removeChild(renderer.domElement);
            }
            renderer.dispose();
        };
    }, [color]);

    return (
        <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/[0.08] bg-slate-950/60 p-4">
            <div ref={containerRef} className="h-[180px] w-full cursor-grab active:cursor-grabbing" />
            <div className="mt-2 text-center">
                <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-400">
                    Hologram Active
                </span>
                <p className="text-xs font-bold text-white">{title}</p>
            </div>
        </div>
    );
};

export default VehicleShowcase3D;
