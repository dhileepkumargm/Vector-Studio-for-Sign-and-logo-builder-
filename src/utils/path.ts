import type { Path } from '../types/vector';

export function createSvgPath(path: Path): string {
    if (path.nodes.length === 0) return '';

    let d = '';

    path.nodes.forEach((node, i) => {
        if (i === 0) {
            d += `M ${node.point.x} ${node.point.y} `;
        } else {
            const prevNode = path.nodes[i - 1];

            if (prevNode.handleOut || node.handleIn) {
                // Cubic bezier
                const cp1 = prevNode.handleOut || prevNode.point;
                const cp2 = node.handleIn || node.point;
                d += `C ${cp1.x} ${cp1.y}, ${cp2.x} ${cp2.y}, ${node.point.x} ${node.point.y} `;
            } else {
                // Straight line
                d += `L ${node.point.x} ${node.point.y} `;
            }
        }
    });

    if (path.closed && path.nodes.length > 2) {
        const firstNode = path.nodes[0];
        const lastNode = path.nodes[path.nodes.length - 1];
        if (lastNode.handleOut || firstNode.handleIn) {
            const cp1 = lastNode.handleOut || lastNode.point;
            const cp2 = firstNode.handleIn || firstNode.point;
            d += `C ${cp1.x} ${cp1.y}, ${cp2.x} ${cp2.y}, ${firstNode.point.x} ${firstNode.point.y} `;
        }
        d += 'Z';
    }

    return d;
}
