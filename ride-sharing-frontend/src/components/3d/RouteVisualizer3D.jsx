import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { Navigation, MapPin, Gauge, Shield, Clock } from "lucide-react";

const RouteVisualizer3D = ({
    pickup = "Origin",
    drop = "Destination",
    seats = 3,
    price = 250,
    time = "10:30 AM",
}) => {
    const canvasRef = useRef(null);

    useEffect(() => {
        const container = canvasRef.current;
        if (!container) return;

        const width = container.clientWidth || 400;
        const height = container.clientHeight || 280;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
        camera.position.set(0, 14, 18);
        camera.lookAt(0, 0, 0);

        const renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
        });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        container.appendChild(renderer.domElement);

        // Lighting
        const ambient = new THREE.AmbientLight(0xffffff, 1.2);
        scene.add(ambient);

        const lightCyan = new THREE.PointLight(0x00f5ff, 4, 30);
        lightCyan.position.set(-6, 8, 4);
        scene.add(lightCyan);

        const lightLime = new THREE.PointLight(0xd4ff00, 4, 30);
        lightLime.position.set(6, 8, 4);
        scene.add(lightLime);

        // Grid Plane
        const grid = new THREE.GridHelper(24, 16, 0x00f5ff, 0x1e293b);
        grid.position.y = -0.05;
        grid.material.opacity = 0.25;
        grid.material.transparent = true;
        scene.add(grid);

        // Route Spline
        const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-7, 0, 2),
            new THREE.Vector3(-3.5, 0, -2.5),
            new THREE.Vector3(1, 0, 3),
            new THREE.Vector3(7, 0, -1),
        ]);

        const points = curve.getPoints(80);
        const routeGeom = new THREE.BufferGeometry().setFromPoints(points);
        const routeMat = new THREE.LineBasicMaterial({
            color: 0x00f5ff,
            linewidth: 3,
            transparent: true,
            opacity: 0.85,
        });
        const routeLine = new THREE.Line(routeGeom, routeMat);
        scene.add(routeLine);

        // Start & End Holographic Waypoints
        const startPoint = curve.getPointAt(0);
        const endPoint = curve.getPointAt(1);

        const createWaypoint = (pos, color) => {
            const group = new THREE.Group();
            group.position.copy(pos);

            // Ring
            const ringGeom = new THREE.RingGeometry(0.4, 0.7, 32);
            const ringMat = new THREE.MeshBasicMaterial({
                color: color,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.9,
            });
            const ring = new THREE.Mesh(ringGeom, ringMat);
            ring.rotation.x = Math.PI / 2;
            group.add(ring);

            // Center beacon pillar
            const cylinderGeom = new THREE.CylinderGeometry(0.08, 0.08, 2.5, 16);
            const cylinderMat = new THREE.MeshBasicMaterial({
                color: color,
                transparent: true,
                opacity: 0.7,
            });
            const pillar = new THREE.Mesh(cylinderGeom, cylinderMat);
            pillar.position.y = 1.25;
            group.add(pillar);

            scene.add(group);
            return { group, ring };
        };

        const startWaypoint = createWaypoint(startPoint, 0x00f5ff);
        const endWaypoint = createWaypoint(endPoint, 0xd4ff00);

        // Animated Vehicle Mesh
        const vehicleGroup = new THREE.Group();
        const chassisGeom = new THREE.BoxGeometry(1.2, 0.4, 0.65);
        const chassisMat = new THREE.MeshStandardMaterial({
            color: 0x00f5ff,
            emissive: 0x00f5ff,
            emissiveIntensity: 0.5,
            metalness: 0.8,
            roughness: 0.2,
        });
        const chassis = new THREE.Mesh(chassisGeom, chassisMat);
        chassis.position.y = 0.25;
        vehicleGroup.add(chassis);

        const cabinGeom = new THREE.BoxGeometry(0.65, 0.3, 0.55);
        const cabinMat = new THREE.MeshStandardMaterial({
            color: 0x070d18,
            metalness: 0.9,
            roughness: 0.1,
        });
        const cabin = new THREE.Mesh(cabinGeom, cabinMat);
        cabin.position.set(-0.05, 0.5, 0);
        vehicleGroup.add(cabin);

        // Headlight beam
        const headlight = new THREE.PointLight(0xffffff, 2, 5);
        headlight.position.set(0.65, 0.3, 0);
        vehicleGroup.add(headlight);

        scene.add(vehicleGroup);

        // Resize handler
        const handleResize = () => {
            if (!container) return;
            const w = container.clientWidth;
            const h = container.clientHeight || 280;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
        };
        window.addEventListener("resize", handleResize);

        // Animation
        let animId;
        let progress = 0;
        let clock = new THREE.Clock();

        const animate = () => {
            animId = requestAnimationFrame(animate);
            const elapsed = clock.getElapsedTime();

            progress = (progress + 0.004) % 1;
            const currentPos = curve.getPointAt(progress);
            const tangent = curve.getTangentAt(progress);

            vehicleGroup.position.copy(currentPos);
            vehicleGroup.quaternion.setFromUnitVectors(
                new THREE.Vector3(1, 0, 0),
                tangent.clone().normalize()
            );

            // Pulsing rings
            const pulse = 1 + Math.sin(elapsed * 4) * 0.25;
            startWaypoint.ring.scale.set(pulse, pulse, pulse);
            endWaypoint.ring.scale.set(pulse, pulse, pulse);

            // Subtle camera sway
            camera.position.x = Math.sin(elapsed * 0.4) * 1.5;
            camera.lookAt(0, 0, 0);

            renderer.render(scene, camera);
        };

        animate();

        return () => {
            window.removeEventListener("resize", handleResize);
            cancelAnimationFrame(animId);
            if (renderer.domElement && container.contains(renderer.domElement)) {
                container.removeChild(renderer.domElement);
            }
            renderer.dispose();
        };
    }, []);

    return (
        <div className="relative w-full overflow-hidden rounded-3xl border border-cyan-500/20 bg-slate-950/80 p-5 backdrop-blur-xl">
            {/* Top HUD */}
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-400">
                        <Navigation size={14} className="animate-pulse" />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            3D Route Telemetry
                        </p>
                        <p className="text-xs font-bold text-white">Live Trajectory Simulation</p>
                    </div>
                </div>
                <div className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold text-emerald-400 border border-emerald-500/20">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                    ACTIVE ROUTE
                </div>
            </div>

            {/* 3D Canvas Area */}
            <div ref={canvasRef} className="relative h-[220px] w-full" />

            {/* Bottom Route Details */}
            <div className="mt-2 grid grid-cols-2 gap-3 border-t border-slate-800/80 pt-3 sm:grid-cols-4">
                <div className="rounded-xl bg-slate-900/60 p-2.5 border border-slate-800/60">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-cyan-400">
                        <MapPin size={12} />
                        Pickup
                    </div>
                    <p className="mt-1 truncate text-xs font-bold text-white">{pickup}</p>
                </div>
                <div className="rounded-xl bg-slate-900/60 p-2.5 border border-slate-800/60">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-lime-400">
                        <MapPin size={12} />
                        Drop
                    </div>
                    <p className="mt-1 truncate text-xs font-bold text-white">{drop}</p>
                </div>
                <div className="rounded-xl bg-slate-900/60 p-2.5 border border-slate-800/60">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-slate-400">
                        <Clock size={12} />
                        Time
                    </div>
                    <p className="mt-1 text-xs font-bold text-white">{time}</p>
                </div>
                <div className="rounded-xl bg-cyan-500/10 p-2.5 border border-cyan-500/20">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-cyan-400">
                        <Gauge size={12} />
                        Fare
                    </div>
                    <p className="mt-1 text-xs font-extrabold text-cyan-300">₹{price} / seat</p>
                </div>
            </div>
        </div>
    );
};

export default RouteVisualizer3D;
