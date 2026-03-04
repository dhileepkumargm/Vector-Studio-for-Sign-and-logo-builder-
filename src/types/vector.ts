export interface Point {
  x: number;
  y: number;
}

export interface Node {
  id: string;
  point: Point;
  handleIn?: Point;
  handleOut?: Point;
  curveMode?: 'sharp' | 'mirrored' | 'asymmetric';
}

export type FillType = 'solid' | 'linear' | 'radial';

export interface GradientStop {
  color: string;
  offset: number;
}

export interface GradientTransform {
  start: { x: number, y: number }; // Normalized 0-1
  end: { x: number, y: number };   // Normalized 0-1
}

export type LayerType = 'canvas' | 'path';

export interface StrokeAnimation {
  enabled: boolean;
  duration: number; // in seconds
  loop: 'none' | 'repeat' | 'mirror' | 'continuous';
}

export interface BaseLayer {
  id: string;
  name: string;
  type: LayerType;
  parentId: string | null;
  isExpanded?: boolean;
  opacity?: number;

  // Advanced Fills
  fillType?: FillType;
  gradientStops?: GradientStop[];
  gradientTransform?: GradientTransform;

  // Animation
  strokeDasharray?: string;
  animation?: StrokeAnimation;
}

export interface CanvasLayer extends BaseLayer {
  type: 'canvas';
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
  rotation: number;
  showGrid?: boolean;
}

export interface PathLayer extends BaseLayer {
  type: 'path';
  nodes: Node[];
  closed: boolean;
  stroke: string;
  strokeWidth: number;
  fill: string;
}

export type Layer = CanvasLayer | PathLayer;

export type Path = PathLayer; // Alias for backward compatibility during transition

export type ToolType = 'select' | 'pen' | 'hand';
