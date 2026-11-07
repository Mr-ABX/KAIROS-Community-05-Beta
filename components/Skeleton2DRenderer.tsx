import React, { useState, useRef, useMemo } from 'react';
import { LIMB_CONNECTIONS, HAND_CONNECTIONS } from '../constants';

interface Skeleton2DRendererProps {
    joints: { x: number, y: number }[];
    onJointsChange: (joints: { x: number, y: number }[]) => void;
    enableIK: boolean;
    subTab: 'body' | 'face' | 'hands' | 'multi';
    isDimmed?: boolean;
    faceAnatomy: any;
    showHands?: boolean;
    showHead?: boolean;
    showFeet?: boolean;
    handJoints?: { x: number, y: number }[];
}

const solveIK = (root: {x:number, y:number}, joint: {x:number, y:number}, effector: {x:number, y:number}, target: {x:number, y:number}) => {
    const L1 = Math.hypot(joint.x - root.x, joint.y - root.y);
    const L2 = Math.hypot(effector.x - joint.x, effector.y - joint.y);
    const dist = Math.hypot(target.x - root.x, target.y - root.y);
    const validDist = Math.min(dist, L1 + L2 - 0.01); 
    const angleT = Math.atan2(target.y - root.y, target.x - root.x);
    const cosAngle1 = (L1 * L1 + validDist * validDist - L2 * L2) / (2 * L1 * validDist);
    const angle1 = Math.acos(Math.max(-1, Math.min(1, cosAngle1)));
    const currentCross = (joint.x - root.x) * (effector.y - root.y) - (joint.y - root.y) * (effector.x - root.x);
    const direction = currentCross >= 0 ? 1 : -1;
    return { x: root.x + L1 * Math.cos(angleT + direction * angle1), y: root.y + L1 * Math.sin(angleT + direction * angle1) };
};

