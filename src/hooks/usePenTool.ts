import { useState, useCallback, useEffect } from 'react';
import type { Point, Node, Layer, PathLayer, CanvasLayer, ToolType } from '../types/vector';
import { projectPointOnLine, projectPointOnBezier, splitBezier, getPointOnCubicBezier } from '../utils/math';

type DragTarget = 'none' | 'node' | 'handleIn' | 'handleOut' | 'new-node' | 'canvas_frame' | 'gradient_start' | 'gradient_end' | 'path';

export interface InsertPoint {
    point: Point;
    pathId: string;
    insertIndex: number;
    t: number;
    p0: Node;
    p1: Node;
}

export default function usePenTool(
    activeTool: ToolType,
    layers: Layer[],
    setLayers: React.Dispatch<React.SetStateAction<Layer[]>>,
    setSelectedLayerId: (id: string | null) => void,
    selectedLayerId: string | null,
    activeNodeId: string | null,
    setActiveNodeId: React.Dispatch<React.SetStateAction<string | null>>
) {
    const [drawingPathId, setDrawingPathId] = useState<string | null>(null);
    const [mousePos, setMousePos] = useState<Point | null>(null);

    const [isDragging, setIsDragging] = useState(false);
    const [dragTarget, setDragTarget] = useState<DragTarget>('none');
    const [dragOffset, setDragOffset] = useState<Point | null>(null);
    const [isAltPressed, setIsAltPressed] = useState(false);

    const [hoveredInsertPoint, setHoveredInsertPoint] = useState<InsertPoint | null>(null);

    // Track Alt Key for breaking handles
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Alt' || e.key === 'Option') {
                setIsAltPressed(true);
            }
            if (e.key === 'Escape' && drawingPathId) {
                finishDrawing();
            }
        };
        const handleKeyUp = (e: KeyboardEvent) => {
            if (e.key === 'Alt' || e.key === 'Option') {
                setIsAltPressed(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, [drawingPathId]);

    const getSvgCoordinates = (e: React.PointerEvent<SVGElement | SVGSVGElement>) => {
        const svg = (e.currentTarget.tagName === 'svg' ? e.currentTarget : e.currentTarget.ownerSVGElement) as SVGSVGElement;
        if (!svg) return { x: e.clientX, y: e.clientY };
        const pt = svg.createSVGPoint();
        pt.x = e.clientX;
        pt.y = e.clientY;
        const cursorPt = pt.matrixTransform(svg.getScreenCTM()?.inverse());
        return { x: cursorPt.x, y: cursorPt.y };
    };

    const finishDrawing = useCallback(() => {
        if (drawingPathId) {
            setLayers(prev => prev.filter(layer => {
                if (layer.id === drawingPathId && layer.type === 'path') {
                    const l = layer as PathLayer;
                    return l.nodes.length >= 2;
                }
                return true;
            }));
        }
        setDrawingPathId(null);
        setActiveNodeId(null);
        setDragTarget('none');
        setHoveredInsertPoint(null);
    }, [drawingPathId, setLayers]);

    const handleInsertNode = useCallback((insertPoint: InsertPoint) => {
        const id = crypto.randomUUID();
        const { point, insertIndex, t, p0, p1, pathId } = insertPoint;

        setLayers(prevLayers => prevLayers.map(layer => {
            if (layer.id !== pathId || layer.type !== 'path') return layer;
            const p = layer as PathLayer;

            let newNode: Node = { id, point };
            let newP0 = { ...p0 };
            let newP1 = { ...p1 };

            // If the segment is a curve, split the bezier correctly
            if (p0.handleOut || p1.handleIn) {
                const cp1 = p0.handleOut || p0.point;
                const cp2 = p1.handleIn || p1.point;

                const split = splitBezier(t, p0.point, cp1, cp2, p1.point);
                newNode.point = split.point;
                newNode.handleIn = split.newHandleIn;
                newNode.handleOut = split.newHandleOut;
                newP0.handleOut = split.leftHandleOut;
                newP1.handleIn = split.rightHandleIn;
            }

            const newNodes = [...p.nodes];
            // Update adjacent nodes with split bezier handles
            newNodes[insertIndex - 1] = newP0;
            if (insertIndex < newNodes.length) {
                newNodes[insertIndex] = newP1;
            } else if (p.closed && insertIndex === newNodes.length) {
                newNodes[0] = newP1; // The connected node was the first node
            }

            newNodes.splice(insertIndex, 0, newNode);

            return { ...p, nodes: newNodes };
        }));

        setActiveNodeId(id);
        setDragTarget('node');
        setHoveredInsertPoint(null);
    }, [setLayers]);

    // Handler for clicking the background Canvas
    const onCanvasPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
        if (activeTool !== 'pen') {
            if (activeTool === 'select') {
                setSelectedLayerId(null);
                setActiveNodeId(null);
            }
            return;
        }

        // Check if we are inserting a point
        if (hoveredInsertPoint && selectedLayerId) {
            e.stopPropagation();
            handleInsertNode(hoveredInsertPoint);
            return;
        }

        const clickPoint = getSvgCoordinates(e);
        const newNode: Node = { id: crypto.randomUUID(), point: clickPoint };

        // If drawing, append to current path
        if (drawingPathId) {
            setLayers(prev => prev.map(layer => {
                if (layer.id === drawingPathId && layer.type === 'path') {
                    const l = layer as PathLayer;
                    if (l.closed) return l; // Do not append to closed paths
                    return { ...l, nodes: [...l.nodes, newNode] };
                }
                return layer;
            }));
            setActiveNodeId(newNode.id);
            setDragTarget('new-node');
        } else {
            // Find active Canvas layer or create a default
            let updatedLayers = [...layers];
            let parentCanvas = updatedLayers.filter(l => l.type === 'canvas').pop();

            if (!parentCanvas) {
                parentCanvas = {
                    id: crypto.randomUUID(),
                    type: 'canvas',
                    name: 'Desktop - 1',
                    parentId: null,
                    isExpanded: true,
                    x: 100,
                    y: 100,
                    width: 1200,
                    height: 800,
                    fill: '#ffffff',
                    fillType: 'solid',
                    rotation: 0,
                    showGrid: true
                } as CanvasLayer;
                updatedLayers.push(parentCanvas);
            }

            const pathLayerNum = updatedLayers.filter(l => l.type === 'path').length + 1;

            const newPathLayer: PathLayer = {
                id: crypto.randomUUID(),
                type: 'path',
                name: `Path ${pathLayerNum}`,
                parentId: parentCanvas.id,
                nodes: [newNode],
                closed: false,
                stroke: '#0099ff',
                strokeWidth: 2,
                fill: 'none'
            };

            updatedLayers.push(newPathLayer);
            setLayers(updatedLayers);

            setDrawingPathId(newPathLayer.id);
            setSelectedLayerId(newPathLayer.id);
            setActiveNodeId(newNode.id);
            setDragTarget('new-node');
        }

        (e.target as Element).setPointerCapture(e.pointerId);
    };

    const onNodePointerDown = (e: React.PointerEvent<SVGCircleElement>, pathId: string, nodeId: string, isFirstNode: boolean, isLastNode: boolean) => {
        e.stopPropagation();
        setActiveNodeId(nodeId);
        setSelectedLayerId(pathId);
        setHoveredInsertPoint(null);

        // If we are currently drawing this path and we click the FIRST node, CLOSE the path.
        if (activeTool === 'pen' && drawingPathId === pathId && isFirstNode) {
            setLayers(prev => prev.map(layer => layer.id === pathId && layer.type === 'path' ? { ...layer, closed: true } : layer));
            finishDrawing();
            return;
        }

        // Path continuation: Start drawing from an endpoint if we aren't already drawing
        if (activeTool === 'pen' && !drawingPathId) {
            const p = layers.find(layer => layer.id === pathId && layer.type === 'path') as PathLayer | undefined;
            if (p && !p.closed) {
                if (isLastNode) {
                    setDrawingPathId(pathId);
                } else if (isFirstNode) {
                    // Reverse the path so the first node becomes the last node
                    setLayers(prev => prev.map(layer => {
                        if (layer.id !== pathId || layer.type !== 'path') return layer;
                        const l = layer as PathLayer;
                        const reversedNodes = [...l.nodes].reverse().map(n => ({
                            ...n,
                            // Swap in and out handles because the path direction reverses
                            handleIn: n.handleOut,
                            handleOut: n.handleIn
                        }));
                        return { ...l, nodes: reversedNodes };
                    }));
                    setDrawingPathId(pathId);
                }
            }
        }

        setDragTarget('node');
        (e.target as Element).setPointerCapture(e.pointerId);
    };

    const onHandlePointerDown = (e: React.PointerEvent<SVGCircleElement>, pathId: string, nodeId: string, type: 'handleIn' | 'handleOut') => {
        e.stopPropagation();
        setActiveNodeId(nodeId);
        setSelectedLayerId(pathId);
        setDragTarget(type);
        setHoveredInsertPoint(null);
        (e.target as Element).setPointerCapture(e.pointerId);
    };

    const onCanvasFramePointerDown = (e: React.PointerEvent<SVGGElement | SVGRectElement>, canvasId: string) => {
        if (activeTool !== 'select') return;
        e.stopPropagation();
        setSelectedLayerId(canvasId);
        setDragTarget('canvas_frame');

        const pt = getSvgCoordinates(e);
        setDragOffset(pt);

        (e.target as Element).setPointerCapture(e.pointerId);
    };

    const onGradientHandlePointerDown = (e: React.PointerEvent<SVGCircleElement>, layerId: string, type: 'gradient_start' | 'gradient_end') => {
        if (activeTool !== 'select') return;
        e.stopPropagation();
        setSelectedLayerId(layerId);
        setDragTarget(type);
        (e.target as Element).setPointerCapture(e.pointerId);
    };

    const onPathPointerDown = (e: React.PointerEvent<SVGPathElement | SVGGElement>, pathId: string) => {
        if (activeTool !== 'select') return;
        e.stopPropagation();
        setSelectedLayerId(pathId);
        setDragTarget('path');
        const pt = getSvgCoordinates(e);
        setDragOffset(pt); // Using dragOffset to store the initial click/last-frame position
        (e.target as Element).setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: React.PointerEvent<SVGSVGElement | SVGElement>) => {
        const currentPoint = getSvgCoordinates(e);
        setMousePos(currentPoint);

        // --- Hit Testing for Midpoint Insertion --- //
        if (dragTarget === 'none' && activeTool === 'pen' && selectedLayerId && !drawingPathId) {
            const p = layers.find(layer => layer.id === selectedLayerId && layer.type === 'path') as PathLayer | undefined;
            if (p && p.nodes.length >= 2) {
                let closestDist = Infinity;
                let bestInsert: InsertPoint | null = null;
                const THRESHOLD = 8; // Snap distance distance

                for (let i = 1; i <= (p.closed ? p.nodes.length : p.nodes.length - 1); i++) {
                    const n0 = p.nodes[i - 1];
                    const n1 = p.nodes[i % p.nodes.length]; // Wrap around if closed

                    let proj;
                    let midPoint;
                    if (n0.handleOut || n1.handleIn) {
                        const cp1 = n0.handleOut || n0.point;
                        const cp2 = n1.handleIn || n1.point;
                        proj = projectPointOnBezier(currentPoint, n0.point, cp1, cp2, n1.point);
                        midPoint = getPointOnCubicBezier(0.5, n0.point, cp1, cp2, n1.point);
                    } else {
                        proj = projectPointOnLine(currentPoint, n0.point, n1.point);
                        midPoint = { x: (n0.point.x + n1.point.x) / 2, y: (n0.point.y + n1.point.y) / 2 };
                    }

                    if (proj.distance < THRESHOLD && proj.distance < closestDist) {
                        closestDist = proj.distance;
                        bestInsert = {
                            point: midPoint,
                            pathId: p.id,
                            insertIndex: i, // Will be inserted before n1
                            t: 0.5,
                            p0: n0,
                            p1: n1
                        };
                    }
                }

                setHoveredInsertPoint(bestInsert);
            }
        } else if (dragTarget !== 'none') {
            setHoveredInsertPoint(null); // Clear hover when dragging
        }
        // ---------------------------------------- //

        if (dragTarget === 'canvas_frame' && selectedLayerId && dragOffset) {
            const dx = currentPoint.x - dragOffset.x;
            const dy = currentPoint.y - dragOffset.y;

            setLayers(prev => prev.map(layer => {
                if (layer.id === selectedLayerId && layer.type === 'canvas') {
                    const l = layer as CanvasLayer;
                    return {
                        ...l,
                        x: l.x + dx,
                        y: l.y + dy
                    };
                }

                // Cascade drag translation to paths that belong to this canvas
                if (layer.parentId === selectedLayerId && layer.type === 'path') {
                    const l = layer as PathLayer;
                    const translatedNodes = l.nodes.map(node => ({
                        ...node,
                        point: { x: node.point.x + dx, y: node.point.y + dy },
                        handleIn: node.handleIn ? { x: node.handleIn.x + dx, y: node.handleIn.y + dy } : undefined,
                        handleOut: node.handleOut ? { x: node.handleOut.x + dx, y: node.handleOut.y + dy } : undefined
                    }));
                    return { ...l, nodes: translatedNodes };
                }

                return layer;
            }));

            setDragOffset(currentPoint);
            return;
        }

        if (dragTarget === 'path' && selectedLayerId && dragOffset) {
            const dx = currentPoint.x - dragOffset.x;
            const dy = currentPoint.y - dragOffset.y;

            setLayers(prev => prev.map(layer => {
                if (layer.id === selectedLayerId && layer.type === 'path') {
                    const l = layer as PathLayer;
                    const translatedNodes = l.nodes.map(node => ({
                        ...node,
                        point: { x: node.point.x + dx, y: node.point.y + dy },
                        handleIn: node.handleIn ? { x: node.handleIn.x + dx, y: node.handleIn.y + dy } : undefined,
                        handleOut: node.handleOut ? { x: node.handleOut.x + dx, y: node.handleOut.y + dy } : undefined
                    }));
                    return { ...l, nodes: translatedNodes };
                }
                return layer;
            }));

            setDragOffset(currentPoint);
            return;
        }

        if ((dragTarget === 'gradient_start' || dragTarget === 'gradient_end') && selectedLayerId) {
            setLayers(prev => prev.map(layer => {
                if (layer.id !== selectedLayerId) return layer;

                // Calculate normalized coordinates
                let nx = 0;
                let ny = 0;

                if (layer.type === 'canvas') {
                    const l = layer as CanvasLayer;
                    nx = (currentPoint.x - l.x) / l.width;
                    ny = (currentPoint.y - l.y) / l.height;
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

                        nx = (currentPoint.x - minX) / width;
                        ny = (currentPoint.y - minY) / height;
                    }
                }

                // Clamp coordinates between 0 and 1
                // We actually allow slightly beyond 0-1 for gradients extending past bounds
                // But for pure Figma parity let's not clamp tightly, just record normalized.

                const currentTransform = layer.gradientTransform || {
                    start: { x: 0, y: 0.5 },
                    end: { x: 1, y: 0.5 }
                };

                return {
                    ...layer,
                    gradientTransform: {
                        ...currentTransform,
                        [dragTarget === 'gradient_start' ? 'start' : 'end']: { x: nx, y: ny }
                    }
                };
            }));
            return;
        }

        if (dragTarget === 'none' || !activeNodeId) return;

        // Use current active path or selected path
        const pathIdToUpdate = drawingPathId || selectedLayerId;
        if (!pathIdToUpdate) return;

        setLayers(prev => prev.map(layer => {
            if (layer.id !== pathIdToUpdate || layer.type !== 'path') return layer;
            const p = layer as PathLayer;

            return {
                ...p,
                nodes: p.nodes.map(n => {
                    if (n.id !== activeNodeId) return n;

                    if (dragTarget === 'new-node') {
                        // Dragging right after placing -> creates symmetrical bezier handles
                        const dx = currentPoint.x - n.point.x;
                        const dy = currentPoint.y - n.point.y;
                        return {
                            ...n,
                            handleOut: currentPoint,
                            handleIn: { x: n.point.x - dx, y: n.point.y - dy }
                        };
                    }

                    if (dragTarget === 'node') {
                        // Moving the anchor point itself - handles move relative to it
                        const dx = currentPoint.x - n.point.x;
                        const dy = currentPoint.y - n.point.y;
                        return {
                            ...n,
                            point: currentPoint,
                            handleIn: n.handleIn ? { x: n.handleIn.x + dx, y: n.handleIn.y + dy } : undefined,
                            handleOut: n.handleOut ? { x: n.handleOut.x + dx, y: n.handleOut.y + dy } : undefined
                        };
                    }

                    if (dragTarget === 'handleOut' || dragTarget === 'handleIn') {
                        // Moving a specific handle
                        const draggedHandle = dragTarget;
                        const oppositeHandle = dragTarget === 'handleOut' ? 'handleIn' : 'handleOut';

                        let newOpposite: Point | undefined = n[oppositeHandle];
                        let newCurveMode = n.curveMode || 'sharp';

                        // If alt is pressed, it immediately breaks symmetry
                        if (isAltPressed) {
                            newCurveMode = 'sharp';
                            // Sharp allows truly independent handles. Asymmetric fixes angle.
                            // We will map "alt drag" to breaking fully to sharp (independent).
                        } else {
                            if (newCurveMode === 'sharp') {
                                // Dragging a handle without alt on a sharp point naturally makes it mirrored
                                newCurveMode = 'mirrored';
                            }

                            if (newCurveMode === 'mirrored') {
                                // Mirrored: exactly opposite
                                const dx = currentPoint.x - n.point.x;
                                const dy = currentPoint.y - n.point.y;
                                newOpposite = { x: n.point.x - dx, y: n.point.y - dy };
                            } else if (newCurveMode === 'asymmetric' && n[oppositeHandle]) {
                                // Asymmetric: independent angle and length
                                // n[oppositeHandle] is already preserved by newOpposite initialization
                                // We don't need to project it, let it stay where it is.
                            }
                        }

                        return {
                            ...n,
                            curveMode: newCurveMode,
                            [draggedHandle]: currentPoint,
                            [oppositeHandle]: newOpposite
                        };
                    }

                    return n;
                })
            };
        }));
    };

    const onPointerUp = (e: React.PointerEvent<SVGSVGElement | SVGElement>) => {
        if (dragTarget !== 'none') {
            setDragTarget('none');
            setDragOffset(null);
            setIsDragging(false);
            if (e.target instanceof Element && e.target.hasPointerCapture(e.pointerId)) {
                e.target.releasePointerCapture(e.pointerId);
            }
        }
    };

    return {
        drawingPathId,
        mousePos,
        isDragging,
        dragTarget,
        isAltPressed,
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
        finishDrawing
    };
}
