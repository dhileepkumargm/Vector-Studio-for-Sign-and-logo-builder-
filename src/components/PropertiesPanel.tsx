import type { Layer, PathLayer, CanvasLayer } from '../types/vector';
import { AlignLeft, AlignCenter, AlignRight, AlignStartVertical, AlignCenterVertical, AlignEndVertical, Plus, Minus } from 'lucide-react';

interface PropertiesPanelProps {
    selectedLayer: Layer | null;
    onUpdateLayer: (updates: Partial<Layer>) => void;
    activeNode?: any;
    onUpdateNode?: (nodeId: string, updates: any) => void;
}

const CurveSharpIcon = () => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 11L8 5L12 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="8" cy="5" r="2.5" fill="currentColor" />
    </svg>
);

const CurveMirroredIcon = () => (
    <svg width="24" height="16" viewBox="0 0 24 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M5 12C5 12 7.5 5 12 5C16.5 5 19 12 19 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="6" y1="5" x2="18" y2="5" stroke="currentColor" strokeWidth="1" />
        <circle cx="12" cy="5" r="2.5" fill="currentColor" />
        <circle cx="6" cy="5" r="1.5" fill="currentColor" />
        <circle cx="18" cy="5" r="1.5" fill="currentColor" />
        <line x1="12" y1="5" x2="12" y2="12" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" opacity="0.4" />
    </svg>
);

const CurveAsymmetricIcon = () => (
    <svg width="24" height="16" viewBox="0 0 24 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M5 12C5 12 8.5 5 12 5C15.5 5 20 8 20 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="8" y1="5" x2="18" y2="8" stroke="currentColor" strokeWidth="1" />
        <circle cx="12" cy="5" r="2.5" fill="currentColor" />
        <circle cx="8" cy="5" r="1.5" fill="currentColor" />
        <circle cx="18" cy="8" r="1.5" fill="currentColor" />
        <line x1="12" y1="5" x2="12" y2="12" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" opacity="0.4" />
    </svg>
);