export const Skeleton2DRenderer: React.FC<Skeleton2DRendererProps> = ({ 
    joints, onJointsChange, enableIK, subTab, isDimmed = false, faceAnatomy, 
    showHands = true, showHead = true, showFeet = true, handJoints = []
}) => {
    const [draggingId, setDraggingId] = useState<number | null>(null);
    const svgRef = useRef<SVGSVGElement>(null);
    const SKELETON_STYLES = { right: '#00FFFF', left: '#FF00FF', center: '#FFFFFF', face: '#FF0000', hand: '#6366f1' };

    const viewBox = useMemo(() => {
        // Expanded face viewBox to ensure chin (y=180) and top (y=20) are fully visible with padding
        if (subTab === 'face') return "20 0 160 200"; 
        if (subTab === 'hands') return "0 0 200 250"; 
        return "0 -30 200 280";
    }, [subTab]);

    const handlePointerDown = (e: React.PointerEvent, index: number) => {
        if (isDimmed) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        setDraggingId(index);
    };

    const handlePointerMove = (e: React.PointerEvent) => {
        if (draggingId === null || !svgRef.current || isDimmed || !joints[draggingId]) return;
        const rect = svgRef.current.getBoundingClientRect();
        const [vbX, vbY, vbW, vbH] = viewBox.split(' ').map(Number);
        const x = vbX + (e.clientX - rect.left) * (vbW / rect.width);
        const y = vbY + (e.clientY - rect.top) * (vbH / rect.height);
        
        const target = { x, y };
        const newJoints = [...joints];
        if (enableIK && subTab !== 'hands' && subTab !== 'face') {
            if (draggingId === 4) newJoints[3] = solveIK(newJoints[2], newJoints[3], newJoints[4], target); 
            else if (draggingId === 7) newJoints[6] = solveIK(newJoints[5], newJoints[6], newJoints[7], target); 
            else if (draggingId === 11) newJoints[10] = solveIK(newJoints[9], newJoints[10], newJoints[11], target); 
            else if (draggingId === 14) newJoints[13] = solveIK(newJoints[12], newJoints[13], newJoints[14], target);
        }
        newJoints[draggingId] = target;
        onJointsChange(newJoints);
    };

    const handlePointerUp = (e: React.PointerEvent) => {
        if (isDimmed) return;
        e.currentTarget.releasePointerCapture(e.pointerId);
        setDraggingId(null);
    };

    const Bone = ({ s, e, color = SKELETON_STYLES.center }: any) => {
        if (!joints[s] || !joints[e]) return null;
        return <line x1={joints[s].x} y1={joints[s].y} x2={joints[e].x} y2={joints[e].y} stroke={color} strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />;
    };

    const Joint = ({ i, radius=2, fill=SKELETON_STYLES.center }: any) => {
        if (!joints[i]) return null;
        return (
            <g className={isDimmed ? 'opacity-20' : 'cursor-grab active:cursor-grabbing group'}>
                <circle cx={joints[i].x} cy={joints[i].y} r={12} fill="transparent" onPointerDown={(e) => handlePointerDown(e, i)} />
                <circle cx={joints[i].x} cy={joints[i].y} r={draggingId === i ? radius * 1.5 : radius} fill={fill} stroke="rgba(255,255,255,0.3)" strokeWidth="0.5" className="pointer-events-none transition-all group-hover:scale-125" />
            </g>
        );
    };

    const renderHandOverlay = () => {
        if (subTab !== 'hands' || !joints[0]) return null;
        
        const palmPoints = [joints[0], joints[1], joints[5], joints[9], joints[13], joints[17]];
        const palmPath = `M ${palmPoints.map(p => `${p.x},${p.y}`).join(' L ')} Z`;

        return (
            <g className="pointer-events-none opacity-40">
                <path d={palmPath} fill="rgba(99, 102, 241, 0.05)" stroke="rgba(99, 102, 241, 0.2)" strokeWidth="1" />
                {[2, 6, 10, 14, 18].map(idx => (
                    <circle key={idx} cx={joints[idx].x} cy={joints[idx].y} r={4} fill="rgba(255,255,255,0.05)" stroke="white" strokeWidth="0.5" strokeDasharray="1 1" />
                ))}
            </g>
        );
    };

    const renderBodyHands = () => {
        if (!showHands || subTab !== 'body' || !joints[4] || !joints[7] || handJoints.length === 0) return null;
        
        const transformJoint = (pt: {x:number, y:number}, anchor: {x:number, y:number}, angle: number, scale: number, flipX: boolean) => {
            const origin = handJoints[0];
            let dx = (pt.x - origin.x) * scale;
            let dy = (pt.y - origin.y) * scale;
            
            if (flipX) dx = -dx;

            const rx = dx * Math.cos(angle) - dy * Math.sin(angle);
            const ry = dx * Math.sin(angle) + dy * Math.cos(angle);

            return { x: anchor.x + rx, y: anchor.y + ry };
        };

        const renderHandAtWrist = (wristIdx: number, elbowIdx: number, side: 'left' | 'right') => {
            const wrist = joints[wristIdx];
            const elbow = joints[elbowIdx];
            const color = side === 'left' ? SKELETON_STYLES.left : SKELETON_STYLES.right;
            
            const forearmAngle = Math.atan2(wrist.y - elbow.y, wrist.x - elbow.x);
            const rotation = forearmAngle + Math.PI/2; 
            const scale = 0.18; // Slightly increased for even better visibility

            const mappedJoints = handJoints.map(pt => transformJoint(pt, wrist, rotation, scale, side === 'right'));

            return (
                <g key={side} className="opacity-80 pointer-events-none transition-opacity duration-500">
                    {HAND_CONNECTIONS.map(([s, e, _]) => (
                        <line 
                            key={`${s}-${e}`}
                            x1={mappedJoints[s].x} y1={mappedJoints[s].y} 
                            x2={mappedJoints[e].x} y2={mappedJoints[e].y} 
                            stroke={color} strokeWidth="1.8" 
                        />
                    ))}
                    {mappedJoints.map((j, idx) => (
                        <circle 
                            key={idx} 
                            cx={j.x} cy={j.y} 
                            r={idx === 0 ? 1.5 : 1} 
                            fill={idx === 0 ? 'white' : color} 
                        />
                    ))}
                </g>
            );
        };

        return (
            <g>
                {renderHandAtWrist(4, 3, 'right')}
                {renderHandAtWrist(7, 6, 'left')}
            </g>
        );
    };

    const renderFaceOverlay = () => {
        if (!showHead && subTab === 'body') return null;
        
        const noseJoint = joints[0] || { x: 100, y: 30 };
        const isFaceZoomed = subTab === 'face';
        const cx = isFaceZoomed ? 100 : noseJoint.x;
        const scale = isFaceZoomed ? 1.0 : 0.25;
        
        const cy = isFaceZoomed ? 100 : noseJoint.y - (80 * scale); 

        const silhouettePath = `
            M ${cx} ${cy - 80 * scale}
            C ${cx - 40 * scale} ${cy - 80 * scale}, ${cx - 60 * scale} ${cy - 40 * scale}, ${cx - 60 * scale} ${cy}
            C ${cx - 60 * scale} ${cy + 60 * scale}, ${cx - 30 * scale} ${cy + 80 * scale}, ${cx} ${cy + 80 * scale}
            C ${cx + 30 * scale} ${cy + 80 * scale}, ${cx + 60 * scale} ${cy + 60 * scale}, ${cx + 60 * scale} ${cy}
            C ${cx + 60 * scale} ${cy - 40 * scale}, ${cx + 40 * scale} ${cy - 80 * scale}, ${cx} ${cy - 80 * scale}
        `;

        const jawPath = `
            M ${cx - 60 * scale} ${cy} 
            Q ${cx - faceAnatomy.jawWidth/2 * scale} ${cy + 80 * scale}, ${cx} ${cy + 80 * scale} 
            Q ${cx + faceAnatomy.jawWidth/2 * scale} ${cy + 80 * scale}, ${cx + 60 * scale} ${cy}
        `;

        const lipPath = `
            M ${cx - 15 * scale} ${cy + 40 * scale} 
            Q ${cx} ${cy + (40 + faceAnatomy.lipFullness/10) * scale}, ${cx + 15 * scale} ${cy + 40 * scale} 
            Q ${cx} ${cy + (40 - faceAnatomy.lipFullness/10) * scale}, ${cx - 15 * scale} ${cy + 40 * scale}
        `;

        const neckPath = !isFaceZoomed && joints[1] ? (
            <path 
                d={`M ${cx - 18 * scale} ${cy + 78 * scale} L ${joints[1].x - 5} ${joints[1].y} M ${cx + 18 * scale} ${cy + 78 * scale} L ${joints[1].x + 5} ${joints[1].y}`} 
                fill="none" 
                stroke="rgba(255,255,255,0.1)" 
                strokeWidth={1 * scale} 
                strokeDasharray="2 2"
            />
        ) : null;

        return (
            <g className="transition-all duration-700 pointer-events-none">
                {neckPath}
                <path d={silhouettePath} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={1 * scale} strokeDasharray={isFaceZoomed ? "none" : "2 2"} />
                <path d={jawPath} fill="none" stroke="rgba(236,72,153,0.3)" strokeWidth={2 * scale} className="transition-all duration-500" />
                <g className="transition-all duration-500">
                    <ellipse cx={cx - 30 * scale} cy={cy - 20 * scale} rx={10 * (faceAnatomy.eyeWidth/50) * scale} ry={5 * (faceAnatomy.eyeHeight/40) * scale} fill="none" stroke="white" strokeWidth={1.5 * scale} />
                    <circle cx={cx - 30 * scale} cy={cy - 20 * scale} r={2 * scale} fill="white" />
                    <ellipse cx={cx + 30 * scale} cy={cy - 20 * scale} rx={10 * (faceAnatomy.eyeWidth/50) * scale} ry={5 * (faceAnatomy.eyeHeight/40) * scale} fill="none" stroke="white" strokeWidth={1.5 * scale} />
                    <circle cx={cx + 30 * scale} cy={cy - 20 * scale} r={2 * scale} fill="white" />
                </g>
                <path d={`M ${cx - 40 * scale} ${cy - (30 + (faceAnatomy.browAngle-50)/5) * scale} L ${cx - 20 * scale} ${cy - 32 * scale}`} stroke="rgba(236,72,153,0.8)" strokeWidth={2 * scale} fill="none" />
                <path d={`M ${cx + 20 * scale} ${cy - 32 * scale} L ${cx + 40 * scale} ${cy - (30 + (faceAnatomy.browAngle-50)/5) * scale}`} stroke="rgba(236,72,153,0.8)" strokeWidth={2 * scale} fill="none" />
                <path d={`M ${cx} ${cy - 25 * scale} L ${cx} ${cy + (10 + (faceAnatomy.noseBridge-30)/5) * scale}`} stroke="rgba(255,255,255,0.4)" strokeWidth={1 * scale} />
                <path d={lipPath} fill="rgba(236,72,153,0.1)" stroke="rgba(236,72,153,0.9)" strokeWidth={2 * scale} />
            </g>
        );
    };

    if (subTab === 'hands') {
        return (
            <svg ref={svgRef} viewBox={viewBox} className="w-full h-full touch-none select-none transition-all duration-500" onPointerMove={handlePointerMove} onPointerUp={handlePointerUp}>
                <rect width="200" height="250" fill="transparent" />
                {renderHandOverlay()}
                {HAND_CONNECTIONS.map(([s, e, color]) => <Bone key={`${s}-${e}`} s={s} e={e} color={color} />)}
                {joints.map((_, i) => (
                    <Joint key={i} i={i} radius={i === 0 ? 4 : 2.5} fill={i === 0 ? '#FFFFFF' : SKELETON_STYLES.hand} />
                ))}
            </svg>
        );
    }

    return (
        <svg ref={svgRef} viewBox={viewBox} className="w-full h-full touch-none select-none transition-all duration-500" onPointerMove={handlePointerMove} onPointerUp={handlePointerUp}>
            {subTab !== 'face' && (
                <>
                    {LIMB_CONNECTIONS.map(([s, e, color], idx) => {
                        // Feet indices: 19, 20, 21, 22, 23, 24
                        const feetIndices = [19, 20, 21, 22, 23, 24];
                        if (!showFeet && (feetIndices.includes(s) || feetIndices.includes(e))) return null;
                        
                        // We no longer filter out the neck bone (connection to index 0) 
                        // even when head is hidden, so the neck stalk remains visible.
                        return <Bone key={`${idx}-${s}-${e}`} s={s} e={e} color={color} />;
                    })}
                    {joints.map((_, i) => {
                        // Biometric/head filter: we only hide face mesh (25+), the anchor Nose/Head joint (0) stays
                        if (i >= 25) return null; 
                        
                        // Foot filter
                        if (!showFeet && (i >= 19 && i <= 24)) return null;
                        
                        // Standard body filters
                        if (i >= 15 && i <= 18) return null; 
                        
                        // Rendering joints
                        return <Joint key={i} i={i} radius={i === 1 || i === 8 || i === 0 ? 3.5 : 2.5} fill={i === 1 || i === 8 ? '#FFF' : '#6366f1'} />;
                    })}
                    {renderBodyHands()}
                </>
            )}
            {renderFaceOverlay()}
        </svg>
    );
};