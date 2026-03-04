import React, { useState } from 'react';
import type { ToolType, Layer, CanvasLayer, PathLayer } from '../types/vector';
import { Layers as LayersIcon, Edit2, ChevronDown, ChevronRight, Frame } from 'lucide-react';
import './Sidebar.css';

interface SidebarProps {
    activeTool: ToolType;
    setActiveTool: (tool: ToolType) => void;
    layers: Layer[];
    setLayers: React.Dispatch<React.SetStateAction<Layer[]>>;
    selectedLayerId: string | null;
    setSelectedLayerId: (id: string | null) => void;
}

export default function Sidebar({ layers, setLayers, selectedLayerId, setSelectedLayerId }: SidebarProps) {
    const [editingLayerId, setEditingLayerId] = useState<string | null>(null);
    const [editName, setEditName] = useState('');

    const handleDoubleClick = (layer: Layer) => {
        setEditingLayerId(layer.id);
        setEditName(layer.name);
    };

    const saveName = (id: string) => {
        if (editName.trim()) {
            setLayers(layers.map(l => l.id === id ? { ...l, name: editName.trim() } : l));
        }
        setEditingLayerId(null);
    };

    const handleKeyDown = (e: React.KeyboardEvent, id: string) => {
        if (e.key === 'Enter') saveName(id);
        if (e.key === 'Escape') setEditingLayerId(null);
    };

    const toggleCanvas = (id: string) => {
        setLayers(layers.map(l => l.id === id && l.type === 'canvas' ? { ...l, isExpanded: !l.isExpanded } : l));
    };

    const canvasLayers = layers.filter((l): l is CanvasLayer => l.type === 'canvas');
    const pathLayers = layers.filter((l): l is PathLayer => l.type === 'path');

    return (
        <aside className="left-sidebar">
            <div className="sidebar-tabs">
                <button className="sidebar-tab active">Layers</button>
            </div>

            <div className="search-bar">
                <input type="text" placeholder="Search..." />
            </div>

            <div className="layer-list">
                {canvasLayers.map(canvas => (
                    <div key={canvas.id} className="canvas-group">
                        <div
                            className={`layer-item canvas-item ${selectedLayerId === canvas.id ? 'active' : ''}`}
                            onClick={() => setSelectedLayerId(canvas.id)}
                            onDoubleClick={() => handleDoubleClick(canvas)}
                        >
                            <button
                                className="layer-toggle-btn"
                                onClick={(e) => { e.stopPropagation(); toggleCanvas(canvas.id); }}
                            >
                                {canvas.isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                            </button>
                            <Frame size={14} className="layer-icon text-muted" />

                            {editingLayerId === canvas.id ? (
                                <input
                                    autoFocus
                                    className="layer-input"
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                    onBlur={() => saveName(canvas.id)}
                                    onKeyDown={(e) => handleKeyDown(e, canvas.id)}
                                />
                            ) : (
                                <span className="layer-name font-semibold">{canvas.name}</span>
                            )}

                            {editingLayerId !== canvas.id && selectedLayerId === canvas.id && (
                                <Edit2 size={12} className="layer-edit-hint" />
                            )}
                        </div>

                        {canvas.isExpanded && (
                            <div className="canvas-children">
                                {pathLayers.filter(p => p.parentId === canvas.id).map(path => (
                                    <div
                                        key={path.id}
                                        className={`layer-item child-item ${selectedLayerId === path.id ? 'active' : ''}`}
                                        onClick={() => setSelectedLayerId(path.id)}
                                        onDoubleClick={() => handleDoubleClick(path)}
                                    >
                                        <LayersIcon size={14} className="layer-icon text-accent" />

                                        {editingLayerId === path.id ? (
                                            <input
                                                autoFocus
                                                className="layer-input"
                                                value={editName}
                                                onChange={(e) => setEditName(e.target.value)}
                                                onBlur={() => saveName(path.id)}
                                                onKeyDown={(e) => handleKeyDown(e, path.id)}
                                            />
                                        ) : (
                                            <span className="layer-name">{path.name}</span>
                                        )}

                                        {editingLayerId !== path.id && selectedLayerId === path.id && (
                                            <Edit2 size={12} className="layer-edit-hint" />
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}

                {layers.length === 0 && (
                    <div className="layer-empty-state">
                        No layers yet. Draw something with the Pen tool!
                    </div>
                )}
            </div>
        </aside>
    );
}