export default function PropertiesPanel({ selectedLayer, onUpdateLayer, activeNode, onUpdateNode }: PropertiesPanelProps) {
    if (!selectedLayer) {
        return (
            <aside className="properties-panel empty">
                <div className="empty-message">No layer selected</div>
            </aside>
        );
    }

    if (selectedLayer.type === 'canvas') {
        const canvas = selectedLayer as CanvasLayer;
        return (
            <aside className="properties-panel">
                <div className="panel-section">
                    <div className="section-header">
                        <h3 className="section-title">Alignment</h3>
                    </div>
                    <div className="align-tools">
                        <button className="icon-btn" title="Align Left">
                            <AlignLeft size={16} />
                        </button>
                        <button className="icon-btn" title="Align Center">
                            <AlignCenter size={16} />
                        </button>
                        <button className="icon-btn" title="Align Right">
                            <AlignRight size={16} />
                        </button>
                        <button className="icon-btn" title="Align Top">
                            <AlignStartVertical size={16} />
                        </button>
                        <button className="icon-btn" title="Align Middle">
                            <AlignCenterVertical size={16} />
                        </button>
                        <button className="icon-btn" title="Align Bottom">
                            <AlignEndVertical size={16} />
                        </button>
                    </div>
                </div>

                <div className="panel-section">
                    <div className="section-header">
                        <h3 className="section-title">Geometry</h3>
                    </div>
                    <div className="prop-grid">
                        <div className="prop-row-grid">
                            <label className="prop-label-small" style={{ width: '20px' }}>X</label>
                            <div className="input-group">
                                <input
                                    type="number"
                                    className="prop-input-small"
                                    value={canvas.x}
                                    onChange={(e) => onUpdateLayer({ x: Number(e.target.value) })}
                                />
                            </div>
                            <label className="prop-label-small text-center" style={{ width: '20px' }}>Y</label>
                            <div className="input-group">
                                <input
                                    type="number"
                                    className="prop-input-small"
                                    value={canvas.y}
                                    onChange={(e) => onUpdateLayer({ y: Number(e.target.value) })}
                                />
                            </div>
                        </div>
                        <div className="prop-row-grid">
                            <label className="prop-label-small" style={{ width: '20px' }}>W</label>
                            <div className="input-group">
                                <input
                                    type="number"
                                    min="1"
                                    className="prop-input-small"
                                    value={canvas.width}
                                    onChange={(e) => onUpdateLayer({ width: Math.max(1, Number(e.target.value)) })}
                                />
                            </div>
                            <label className="prop-label-small text-center" style={{ width: '20px' }}>H</label>
                            <div className="input-group">
                                <input
                                    type="number"
                                    min="1"
                                    className="prop-input-small"
                                    value={canvas.height}
                                    onChange={(e) => onUpdateLayer({ height: Math.max(1, Number(e.target.value)) })}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="panel-section">
                    <div className="section-header">
                        <h3 className="section-title">Style</h3>
                    </div>
                    <div className="prop-grid">
                        <div className="prop-row-grid">
                            <label className="prop-label-small" style={{ width: '60px' }}>Type</label>
                            <div className="input-group flex-1">
                                <select
                                    className="prop-input-small"
                                    style={{ padding: '4px 8px', cursor: 'pointer' }}
                                    value={canvas.fillType || 'solid'}
                                    onChange={(e) => onUpdateLayer({ fillType: e.target.value as any })}
                                >
                                    <option value="solid">Solid</option>
                                    <option value="linear">Linear</option>
                                    <option value="radial">Radial</option>
                                </select>
                            </div>
                        </div>

                        {(!canvas.fillType || canvas.fillType === 'solid') && (
                            <div className="prop-row-grid">
                                <label className="prop-label-small" style={{ width: '60px' }}>Fill</label>
                                <div className="color-picker-modern flex-1">
                                    <div className="color-swatch" style={{ backgroundColor: canvas.fill }}></div>
                                    <input
                                        type="color"
                                        className="color-input-hidden"
                                        value={canvas.fill}
                                        onChange={(e) => onUpdateLayer({ fill: e.target.value })}
                                    />
                                    <span className="color-hex-text" style={{ paddingLeft: '8px' }}>{canvas.fill}</span>
                                    <div className="input-group" style={{
                                        width: '48px',
                                        background: 'transparent',
                                        border: 'none',
                                        padding: '0',
                                        marginLeft: 'auto'
                                    }}>
                                        <input
                                            type="number"
                                            min="0"
                                            max="100"
                                            className="prop-input-small text-right"
                                            style={{ paddingRight: '2px' }}
                                            value={Math.round((canvas.opacity ?? 1) * 100)}
                                            onChange={(e) => {
                                                const val = Math.max(0, Math.min(100, Number(e.target.value)));
                                                onUpdateLayer({ opacity: val / 100 });
                                            }}
                                        />
                                        <span className="input-suffix" style={{ paddingLeft: '2px', color: 'var(--text-muted)' }}>%</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {canvas.fillType && canvas.fillType !== 'solid' && (
                            <div className="prop-row-grid" style={{ alignItems: 'flex-start', marginTop: '8px' }}>
                                <label className="prop-label-small" style={{ width: '60px', marginTop: '6px' }}>Stops</label>
                                <div className="flex-1" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {(canvas.gradientStops || [
                                        { offset: 0, color: '#ff7a7a' },
                                        { offset: 1, color: '#7a7aff' }
                                    ]).map((stop, index, arr) => (
                                        <div key={index} className="color-picker-modern">
                                            <div className="color-swatch" style={{ backgroundColor: stop.color }}></div>
                                            <input
                                                type="color"
                                                className="color-input-hidden"
                                                value={stop.color}
                                                onChange={(e) => {
                                                    const newStops = [...arr];
                                                    newStops[index] = { ...stop, color: e.target.value };
                                                    onUpdateLayer({ gradientStops: newStops });
                                                }}
                                            />
                                            <span className="color-hex-text" style={{ paddingLeft: '8px' }}>{stop.color}</span>

                                            <div className="input-group" style={{ width: '40px', background: 'transparent', border: 'none', padding: '0', marginLeft: 'auto' }}>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    max="100"
                                                    className="prop-input-small text-right"
                                                    value={Math.round(stop.offset * 100)}
                                                    onChange={(e) => {
                                                        const newStops = [...arr];
                                                        newStops[index] = { ...stop, offset: Math.max(0, Math.min(100, Number(e.target.value))) / 100 };
                                                        onUpdateLayer({ gradientStops: newStops });
                                                    }}
                                                />
                                                <span className="input-suffix">%</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="prop-row-grid">
                            <label className="prop-label-small" style={{ width: '60px' }}>Rotation</label>
                            <div className="input-group" style={{ maxWidth: '100px' }}>
                                <input
                                    type="number"
                                    className="prop-input-small text-right"
                                    value={canvas.rotation}
                                    onChange={(e) => onUpdateLayer({ rotation: Number(e.target.value) })}
                                />
                                <span className="input-suffix">°</span>
                            </div>
                        </div>

                        <div className="prop-row-grid" style={{ marginTop: '4px' }}>
                            <span className="prop-label-small" style={{ width: '60px' }}>Show Grid</span>
                            <div className="input-group" style={{ maxWidth: '100px', background: 'transparent', border: 'none', justifyContent: 'flex-end', paddingRight: '0' }}>
                                <input
                                    type="checkbox"
                                    checked={canvas.showGrid ?? false}
                                    onChange={(e) => onUpdateLayer({ showGrid: e.target.checked })}
                                    style={{ accentColor: 'var(--accent)', cursor: 'pointer', width: '16px', height: '16px' }}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </aside>
        );
    }

    const path = selectedLayer as PathLayer;

    const handleCurveModeChange = (mode: 'sharp' | 'mirrored' | 'asymmetric') => {
        if (!activeNode || !onUpdateNode) return;
        if (mode === 'sharp') {
            onUpdateNode(activeNode.id, { curveMode: 'sharp', handleIn: undefined, handleOut: undefined });
        } else {
            const hasExistingHandles = activeNode.handleIn || activeNode.handleOut;
            if (hasExistingHandles) {
                if (mode === 'mirrored' && activeNode.handleIn) {
                    const dx = activeNode.point.x - activeNode.handleIn.x;
                    const dy = activeNode.point.y - activeNode.handleIn.y;
                    onUpdateNode(activeNode.id, {
                        curveMode: mode,
                        handleOut: { x: activeNode.point.x + dx, y: activeNode.point.y + dy }
                    });
                } else if (mode === 'mirrored' && activeNode.handleOut) {
                    const dx = activeNode.point.x - activeNode.handleOut.x;
                    const dy = activeNode.point.y - activeNode.handleOut.y;
                    onUpdateNode(activeNode.id, {
                        curveMode: mode,
                        handleIn: { x: activeNode.point.x + dx, y: activeNode.point.y + dy }
                    });
                } else {
                    onUpdateNode(activeNode.id, { curveMode: mode });
                }
            } else {
                // Spawn default handles 40px left and right
                onUpdateNode(activeNode.id, {
                    curveMode: mode,
                    handleIn: { x: activeNode.point.x - 40, y: activeNode.point.y },
                    handleOut: { x: activeNode.point.x + 40, y: activeNode.point.y }
                });
            }
        }
    };

    return (
        <aside className="properties-panel">
            {activeNode && onUpdateNode && (
                <div className="panel-section" style={{ background: 'var(--surface2)', paddingBottom: '16px', borderBottom: '1px solid var(--border)' }}>
                    <div className="section-header" style={{ marginBottom: '12px' }}>
                        <h3 className="section-title" style={{ color: 'var(--accent)' }}>Curve</h3>
                    </div>
                    <div className="prop-grid">
                        <div className="curve-toggle-group" style={{
                            display: 'flex',
                            background: 'var(--surface1)',
                            borderRadius: '8px',
                            padding: '4px',
                            gap: '4px'
                        }}>
                            <button
                                className={`icon-btn ${(!activeNode.curveMode || activeNode.curveMode === 'sharp') ? 'active' : ''}`}
                                style={{ flex: 1, height: '32px', borderRadius: '6px', background: (!activeNode.curveMode || activeNode.curveMode === 'sharp') ? 'var(--surface3)' : 'transparent' }}
                                onClick={() => handleCurveModeChange('sharp')}
                                title="Straight Node (Corner Point): Path changes direction abruptly."
                            >
                                <CurveSharpIcon />
                            </button>
                            <button
                                className={`icon-btn ${activeNode.curveMode === 'mirrored' ? 'active' : ''}`}
                                style={{ flex: 1, height: '32px', borderRadius: '6px', background: activeNode.curveMode === 'mirrored' ? 'var(--surface3)' : 'transparent' }}
                                onClick={() => handleCurveModeChange('mirrored')}
                                title="Symmetrical Node: Handles extend equally in opposite directions."
                            >
                                <CurveMirroredIcon />
                            </button>
                            <button
                                className={`icon-btn ${activeNode.curveMode === 'asymmetric' ? 'active' : ''}`}
                                style={{ flex: 1, height: '32px', borderRadius: '6px', background: activeNode.curveMode === 'asymmetric' ? 'var(--surface3)' : 'transparent' }}
                                onClick={() => handleCurveModeChange('asymmetric')}
                                title="Asymmetrical Node: Handles can be adjusted independently."
                            >
                                <CurveAsymmetricIcon />
                            </button>
                        </div>
                    </div>
                </div>
            )}
            <div className="panel-section">
                <div className="section-header">
                    <h3 className="section-title">Stroke</h3>
                    <button
                        className="icon-btn"
                        title={path.stroke === 'none' ? 'Add Stroke' : 'Remove Stroke'}
                        onClick={() => onUpdateLayer({ stroke: path.stroke === 'none' ? '#000000' : 'none', strokeWidth: path.stroke === 'none' ? 1 : path.strokeWidth })}
                    >
                        {path.stroke === 'none' ? <Plus size={14} /> : <Minus size={14} />}
                    </button>
                </div>
                {path.stroke !== 'none' && (
                    <div className="prop-grid">
                        <div className="prop-row-grid">
                            <label className="prop-label-small" style={{ width: '60px' }}>Color</label>
                            <div className="color-picker-modern flex-1">
                                <div className="color-swatch" style={{ backgroundColor: path.stroke }}></div>
                                <input
                                    type="color"
                                    className="color-input-hidden"
                                    value={path.stroke}
                                    onChange={(e) => onUpdateLayer({ stroke: e.target.value })}
                                />
                                <span className="color-hex-text" style={{ paddingLeft: '8px' }}>{path.stroke}</span>
                                <div className="input-group" style={{
                                    width: '48px',
                                    background: 'transparent',
                                    border: 'none',
                                    padding: '0',
                                    marginLeft: 'auto'
                                }}>
                                    <input
                                        type="number"
                                        min="0"
                                        max="100"
                                        className="prop-input-small text-right"
                                        style={{ paddingRight: '2px' }}
                                        value={Math.round((path.opacity ?? 1) * 100)}
                                        onChange={(e) => {
                                            const val = Math.max(0, Math.min(100, Number(e.target.value)));
                                            onUpdateLayer({ opacity: val / 100 });
                                        }}
                                    />
                                    <span className="input-suffix" style={{ paddingLeft: '2px', color: 'var(--text-muted)' }}>%</span>
                                </div>
                            </div>
                        </div>

                        <div className="prop-row-grid" style={{ marginTop: '4px' }}>
                            <label className="prop-label-small" style={{ width: '60px' }}>Width</label>
                            <div className="input-group" style={{ maxWidth: '100px' }}>
                                <input
                                    type="number"
                                    min="1"
                                    max="20"
                                    className="prop-input-small text-right"
                                    value={path.strokeWidth}
                                    onChange={(e) => onUpdateLayer({ strokeWidth: Number(e.target.value) })}
                                />
                                <span className="input-suffix">px</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="panel-section">
                <div className="section-header">
                    <h3 className="section-title">Fill</h3>
                </div>
                <div className="prop-grid">
                    <div className="prop-row-grid">
                        <label className="prop-label-small" style={{ width: '60px' }}>Type</label>
                        <div className="input-group flex-1">
                            <select
                                className="prop-input-small"
                                style={{ padding: '4px 8px', cursor: 'pointer' }}
                                value={path.fillType || 'solid'}
                                onChange={(e) => onUpdateLayer({ fillType: e.target.value as any })}
                            >
                                <option value="solid">Solid</option>
                                <option value="linear">Linear</option>
                                <option value="radial">Radial</option>
                            </select>
                        </div>
                    </div>

                    {(!path.fillType || path.fillType === 'solid') && (
                        <div className="prop-row-grid">
                            <label className="prop-label-small" style={{ width: '60px' }}>Color</label>
                            <div className="color-picker-modern flex-1">
                                {path.fill !== 'none' && <div className="color-swatch" style={{ backgroundColor: path.fill }}></div>}
                                {path.fill === 'none' && <div className="color-swatch" style={{ background: 'transparent', border: '1px solid #444' }}></div>}
                                <input
                                    type="color"
                                    className="color-input-hidden"
                                    value={path.fill === 'none' ? '#000000' : path.fill}
                                    onChange={(e) => onUpdateLayer({ fill: e.target.value })}
                                />
                                <span className="color-hex-text" style={{ paddingLeft: '8px' }}>{path.fill === 'none' ? 'None' : path.fill}</span>
                                {path.fill !== 'none' && (
                                    <div className="input-group" style={{
                                        width: '48px',
                                        background: 'transparent',
                                        border: 'none',
                                        padding: '0',
                                        marginLeft: 'auto'
                                    }}>
                                        <input
                                            type="number"
                                            min="0"
                                            max="100"
                                            className="prop-input-small text-right"
                                            style={{ paddingRight: '2px' }}
                                            value={Math.round((path.opacity ?? 1) * 100)}
                                            onChange={(e) => {
                                                const val = Math.max(0, Math.min(100, Number(e.target.value)));
                                                onUpdateLayer({ opacity: val / 100 });
                                            }}
                                        />
                                        <span className="input-suffix" style={{ paddingLeft: '2px', color: 'var(--text-muted)' }}>%</span>
                                    </div>
                                )}
                            </div>
                            <button
                                className="icon-btn"
                                title={path.fill === 'none' ? 'Add Fill' : 'Remove Fill'}
                                onClick={() => onUpdateLayer({ fill: path.fill === 'none' ? '#cccccc' : 'none' })}
                                style={{ background: 'var(--bg-hover)', width: '28px', height: '28px' }}
                            >
                                <span style={{ fontSize: '14px', lineHeight: 1 }}>{path.fill === 'none' ? '+' : '-'}</span>
                            </button>
                        </div>
                    )}

                    {path.fillType && path.fillType !== 'solid' && (
                        <div className="prop-row-grid" style={{ alignItems: 'flex-start', marginTop: '8px' }}>
                            <label className="prop-label-small" style={{ width: '60px', marginTop: '6px' }}>Stops</label>
                            <div className="flex-1" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {(path.gradientStops || [
                                    { offset: 0, color: '#7aff85' },
                                    { offset: 1, color: '#4aa050' }
                                ]).map((stop, index, arr) => (
                                    <div key={index} className="color-picker-modern">
                                        <div className="color-swatch" style={{ backgroundColor: stop.color }}></div>
                                        <input
                                            type="color"
                                            className="color-input-hidden"
                                            value={stop.color}
                                            onChange={(e) => {
                                                const newStops = [...arr];
                                                newStops[index] = { ...stop, color: e.target.value };
                                                onUpdateLayer({ gradientStops: newStops });
                                            }}
                                        />
                                        <span className="color-hex-text" style={{ paddingLeft: '8px' }}>{stop.color}</span>

                                        <div className="input-group" style={{ width: '40px', background: 'transparent', border: 'none', padding: '0', marginLeft: 'auto' }}>
                                            <input
                                                type="number"
                                                min="0"
                                                max="100"
                                                className="prop-input-small text-right"
                                                value={Math.round(stop.offset * 100)}
                                                onChange={(e) => {
                                                    const newStops = [...arr];
                                                    newStops[index] = { ...stop, offset: Math.max(0, Math.min(100, Number(e.target.value))) / 100 };
                                                    onUpdateLayer({ gradientStops: newStops });
                                                }}
                                            />
                                            <span className="input-suffix">%</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="panel-section">
                <div className="section-header">
                    <h3 className="section-title">Animation</h3>
                    <button
                        className="icon-btn"
                        title={path.animation?.enabled ? 'Disable Animation' : 'Enable Animation'}
                        onClick={() => onUpdateLayer({
                            animation: {
                                enabled: !path.animation?.enabled,
                                duration: path.animation?.duration || 2,
                                loop: path.animation?.loop || 'none'
                            }
                        })}
                    >
                        {path.animation?.enabled ? <Minus size={14} /> : <Plus size={14} />}
                    </button>
                </div>
                {path.animation?.enabled && (
                    <div className="prop-grid">
                        <div className="prop-row-grid">
                            <label className="prop-label-small" style={{ width: '60px' }}>Duration</label>
                            <div className="input-group" style={{ maxWidth: '100px' }}>
                                <input
                                    type="number"
                                    min="0.1"
                                    max="20"
                                    step="0.1"
                                    className="prop-input-small text-right"
                                    value={path.animation.duration}
                                    onChange={(e) => onUpdateLayer({
                                        animation: {
                                            ...path.animation!,
                                            duration: Math.max(0.1, Number(e.target.value))
                                        }
                                    })}
                                />
                                <span className="input-suffix">s</span>
                            </div>
                        </div>
                        <div className="prop-row-grid" style={{ marginTop: '8px' }}>
                            <label className="prop-label-small" style={{ width: '60px' }}>Loop</label>
                            <div className="input-group flex-1">
                                <select
                                    className="prop-input-small"
                                    style={{ padding: '4px 8px', cursor: 'pointer' }}
                                    value={path.animation.loop}
                                    onChange={(e) => onUpdateLayer({
                                        animation: {
                                            ...path.animation!,
                                            loop: e.target.value as any
                                        }
                                    })}
                                >
                                    <option value="none">None</option>
                                    <option value="repeat">Repeat</option>
                                    <option value="mirror">Mirror</option>
                                    <option value="continuous">Continuous</option>
                                </select>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="panel-section">
                <div className="section-header">
                    <h3 className="section-title">Path</h3>
                </div>
                <div className="prop-grid">
                    <div className="prop-row-grid">
                        <span className="prop-label-small" style={{ width: '60px' }}>Nodes</span>
                        <div className="input-group" style={{ maxWidth: '100px', background: 'transparent', border: 'none' }}>
                            <span className="color-hex-text text-right flex-1" style={{ padding: '6px 0' }}>{path.nodes.length}</span>
                        </div>
                    </div>
                    <div className="prop-row-grid" style={{ marginTop: '4px' }}>
                        <span className="prop-label-small" style={{ width: '60px' }}>Closed</span>
                        <div className="input-group" style={{ maxWidth: '100px', background: 'transparent', border: 'none', justifyContent: 'flex-end', paddingRight: '0' }}>
                            <input
                                type="checkbox"
                                checked={path.closed}
                                onChange={(e) => onUpdateLayer({ closed: e.target.checked })}
                                style={{ accentColor: 'var(--accent)', cursor: 'pointer', width: '16px', height: '16px' }}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </aside>
    );
}
