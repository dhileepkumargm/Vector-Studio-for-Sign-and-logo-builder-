import type { Point } from '../types/vector';

export interface ProjectedPoint {
    point: Point;
    distance: number;
    t: number; // Parametric value along the segment (0 to 1)
}

function distanceToPoint(p1: Point, p2: Point) {
    return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
}

// Project point onto a line segment
export function projectPointOnLine(p: Point, a: Point, b: Point): ProjectedPoint {
    const atob = { x: b.x - a.x, y: b.y - a.y };
    const atop = { x: p.x - a.x, y: p.y - a.y };

    const lenSq = atob.x * atob.x + atob.y * atob.y;
    let t = 0;

    if (lenSq !== 0) {
        const dot = atop.x * atob.x + atop.y * atob.y;
        t = Math.max(0, Math.min(1, dot / lenSq));
    }

    const projectedPt = {
        x: a.x + atob.x * t,
        y: a.y + atob.y * t
    };

    return {
        point: projectedPt,
        distance: distanceToPoint(p, projectedPt),
        t
    };
}

// Cubic Bezier calculation for a single point at t
export function getPointOnCubicBezier(t: number, p0: Point, p1: Point, p2: Point, p3: Point): Point {
    const mt = 1 - t;
    const mt2 = mt * mt;
    const mt3 = mt2 * mt;
    const t2 = t * t;
    const t3 = t2 * t;

    return {
        x: mt3 * p0.x + 3 * mt2 * t * p1.x + 3 * mt * t2 * p2.x + t3 * p3.x,
        y: mt3 * p0.y + 3 * mt2 * t * p1.y + 3 * mt * t2 * p2.y + t3 * p3.y
    };
}

// Project point onto a Cubic Bezier by sampling
// (Numerical approximation is fast enough for UI hit testing)
export function projectPointOnBezier(p: Point, p0: Point, p1: Point, p2: Point, p3: Point): ProjectedPoint {
    const SAMPLES = 40; // High enough for visual accuracy, low enough for 60fps
    let minDistance = Infinity;
    let bestPoint = p0;
    let bestT = 0;

    for (let i = 0; i <= SAMPLES; i++) {
        const t = i / SAMPLES;
        const pt = getPointOnCubicBezier(t, p0, p1, p2, p3);
        const dist = distanceToPoint(p, pt);
        if (dist < minDistance) {
            minDistance = dist;
            bestPoint = pt;
            bestT = t;
        }
    }

    // Optimize with 1 localized binary search pass
    let searchT = bestT;
    const step = 0.5 / SAMPLES;
    for (let t = Math.max(0, searchT - step); t <= Math.min(1, searchT + step); t += step / 4) {
        const pt = getPointOnCubicBezier(t, p0, p1, p2, p3);
        const dist = distanceToPoint(p, pt);
        if (dist < minDistance) {
            minDistance = dist;
            bestPoint = pt;
            bestT = t;
        }
    }

    return {
        point: bestPoint,
        distance: minDistance,
        t: bestT
    };
}

// Evaluates a curve segment and provides the split Handles if a node is inserted at t
export function splitBezier(t: number, p0: Point, p1: Point, p2: Point, p3: Point) {
    // De Casteljau's algorithm
    const q0 = { x: p0.x + (p1.x - p0.x) * t, y: p0.y + (p1.y - p0.y) * t };
    const q1 = { x: p1.x + (p2.x - p1.x) * t, y: p1.y + (p2.y - p1.y) * t };
    const q2 = { x: p2.x + (p3.x - p2.x) * t, y: p2.y + (p3.y - p2.y) * t };

    const r0 = { x: q0.x + (q1.x - q0.x) * t, y: q0.y + (q1.y - q0.y) * t };
    const r1 = { x: q1.x + (q2.x - q1.x) * t, y: q1.y + (q2.y - q1.y) * t };

    const pointOnCurve = { x: r0.x + (r1.x - r0.x) * t, y: r0.y + (r1.y - r0.y) * t };

    return {
        point: pointOnCurve,
        leftHandleOut: q0,
        newHandleIn: r0,
        newHandleOut: r1,
        rightHandleIn: q2
    };
}
