import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const Hero3DScene = () => {
    const containerRef = useRef(null);
    const [webGlSupported, setWebGlSupported] = useState(true);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        // Check WebGL support
        try {
            const canvas = document.createElement("canvas");
            const gl =
                canvas.getContext("webgl") ||
                canvas.getContext("experimental-webgl");
            if (!gl) {
                setWebGlSupported(false);
                return;
            }
        } catch {
            setWebGlSupported(false);
            return;
        }

        // Scene, Camera, Renderer
        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x050811, 0.025);

        const width = container.clientWidth || window.innerWidth;
        const height = container.clientHeight || 650;

        const camera = new THREE.PerspectiveCamera(45, width / height, 1, 1000);
        camera.position.set(22, 28, 35);
        camera.lookAt(0, 0, 0);

        const renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
        });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.2;
        container.appendChild(renderer.domElement);

        // Lighting
        const ambientLight = new THREE.AmbientLight(0x0b162c, 2.5);
        scene.add(ambientLight);

        const dirLight = new THREE.DirectionalLight(0x00f5ff, 2.0);
        dirLight.position.set(30, 40, 20);
        scene.add(dirLight);

        const pointLightLime = new THREE.PointLight(0xd4ff00, 3, 50);
        pointLightLime.position.set(-15, 10, -10);
        scene.add(pointLightLime);

        const pointLightCyan = new THREE.PointLight(0x00f5ff, 4, 60);
        pointLightCyan.position.set(15, 12, 15);
        scene.add(pointLightCyan);

        // Ground Grid
        const gridHelper = new THREE.GridHelper(70, 35, 0x00f5ff, 0x112240);
        gridHelper.position.y = -0.1;
        gridHelper.material.opacity = 0.4;
        gridHelper.material.transparent = true;
        scene.add(gridHelper);

        // Holographic Cyber City Monoliths (Stylized building blocks)
        const buildingGroup = new THREE.Group();
        const buildingMaterial = new THREE.MeshPhysicalMaterial({
            color: 0x0a1222,
            metalness: 0.8,
            roughness: 0.2,
            transparent: true,
            opacity: 0.85,
            wireframe: false,
        });
        const buildingEdgeMaterial = new THREE.LineBasicMaterial({
            color: 0x00f5ff,
            transparent: true,
            opacity: 0.35,
        });

        const buildingCoords = [
            [-18, -12, 6, 8, 14],
            [-22, -2, 5, 6, 18],
            [-16, 14, 7, 7, 12],
            [18, -14, 6, 6, 16],
            [20, 4, 7, 8, 20],
            [14, 18, 5, 5, 10],
            [-8, -20, 6, 6, 11],
            [8, -22, 5, 7, 13],
            [-20, 20, 6, 6, 9],
            [22, -22, 6, 6, 15],
        ];

        buildingCoords.forEach(([x, z, w, d, h]) => {
            const geom = new THREE.BoxGeometry(w, h, d);
            const mesh = new THREE.Mesh(geom, buildingMaterial);
            mesh.position.set(x, h / 2, z);
            buildingGroup.add(mesh);

            const edges = new THREE.EdgesGeometry(geom);
            const line = new THREE.LineSegments(edges, buildingEdgeMaterial);
            line.position.copy(mesh.position);
            buildingGroup.add(line);
        });
        scene.add(buildingGroup);

        // Glowing Road Spline Network
        const routes = [
            // Main arterial curve
            new THREE.CatmullRomCurve3([
                new THREE.Vector3(-30, 0.2, -15),
                new THREE.Vector3(-15, 0.2, -5),
                new THREE.Vector3(0, 0.2, 0),
                new THREE.Vector3(12, 0.2, 10),
                new THREE.Vector3(30, 0.2, 20),
            ]),
            // Cross highway curve
            new THREE.CatmullRomCurve3([
                new THREE.Vector3(-25, 0.2, 20),
                new THREE.Vector3(-8, 0.2, 8),
                new THREE.Vector3(0, 0.2, 0),
                new THREE.Vector3(8, 0.2, -10),
                new THREE.Vector3(25, 0.2, -22),
            ]),
            // Loop arterial
            new THREE.CatmullRomCurve3([
                new THREE.Vector3(-15, 0.2, -18),
                new THREE.Vector3(0, 0.2, -12),
                new THREE.Vector3(16, 0.2, -5),
                new THREE.Vector3(18, 0.2, 12),
                new THREE.Vector3(2, 0.2, 18),
                new THREE.Vector3(-15, 0.2, 10),
            ], true),
        ];

        // Render Roads
        routes.forEach((route, index) => {
            const points = route.getPoints(120);
            const roadGeometry = new THREE.BufferGeometry().setFromPoints(points);
            const roadMaterial = new THREE.LineBasicMaterial({
                color: index === 0 ? 0x00f5ff : index === 1 ? 0xd4ff00 : 0x6366f1,
                linewidth: 2,
                transparent: true,
                opacity: 0.75,
            });
            const roadLine = new THREE.Line(roadGeometry, roadMaterial);
            scene.add(roadLine);
        });

        // Vehicles
        const vehicles = [];
        const vehicleCount = 8;
        const carColors = [0x00f5ff, 0xd4ff00, 0x38bdf8, 0xa855f7];

        for (let i = 0; i < vehicleCount; i++) {
            const carGroup = new THREE.Group();

            // Car chassis
            const chassisGeom = new THREE.BoxGeometry(1.6, 0.5, 0.9);
            const color = carColors[i % carColors.length];
            const chassisMat = new THREE.MeshStandardMaterial({
                color: color,
                emissive: color,
                emissiveIntensity: 0.6,
                roughness: 0.2,
                metalness: 0.8,
            });
            const chassis = new THREE.Mesh(chassisGeom, chassisMat);
            chassis.position.y = 0.35;
            carGroup.add(chassis);

            // Car cabin
            const cabinGeom = new THREE.BoxGeometry(0.9, 0.4, 0.75);
            const cabinMat = new THREE.MeshStandardMaterial({
                color: 0x050a14,
                roughness: 0.1,
                metalness: 0.9,
            });
            const cabin = new THREE.Mesh(cabinGeom, cabinMat);
            cabin.position.set(-0.1, 0.7, 0);
            carGroup.add(cabin);

            // Headlight glow
            const headlight = new THREE.PointLight(0xffffff, 1.5, 6);
            headlight.position.set(0.9, 0.4, 0);
            carGroup.add(headlight);

            // Taillight glow
            const taillight = new THREE.PointLight(0xff0055, 1.2, 4);
            taillight.position.set(-0.9, 0.4, 0);
            carGroup.add(taillight);

            scene.add(carGroup);

            vehicles.push({
                mesh: carGroup,
                route: routes[i % routes.length],
                progress: (i / vehicleCount) + Math.random() * 0.1,
                speed: 0.0018 + (i % 3) * 0.0006,
            });
        }

        // Holographic Destination Beacons
        const beacons = [];
        const beaconPositions = [
            [-15, 0, -5],
            [12, 0, 10],
            [8, 0, -10],
            [-8, 0, 8],
        ];

        beaconPositions.forEach(([bx, by, bz], i) => {
            const beaconGroup = new THREE.Group();
            beaconGroup.position.set(bx, by, bz);

            // Glowing vertical beam
            const cylinderGeom = new THREE.CylinderGeometry(0.12, 0.12, 8, 16);
            const cylinderMat = new THREE.MeshBasicMaterial({
                color: i % 2 === 0 ? 0x00f5ff : 0xd4ff00,
                transparent: true,
                opacity: 0.6,
            });
            const beam = new THREE.Mesh(cylinderGeom, cylinderMat);
            beam.position.y = 4;
            beaconGroup.add(beam);

            // Pulse Ring
            const ringGeom = new THREE.RingGeometry(0.6, 1.2, 32);
            const ringMat = new THREE.MeshBasicMaterial({
                color: i % 2 === 0 ? 0x00f5ff : 0xd4ff00,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.8,
            });
            const ring = new THREE.Mesh(ringGeom, ringMat);
            ring.rotation.x = Math.PI / 2;
            ring.position.y = 0.05;
            beaconGroup.add(ring);

            scene.add(beaconGroup);
            beacons.push({ group: beaconGroup, ring: ring, beam: beam });
        });

        // Floating Ambient Particles
        const particleCount = 200;
        const particleGeom = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount * 3; i += 3) {
            positions[i] = (Math.random() - 0.5) * 60;
            positions[i + 1] = Math.random() * 20;
            positions[i + 2] = (Math.random() - 0.5) * 60;
        }

        particleGeom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        const particleMat = new THREE.PointsMaterial({
            color: 0x00f5ff,
            size: 0.35,
            transparent: true,
            opacity: 0.6,
        });
        const particles = new THREE.Points(particleGeom, particleMat);
        scene.add(particles);

        // Mouse Parallax
        let mouseX = 0;
        let mouseY = 0;
        let targetCameraX = 22;
        let targetCameraY = 28;

        const handleMouseMove = (e) => {
            const rect = container.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            mouseX = x * 14;
            mouseY = y * 8;
        };

        window.addEventListener("mousemove", handleMouseMove);

        // Resize handler
        const handleResize = () => {
            if (!container) return;
            const newW = container.clientWidth;
            const newH = container.clientHeight || 650;
            camera.aspect = newW / newH;
            camera.updateProjectionMatrix();
            renderer.setSize(newW, newH);
        };
        window.addEventListener("resize", handleResize);

        // Animation Loop
        let animationFrameId;
        let clock = new THREE.Clock();

        const animate = () => {
            animationFrameId = requestAnimationFrame(animate);
            const delta = clock.getDelta();
            const elapsed = clock.getElapsedTime();

            // Smooth camera easing
            targetCameraX = 22 + mouseX;
            targetCameraY = 28 - mouseY;
            camera.position.x += (targetCameraX - camera.position.x) * 0.05;
            camera.position.y += (targetCameraY - camera.position.y) * 0.05;
            camera.lookAt(0, 2, 0);

            // Animate vehicles along curves
            vehicles.forEach((v) => {
                v.progress = (v.progress + v.speed) % 1;
                const pos = v.route.getPointAt(v.progress);
                const tangent = v.route.getTangentAt(v.progress);

                v.mesh.position.copy(pos);
                // Orient vehicle to heading
                v.mesh.quaternion.setFromUnitVectors(
                    new THREE.Vector3(1, 0, 0),
                    tangent.clone().normalize()
                );
            });

            // Animate beacons
            beacons.forEach((b, i) => {
                const scale = 1 + Math.sin(elapsed * 3 + i) * 0.3;
                b.ring.scale.set(scale, scale, scale);
                b.beam.material.opacity = 0.4 + Math.sin(elapsed * 2 + i) * 0.3;
            });

            // Slow particle drift
            particles.rotation.y = elapsed * 0.02;

            renderer.render(scene, camera);
        };

        animate();

        return () => {
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("resize", handleResize);
            cancelAnimationFrame(animationFrameId);
            if (renderer.domElement && container.contains(renderer.domElement)) {
                container.removeChild(renderer.domElement);
            }
            renderer.dispose();
        };
    }, []);

    if (!webGlSupported) {
        return (
            <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-3xl bg-slate-950/80 p-8 border border-cyan-500/20">
                <div className="absolute inset-0 cyber-grid-cyan opacity-20" />
                <div className="relative z-10 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                        <span className="text-2xl font-bold">3D</span>
                    </div>
                    <p className="mt-4 text-lg font-bold text-white">Next-Gen Mobility Network</p>
                    <p className="mt-1 text-sm text-slate-400">Autonomous routes, shared intelligence, live tracking.</p>
                </div>
            </div>
        );
    }

    return (
        <div
            ref={containerRef}
            className="relative h-full w-full min-h-[550px] lg:min-h-[650px] cursor-grab active:cursor-grabbing select-none"
        />
    );
};

export default Hero3DScene;
