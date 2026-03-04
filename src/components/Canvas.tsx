
import type { ToolType, Layer, PathLayer, CanvasLayer } from '../types/vector';
import usePenTool from '../hooks/usePenTool';
import { createSvgPath } from '../utils/path';

interface CanvasProps {
    activeTool: ToolType;
    layers: Layer[];
    setLayers: React.Dispatch<React.SetStateAction<Layer[]>>;
    selectedLayerId: string | null;
    setSelectedLayerId: (id: string | null) => void;
    activeNodeId: string | null;
    setActiveNodeId: React.Dispatch<React.SetStateAction<string | null>>;
}

export default function Canvas({ activeTool, layers, setLayers, selectedLayerId, setSelectedLayerId, activeNodeId, setActiveNodeId }: CanvasProps) {
    const {
        drawingPathId,
        mousePos,
        dragTarget,
        hoveredInsertPoint,
        onCanvasPointerDown,
        onCanvasFramePointerDown,
        onNodePointerDown,
        onHandlePointerDown,
        onGradientHandlePointerDown,
        onPathPointerDown,
        onPointerMove,
        onPointerUp,
        getSvgCoordinates,
    } = usePenTool(activeTool, layers, setLayers, setSelectedLayerId, selectedLayerId, activeNodeId, setActiveNodeId);

    // Extract layers by type
    const canvasLayers = layers.filter((l): l is CanvasLayer => l.type === 'canvas');
    const pathLayers = layers.filter((l): l is PathLayer => l.type === 'path');

    return (
        <svg
            className="vector-canvas"
            width="100%"
            height="100%"
            style={{ cursor: activeTool === 'pen' ? 'crosshair' : 'default', touchAction: 'none' }}
            onPointerDown={onCanvasPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
        >
            <defs>
                <pattern id="canvas-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <circle cx="2" cy="2" r="1" fill="#444" />
                </pattern>

                {/* Render Advanced Layer Fills */}
                {layers.filter(l => l.fillType === 'linear' || l.fillType === 'radial').map(layer => {
                    const stops = layer.gradientStops || [
                        { offset: 0, color: '#7aff85' },
                        { offset: 1, color: '#4aa050' }
                    ];

                    const transform = layer.gradientTransform || {
                        start: { x: 0, y: 0.5 },
                        end: { x: 1, y: 0.5 }
                    };

                    if (layer.fillType === 'linear') {
                        return (
                            <linearGradient key={`grad-${layer.id}`} id={`grad-${layer.id}`} x1={`${transform.start.x * 100}%`} y1={`${transform.start.y * 100}%`} x2={`${transform.end.x * 100}%`} y2={`${transform.end.y * 100}%`}>
                                {stops.map((s, i) => <stop key={i} offset={`${s.offset * 100}%`} stopColor={s.color} />)}
                            </linearGradient>
                        );
                    } else {
                        // Radial
                        // Map start point directly as center
                        // Use distance to end point as radius
                        const dx = transform.end.x - transform.start.x;
                        const dy = transform.end.y - transform.start.y;
                        const r = Math.sqrt(dx * dx + dy * dy);

                        return (
                            <radialGradient key={`grad-${layer.id}`} id={`grad-${layer.id}`}
                                cx={`${transform.start.x * 100}%`} cy={`${transform.start.y * 100}%`}
                                r={`${r * 100}%`}>
                                {stops.map((s, i) => <stop key={i} offset={`${s.offset * 100}%`} stopColor={s.color} />)}
                            </radialGradient>
                        );
                    }
                })}
            </defs>

            {/* Canvas Frames */}
            {canvasLayers.map(canvas => (
                <g
                    key={canvas.id}
                    transform={`rotate(${canvas.rotation || 0} ${canvas.x + canvas.width / 2} ${canvas.y + canvas.height / 2})`}
                    onPointerDown={(e) => onCanvasFramePointerDown(e, canvas.id)}
                    style={{ cursor: activeTool === 'select' ? 'move' : 'default' }}
                >
                    <rect
                        x={canvas.x}
                        y={canvas.y}
                        width={canvas.width}
                        height={canvas.height}
                        fill={(!canvas.fillType || canvas.fillType === 'solid') ? canvas.fill : `url(#grad-${canvas.id})`}
                        opacity={canvas.opacity ?? 1}
                        stroke={canvas.id === selectedLayerId ? 'var(--accent)' : 'none'}
                        strokeWidth={2}
                    />
                    {canvas.showGrid && (
                        <rect
                            x={canvas.x}
                            y={canvas.y}
                            width={canvas.width}
                            height={canvas.height}
                            fill="url(#canvas-grid)"
                            pointerEvents="none"
                        />
                    )}
                </g>
            ))}

            {/* Existing Paths */}
            {pathLayers.map(path => {
                const isAnimated = path.animation?.enabled && path.stroke !== 'none';
                const animName = `draw-${path.id}`;
                return (
                    <g key={path.id}
                        onPointerDown={(e) => onPathPointerDown(e, path.id)}
                        style={{ cursor: activeTool === 'select' ? 'move' : 'default' }}
                    >
                        {isAnimated && (
                            <style>
                                {`
                                @keyframes ${animName}-none {
                                    from { stroke-dashoffset: 1; }
                                    to { stroke-dashoffset: 0; }
                                }
                                @keyframes ${animName}-repeat {
                                    from { stroke-dashoffset: 1; }
                                    to { stroke-dashoffset: 0; }
                                }
                                @keyframes ${animName}-mirror {
                                    from { stroke-dashoffset: 1; }
                                    to { stroke-dashoffset: 0; }
                                }
                                @keyframes ${animName}-continuous {
                                    from { stroke-dashoffset: 1; }
                                    to { stroke-dashoffset: -1; }
                                }
                                .animated-path-${path.id} {
                                    stroke-dasharray: 1;
                                    animation-name: ${animName}-${path.animation!.loop};
                                    animation-duration: ${path.animation!.duration}s;
                                    animation-timing-function: linear;
                                    ${path.animation!.loop === 'none' ? 'animation-fill-mode: forwards;' : ''}
                                    ${path.animation!.loop === 'repeat' ? 'animation-iteration-count: infinite;' : ''}
                                    ${path.animation!.loop === 'mirror' ? 'animation-iteration-count: infinite; animation-direction: alternate;' : ''}
                                    ${path.animation!.loop === 'continuous' ? 'animation-iteration-count: infinite;' : ''}
                                }
                            `}
                            </style>
                        )}
                        <path
                            d={createSvgPath(path)}
                            fill={(!path.fillType || path.fillType === 'solid') ? path.fill : `url(#grad-${path.id})`}
                            stroke={path.stroke}
                            strokeWidth={path.strokeWidth}
                            opacity={path.opacity ?? 1}
                            className={`${path.id === selectedLayerId ? 'selected-path' : ''} ${isAnimated ? `animated-path-${path.id}` : ''}`}
                            pathLength={isAnimated ? 1 : undefined}
                        />

                        {/* Show anchor points if path is selected */}
                        {path.id === selectedLayerId && path.nodes.map((node, i) => (
                            <g key={node.id}>
                                {/* Handle In */}
                                {node.handleIn && (
                                    <>
                                        <line x1={node.point.x} y1={node.point.y} x2={node.handleIn.x} y2={node.handleIn.y} stroke="var(--accent-handle)" strokeWidth={1} />
                                        <circle
                                            cx={node.handleIn.x} cy={node.handleIn.y}
                                            r={4}
                                            fill="#fff"
                                            stroke="var(--accent-handle)"
                                            strokeWidth={1}
                                            style={{ cursor: 'pointer' }}
                                            onPointerDown={(e) => onHandlePointerDown(e, path.id, node.id, 'handleIn')}
                                        />
                                    </>
                                )}

                                {/* Handle Out */}
                                {node.handleOut && (
                                    <>
                                        <line x1={node.point.x} y1={node.point.y} x2={node.handleOut.x} y2={node.handleOut.y} stroke="var(--accent-handle)" strokeWidth={1} />
                                        <circle
                                            cx={node.handleOut.x} cy={node.handleOut.y}
                                            r={4}
                                            fill="#fff"
                                            stroke="var(--accent-handle)"
                                            strokeWidth={1}
                                            style={{ cursor: 'pointer' }}
                                            onPointerDown={(e) => onHandlePointerDown(e, path.id, node.id, 'handleOut')}
                                        />
                                    </>
                                )}

                                {/* Node Point */}
                                <circle
                                    cx={node.point.x} cy={node.point.y}
                                    r={5}
                                    className="vector-node"
                                    fill={node.id === activeNodeId ? 'var(--accent)' : '#fff'}
                                    stroke="var(--accent)"
                                    strokeWidth={1}
                                    style={{
                                        cursor: activeTool === 'pen' && (
                                            (i === 0 && drawingPathId === path.id) ||
                                            (!drawingPathId && !path.closed && (i === 0 || i === path.nodes.length - 1))
                                        ) ? 'cell' : 'pointer'
                                    }}
                                    onPointerDown={(e) => onNodePointerDown(e, path.id, node.id, i === 0, i === path.nodes.length - 1)}
                                />
                            </g>
                        ))}
                    </g>
                );
            })}

            {/* Preview insert node */}
            {hoveredInsertPoint && (
                <circle
                    cx={hoveredInsertPoint.point.x}
                    cy={hoveredInsertPoint.point.y}
                    r={5}
                    fill="#fff"
                    stroke="var(--accent)"
                    strokeWidth={2}
                    style={{ cursor: 'pointer', pointerEvents: 'none' }}
                />
            )}

            {/* Draw current active drawing path line */}
            {drawingPathId && pathLayers.find(p => p.id === drawingPathId) && pathLayers.find(p => p.id === drawingPathId)!.nodes.length > 0 && mousePos && (() => {
                const path = pathLayers.find(p => p.id === drawingPathId)!;
                if (path.closed) return null;
                const lastNode = path.nodes[path.nodes.length - 1];
                const startPoint = lastNode.handleOut || lastNode.point;
                return (
                    <path
                        d={`M ${startPoint.x} ${startPoint.y} L ${mousePos.x} ${mousePos.y}`}
                        stroke="#0099ff"
                        strokeWidth="1"
                        strokeDasharray="4 4"
                        fill="none"
                        pointerEvents="none"
                    />
                );
            })()}

            {/* Render interactive Gradient Manipulator if selected */}
            {selectedLayerId && activeTool === 'select' && layers.find(l => l.id === selectedLayerId && (l.fillType === 'linear' || l.fillType === 'radial')) && (() => {
                const layer = layers.find(l => l.id === selectedLayerId)!;
                const transform = layer.gradientTransform || { start: { x: 0, y: 0.5 }, end: { x: 1, y: 0.5 } };

                let absStart = { x: 0, y: 0 };
                let absEnd = { x: 0, y: 0 };

                if (layer.type === 'canvas') {
                    const l = layer as CanvasLayer;
                    absStart = { x: l.x + transform.start.x * l.width, y: l.y + transform.start.y * l.height };
                    absEnd = { x: l.x + transform.end.x * l.width, y: l.y + transform.end.y * l.height };
                } else if (layer.type === 'path') {
                    const l = layer as PathLayer;
                    if (l.nodes.length > 0) {
                        const xs = l.nodes.map(n => n.point.x);
                        const ys = l.nodes.map(n => n.point.y);
                        const minX = Math.min(...xs);
                        const maxX = Math.max(...xs);
                        const minY = Math.min(...ys);
                        const maxY = Math.max(...ys);
                        const width = Math.max(1, maxX - minX);
                        const height = Math.max(1, maxY - minY);

                        absStart = { x: minX + transform.start.x * width, y: minY + transform.start.y * height };
                        absEnd = { x: minX + transform.end.x * width, y: minY + transform.end.y * height };
                    }
                }

                return (
                    <g className="gradient-manipulator">
                        <line
                            x1={absStart.x} y1={absStart.y}
                            x2={absEnd.x} y2={absEnd.y}
                            stroke="white" strokeWidth="2" strokeDasharray="4 4"
                            style={{ filter: 'drop-shadow(0px 1px 2px rgba(0,0,0,0.5))' }}
                        />
                        <circle cx={absStart.x} cy={absStart.y} r="6" fill="white" stroke="#333" strokeWidth="2"
                            style={{ cursor: 'pointer', filter: 'drop-shadow(0px 1px 2px rgba(0,0,0,0.5))' }}
                            onPointerDown={(e) => onGradientHandlePointerDown?.(e, selectedLayerId, 'gradient_start')} />
                        <circle cx={absEnd.x} cy={absEnd.y} r="6" fill="white" stroke="#333" strokeWidth="2"
                            style={{ cursor: 'pointer', filter: 'drop-shadow(0px 1px 2px rgba(0,0,0,0.5))' }}
                            onPointerDown={(e) => onGradientHandlePointerDown?.(e, selectedLayerId, 'gradient_end')} />
                    </g>
                );
            })()}
        </svg>
    );
}
