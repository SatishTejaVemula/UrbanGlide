import React, { useEffect, useRef } from "react";
import * as THREE from "three";

const MobilityParticles = ({ count = 75, color = 0x00f5ff }) => {
    const containerRef = useRef(null);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(50, w / h, 1, 1000);
        camera.position.z = 200;

        const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true });
        renderer.setSize(w, h);
        renderer.setPixelRatio(1);
        container.appendChild(renderer.domElement);

        const geom = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);
        const velocities = [];

        for (let i = 0; i < count * 3; i += 3) {
            positions[i] = (Math.random() - 0.5) * 300;
            positions[i + 1] = (Math.random() - 0.5) * 200;
            positions[i + 2] = (Math.random() - 0.5) * 150;
            velocities.push({
                x: (Math.random() - 0.5) * 0.15,
                y: (Math.random() - 0.5) * 0.15,
                z: (Math.random() - 0.5) * 0.1,
            });
        }

        geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        const mat = new THREE.PointsMaterial({
            color: color,
            size: 2.2,
            transparent: true,
            opacity: 0.45,
            blending: THREE.AdditiveBlending,
        });

        const points = new THREE.Points(geom, mat);
        scene.add(points);

        let animId;
        const animate = () => {
            animId = requestAnimationFrame(animate);
            const pos = points.geometry.attributes.position.array;

            for (let i = 0; i < count; i++) {
                pos[i * 3] += velocities[i].x;
                pos[i * 3 + 1] += velocities[i].y;
                pos[i * 3 + 2] += velocities[i].z;

                if (pos[i * 3] > 150 || pos[i * 3] < -150) velocities[i].x *= -1;
                if (pos[i * 3 + 1] > 100 || pos[i * 3 + 1] < -100) velocities[i].y *= -1;
                if (pos[i * 3 + 2] > 75 || pos[i * 3 + 2] < -75) velocities[i].z *= -1;
            }

            points.geometry.attributes.position.needsUpdate = true;
            points.rotation.y += 0.0005;
            renderer.render(scene, camera);
        };

        animate();

        const handleResize = () => {
            if (!container) return;
            const newW = container.clientWidth;
            const newH = container.clientHeight;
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
    }, [count, color]);

    return (
        <div
            ref={containerRef}
            className="pointer-events-none absolute inset-0 overflow-hidden"
            style={{ zIndex: 0 }}
        />
    );
};

export default MobilityParticles;
