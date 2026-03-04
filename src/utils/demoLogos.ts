import type { PathLayer } from "../types/vector";

export function createDemoLogos(parentId: string): PathLayer[] {
    const logos: PathLayer[] = [];
    const cx = 500; // center of canvas area
    const cy = 350;

    // ──────────────────────────────────────────────
    // 1. Nike Swoosh — the iconic curved checkmark
    // ──────────────────────────────────────────────
    logos.push({
        id: crypto.randomUUID(),
        type: "path",
        name: "Nike Swoosh",
        parentId,
        nodes: [
            {
                id: crypto.randomUUID(), point: { x: cx - 200, y: cy + 30 },
                handleOut: { x: cx - 170, y: cy + 55 }
            },
            {
                id: crypto.randomUUID(), point: { x: cx - 100, y: cy + 45 },
                handleIn: { x: cx - 140, y: cy + 55 },
                handleOut: { x: cx - 60, y: cy + 35 }
            },
            {
                id: crypto.randomUUID(), point: { x: cx + 10, y: cy - 5 },
                handleIn: { x: cx - 30, y: cy + 20 },
                handleOut: { x: cx + 30, y: cy - 20 }
            },
            {
                id: crypto.randomUUID(), point: { x: cx + 80, y: cy - 40 },
                handleIn: { x: cx + 50, y: cy - 30 }
            },
        ],
        closed: false,
        fill: "none",
        stroke: "#FF6B00",
        strokeWidth: 12,
        opacity: 1,
    });

    // ──────────────────────────────────────────────
    // 2. Heart Shape — smooth symmetric bezier heart
    // ──────────────────────────────────────────────
    const hx = cx + 200;
    const hy = cy - 60;
    logos.push({
        id: crypto.randomUUID(),
        type: "path",
        name: "Heart",
        parentId,
        nodes: [
            {
                id: crypto.randomUUID(), point: { x: hx, y: hy + 30 },
                handleIn: { x: hx + 10, y: hy + 15 },
                handleOut: { x: hx - 10, y: hy + 15 }
            },
            {
                id: crypto.randomUUID(), point: { x: hx - 35, y: hy },
                handleIn: { x: hx - 35, y: hy + 15 },
                handleOut: { x: hx - 35, y: hy - 15 }
            },
            {
                id: crypto.randomUUID(), point: { x: hx, y: hy - 10 },
                handleIn: { x: hx - 15, y: hy - 20 },
                handleOut: { x: hx + 15, y: hy - 20 }
            },
            {
                id: crypto.randomUUID(), point: { x: hx + 35, y: hy },
                handleIn: { x: hx + 35, y: hy - 15 },
                handleOut: { x: hx + 35, y: hy + 15 }
            },
            {
                id: crypto.randomUUID(), point: { x: hx, y: hy + 45 },
                handleIn: { x: hx + 20, y: hy + 35 },
                handleOut: { x: hx - 20, y: hy + 35 }
            },
        ],
        closed: true,
        fill: "#FF2D55",
        stroke: "none",
        strokeWidth: 0,
        opacity: 1,
    });

    // ──────────────────────────────────────────────
    // 3. Infinity Symbol — smooth figure-8 loop
    // ──────────────────────────────────────────────
    const ix = cx - 250;
    const iy = cy - 80;
    logos.push({
        id: crypto.randomUUID(),
        type: "path",
        name: "Infinity Loop",
        parentId,
        nodes: [
            {
                id: crypto.randomUUID(), point: { x: ix, y: iy },
                handleIn: { x: ix - 25, y: iy + 30 },
                handleOut: { x: ix + 25, y: iy - 30 }
            },
            {
                id: crypto.randomUUID(), point: { x: ix + 50, y: iy },
                handleIn: { x: ix + 50, y: iy - 30 },
                handleOut: { x: ix + 50, y: iy + 30 }
            },
            {
                id: crypto.randomUUID(), point: { x: ix + 100, y: iy },
                handleIn: { x: ix + 75, y: iy + 30 },
                handleOut: { x: ix + 125, y: iy - 30 }
            },
            {
                id: crypto.randomUUID(), point: { x: ix + 100, y: iy },
                handleIn: { x: ix + 125, y: iy + 30 },
                handleOut: { x: ix + 75, y: iy - 30 }
            },
        ],
        closed: false,
        fill: "none",
        stroke: "#8B5CF6",
        strokeWidth: 5,
        opacity: 1,
        animation: { enabled: true, duration: 2, loop: 'mirror' },
    });

    // ──────────────────────────────────────────────
    // 4. Star — classic 5-point star
    // ──────────────────────────────────────────────
    const sx = cx + 350;
    const sy = cy - 30;
    const outerR = 40;
    const innerR = 16;
    const starNodes = [];
    for (let i = 0; i < 10; i++) {
        const angle = (Math.PI / 2) + (i * Math.PI / 5);
        const r = i % 2 === 0 ? outerR : innerR;
        starNodes.push({
            id: crypto.randomUUID(),
            point: { x: sx + r * Math.cos(angle), y: sy - r * Math.sin(angle) }
        });
    }
    logos.push({
        id: crypto.randomUUID(),
        type: "path",
        name: "Gold Star",
        parentId,
        nodes: starNodes,
        closed: true,
        fill: "#FFC72C",
        stroke: "#E5A800",
        strokeWidth: 2,
        opacity: 1,
    });

    // ──────────────────────────────────────────────
    // 5. Play Button Triangle — YouTube style
    // ──────────────────────────────────────────────
    const px = cx - 350;
    const py = cy + 40;
    logos.push({
        id: crypto.randomUUID(),
        type: "path",
        name: "Play Button",
        parentId,
        nodes: [
            { id: crypto.randomUUID(), point: { x: px, y: py - 30 } },
            { id: crypto.randomUUID(), point: { x: px + 55, y: py } },
            { id: crypto.randomUUID(), point: { x: px, y: py + 30 } },
        ],
        closed: true,
        fill: "#FF0000",
        stroke: "none",
        strokeWidth: 0,
        opacity: 1,
    });

    // ──────────────────────────────────────────────
    // 6. Smooth Wave — animated signature stroke
    // ──────────────────────────────────────────────
    logos.push({
        id: crypto.randomUUID(),
        type: "path",
        name: "Signature Wave",
        parentId,
        nodes: [
            {
                id: crypto.randomUUID(), point: { x: cx - 300, y: cy + 120 },
                handleOut: { x: cx - 250, y: cy + 60 }
            },
            {
                id: crypto.randomUUID(), point: { x: cx - 150, y: cy + 120 },
                handleIn: { x: cx - 200, y: cy + 180 },
                handleOut: { x: cx - 100, y: cy + 60 }
            },
            {
                id: crypto.randomUUID(), point: { x: cx, y: cy + 120 },
                handleIn: { x: cx - 50, y: cy + 180 },
                handleOut: { x: cx + 50, y: cy + 60 }
            },
            {
                id: crypto.randomUUID(), point: { x: cx + 150, y: cy + 120 },
                handleIn: { x: cx + 100, y: cy + 180 },
                handleOut: { x: cx + 200, y: cy + 60 }
            },
            {
                id: crypto.randomUUID(), point: { x: cx + 300, y: cy + 120 },
                handleIn: { x: cx + 250, y: cy + 180 }
            },
        ],
        closed: false,
        fill: "none",
        stroke: "#1DB954",
        strokeWidth: 4,
        opacity: 1,
        animation: { enabled: true, duration: 3, loop: 'continuous' },
    });

    // ──────────────────────────────────────────────
    // 7. Diamond — rotated square with gradient-ready fill
    // ──────────────────────────────────────────────
    const dx = cx;
    const dy = cy - 100;
    logos.push({
        id: crypto.randomUUID(),
        type: "path",
        name: "Diamond",
        parentId,
        nodes: [
            { id: crypto.randomUUID(), point: { x: dx, y: dy - 35 } },
            { id: crypto.randomUUID(), point: { x: dx + 30, y: dy } },
            { id: crypto.randomUUID(), point: { x: dx, y: dy + 35 } },
            { id: crypto.randomUUID(), point: { x: dx - 30, y: dy } },
        ],
        closed: true,
        fill: "#3b82f6",
        stroke: "#60a5fa",
        strokeWidth: 2,
        opacity: 1,
        fillType: 'linear',
        gradientStops: [
            { color: '#3b82f6', offset: 0 },
            { color: '#8b5cf6', offset: 1 },
        ],
        gradientTransform: { start: { x: 0, y: 0 }, end: { x: 1, y: 1 } },
    });

    // ──────────────────────────────────────────────
    // 8. Circle — smooth round shape using bezier approximation
    // ──────────────────────────────────────────────
    const ox = cx + 200;
    const oy = cy + 60;
    const r = 30;
    const k = r * 0.5523; // magic number for circle approximation
    logos.push({
        id: crypto.randomUUID(),
        type: "path",
        name: "Perfect Circle",
        parentId,
        nodes: [
            {
                id: crypto.randomUUID(), point: { x: ox, y: oy - r },
                handleIn: { x: ox - k, y: oy - r },
                handleOut: { x: ox + k, y: oy - r }
            },
            {
                id: crypto.randomUUID(), point: { x: ox + r, y: oy },
                handleIn: { x: ox + r, y: oy - k },
                handleOut: { x: ox + r, y: oy + k }
            },
            {
                id: crypto.randomUUID(), point: { x: ox, y: oy + r },
                handleIn: { x: ox + k, y: oy + r },
                handleOut: { x: ox - k, y: oy + r }
            },
            {
                id: crypto.randomUUID(), point: { x: ox - r, y: oy },
                handleIn: { x: ox - r, y: oy + k },
                handleOut: { x: ox - r, y: oy - k }
            },
        ],
        closed: true,
        fill: "#0ACF83",
        stroke: "none",
        strokeWidth: 0,
        opacity: 1,
    });

    return logos;
}
