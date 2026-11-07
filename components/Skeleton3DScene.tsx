import React, { useRef, useEffect, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TransformControls } from 'three/addons/controls/TransformControls.js';
import { LIMB_CONNECTIONS, HAND_CONNECTIONS } from '../constants';

interface Skeleton3DSceneProps {
    joints: {x:number, y:number}[];
    zDepth: Record<string, number>;
    depthEnabled: boolean;
    onJointsChange: (joints: {x:number, y:number}[]) => void;
    subTab: 'body' | 'face' | 'hands' | 'multi';
    showHead?: boolean;
    showFeet?: boolean;
}

export const Skeleton3DScene: React.FC<Skeleton3DSceneProps> = ({ 
    joints, zDepth, depthEnabled, onJointsChange, subTab, showHead = true, showFeet = true
}) => {
    const mountRef = useRef<HTMLDivElement>(null);
    const sceneRef = useRef<THREE.Scene | null>(null);
    const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
    const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
    const controlsRef = useRef<OrbitControls | null>(null);
    const transformRef = useRef<TransformControls | null>(null);
    const jointsGroupRef = useRef<THREE.Group>(new THREE.Group());
    const meshesRef = useRef<THREE.Mesh[]>([]);
    const raycaster = useRef(new THREE.Raycaster());
    const mouse = useRef(new THREE.Vector2());
    const animationFrameId = useRef<number | null>(null);

    const SCALE = 0.15;
    const OFFSET_X = 100;
    const OFFSET_Y = 125;

    const getPos3D = useCallback((j: {x:number, y:number}, index: number) => {
        if (!j) return new THREE.Vector3(0,0,0);
        const x = (j.x - OFFSET_X) * SCALE;
        const y = -(j.y - OFFSET_Y) * SCALE;
        let z = 0;
        if (depthEnabled && subTab === 'body') {
            if ([2,3,4].includes(index)) z = zDepth.rightArm || 0; 
            else if ([5,6,7].includes(index)) z = zDepth.leftArm || 0;
            else if (index === 0 || (index >= 25)) z = zDepth.head || 0;
            else if ([9,10,11,22,23,24].includes(index)) z = zDepth.rightLeg || 0;
            else if ([12,13,14,19,20,21].includes(index)) z = zDepth.leftLeg || 0;
            else z = zDepth.torso || 0;
        }
        return new THREE.Vector3(x, y, z * 0.5);
    }, [depthEnabled, subTab, zDepth]);

    const updateFrom3D = useCallback(() => {
        const newJoints = [...joints];
        meshesRef.current.forEach((mesh, i) => {
            if (!mesh) return;
            const worldPos = new THREE.Vector3();
            mesh.getWorldPosition(worldPos);
            newJoints[i] = {
                x: (worldPos.x / SCALE) + OFFSET_X,
                y: -(worldPos.y / SCALE) + OFFSET_Y
            };
        });
        onJointsChange(newJoints);
    }, [joints, onJointsChange]);

    useEffect(() => {
        if (!mountRef.current) return;
        const w = mountRef.current.clientWidth;
        const h = mountRef.current.clientHeight;
        const scene = new THREE.Scene();
        scene.background = new THREE.Color('#000000');
        scene.add(jointsGroupRef.current);
        sceneRef.current = scene;

        const grid = new THREE.PolarGridHelper(30, 16, 8, 64, 0x333333, 0x111111);
        grid.position.y = -20;
        scene.add(grid);

        const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 1000);
        camera.position.set(20, 20, 50);
        cameraRef.current = camera;

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(w, h);
        renderer.setPixelRatio(window.devicePixelRatio);
        mountRef.current.appendChild(renderer.domElement);
        rendererRef.current = renderer;

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controlsRef.current = controls;

        const transformControls = new TransformControls(camera, renderer.domElement);
        transformControls.addEventListener('dragging-changed', (event) => {
            if (controlsRef.current) controlsRef.current.enabled = !event.value;
            if (!event.value) updateFrom3D();
        });
        scene.add(transformControls.getHelper());
        transformRef.current = transformControls;

        const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.8);
        scene.add(hemiLight);

        const animate = () => {
            if (!rendererRef.current || !sceneRef.current || !cameraRef.current) return;
            animationFrameId.current = requestAnimationFrame(animate);
            if (controlsRef.current) controlsRef.current.update();
            rendererRef.current.render(sceneRef.current, cameraRef.current);
        };
        animate();

        const handleMouseDown = (event: MouseEvent) => {
            if (!rendererRef.current || !cameraRef.current || !transformRef.current) return;
            const rect = rendererRef.current.domElement.getBoundingClientRect();
            mouse.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
            mouse.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

            raycaster.current.setFromCamera(mouse.current, cameraRef.current);
            const validTargets = meshesRef.current.filter(m => m && m.parent);
            const intersects = raycaster.current.intersectObjects(validTargets);
            if (intersects.length > 0) {
                transformRef.current.attach(intersects[0].object);
            } else if (!transformRef.current.dragging) {
                transformRef.current.detach();
            }
        };

        renderer.domElement.addEventListener('mousedown', handleMouseDown);

        return () => {
            if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
            renderer.domElement.removeEventListener('mousedown', handleMouseDown);
            if (transformRef.current) transformRef.current.detach();
            if (rendererRef.current && mountRef.current) {
                mountRef.current.removeChild(rendererRef.current.domElement);
                rendererRef.current.dispose();
            }
            sceneRef.current = null;
            rendererRef.current = null;
            cameraRef.current = null;
            controlsRef.current = null;
            transformRef.current = null;
        };
    }, []);

    useEffect(() => {
        if (transformRef.current) transformRef.current.detach();
        jointsGroupRef.current.clear();
        meshesRef.current = [];
        const matJoint = new THREE.MeshPhysicalMaterial({ color: 0x6366f1, emissive: 0x4338ca, emissiveIntensity: 0.2 });
        const matBone = new THREE.MeshStandardMaterial({ color: 0x333333, transparent: true, opacity: 0.4 });
        
        joints.forEach((j, i) => {
            if (subTab === 'body') {
                // Keep joint 0 (Nose/Head anchor) always visible in body mode
                if (i >= 25) return;
                if (!showFeet && (i >= 19 && i <= 24)) return;
                if (i >= 15 && i <= 18) return; 
            }
            
            const pos = getPos3D(j, i);
            const size = (i === 1 || i === 8 || i === 0) ? 0.6 : 0.3;
            const geo = new THREE.SphereGeometry(size, 16, 16);
            const mesh = new THREE.Mesh(geo, matJoint);
            mesh.position.copy(pos);
            mesh.userData = { index: i };
            jointsGroupRef.current.add(mesh);
            meshesRef.current[i] = mesh;
        });

        const connections = subTab === 'hands' ? HAND_CONNECTIONS : LIMB_CONNECTIONS;
        connections.forEach((conn) => {
            const s = conn[0] as number;
            const e = conn[1] as number;
            if (!joints[s] || !joints[e]) return;
            
            if (subTab === 'body') {
                // Keep neck bone visible even if head is hidden
                const feetIndices = [19, 20, 21, 22, 23, 24];
                if (!showFeet && (feetIndices.includes(s) || feetIndices.includes(e))) return;
            }

            const start = getPos3D(joints[s], s);
            const end = getPos3D(joints[e], e);
            const dist = start.distanceTo(end);
            // Increased radius from 0.08 to 0.12 for more robust connections
            const geo = new THREE.CylinderGeometry(0.12, 0.12, dist, 8);
            const mesh = new THREE.Mesh(geo, matBone);
            const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
            mesh.position.copy(mid);
            mesh.lookAt(end);
            mesh.rotateX(Math.PI / 2);
            jointsGroupRef.current.add(mesh);
        });
    }, [joints, subTab, getPos3D, showHead, showFeet]);

    return (
        <div ref={mountRef} className="w-full h-full relative cursor-crosshair">
            <div className="absolute top-4 left-4 z-10 bg-zinc-900/80 backdrop-blur-md border border-zinc-700 p-2 rounded-lg pointer-events-none">
                <div className="text-[9px] font-black uppercase text-zinc-400 tracking-widest mb-1">3D Manipulation Mode</div>
                <div className="text-[8px] text-zinc-500">Click joint to select • Drag arrows to pose</div>
            </div>
        </div>
    );
};