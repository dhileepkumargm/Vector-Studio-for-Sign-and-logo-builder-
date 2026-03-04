import { useState, useEffect } from 'react';
import Topbar from './components/Topbar';
import Sidebar from './components/Sidebar';
import PropertiesPanel from './components/PropertiesPanel';
import Canvas from './components/Canvas';
import Bottombar from './components/Bottombar';
import type { ToolType, Layer } from './types/vector';
import { exportLayersToSVG, parseSVGToLayers } from './utils/svg';
import { createDemoLogos } from './utils/demoLogos';
import './App.css';

function App() {
  const [activeTool, setActiveTool] = useState<ToolType>('select');
  const [layers, setLayers] = useState<Layer[]>(() => {
    const canvasId = crypto.randomUUID();
    const canvas: Layer = {
      id: canvasId,
      type: 'canvas',
      name: 'Desktop - 1',
      parentId: null,
      isExpanded: true,
      x: window.innerWidth > 1200 ? (window.innerWidth - 1200) / 2 : 100,
      y: 100,
      width: 1200,
      height: 800,
      fill: '#ffffff',
      rotation: 0,
      showGrid: true
    };
    const demoLogos = createDemoLogos(canvasId);
    return [canvas, ...demoLogos];
  });
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);

  const [isPreview, setIsPreview] = useState(false);

  const selectedLayer = layers.find(l => l.id === selectedLayerId) || null;

  // Auto-cleanup: remove paths with < 2 nodes when they are NOT selected
  useEffect(() => {
    setLayers((currentLayers) => {
      const filteredLayers = currentLayers.filter(layer => {
        if (layer.type === 'path' && layer.id !== selectedLayerId) {
          const pathLayer = layer as any;
          return pathLayer.nodes && pathLayer.nodes.length >= 2;
        }
        return true;
      });
      // Only trigger state update if length actually changed to avoid infinite loops
      return filteredLayers.length !== currentLayers.length ? filteredLayers : currentLayers;
    });
  }, [layers, selectedLayerId]);

  // Global Delete Shortcut and Preview Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsPreview(false);
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        const target = e.target as HTMLElement;
        const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;

        if (!isInput && selectedLayerId) {
          e.preventDefault();

          if (activeNodeId) {
            // Delete specific node
            setLayers(layers.map(layer => {
              if (layer.id === selectedLayerId && layer.type === 'path') {
                const pathLayer = layer as any;
                return {
                  ...pathLayer,
                  nodes: pathLayer.nodes.filter((n: any) => n.id !== activeNodeId)
                };
              }
              return layer;
            }));
            setActiveNodeId(null);
          } else {
            // Delete entire layer
            setLayers(layers.filter(layer => layer.id !== selectedLayerId));
            setSelectedLayerId(null);
            setActiveNodeId(null);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedLayerId, activeNodeId, layers]);

  const handleUpdateNode = (nodeId: string, updates: any) => {
    if (!selectedLayerId) return;
    setLayers(layers.map(layer => {
      if (layer.id === selectedLayerId && layer.type === 'path') {
        const pathLayer = layer as any;
        return {
          ...pathLayer,
          nodes: pathLayer.nodes.map((node: any) =>
            node.id === nodeId ? { ...node, ...updates } : node
          )
        };
      }
      return layer;
    }));
  };

  const handleExport = () => {
    const svgData = exportLayersToSVG(layers);
    const blob = new Blob([svgData], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'project.svg';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (text) {
        const parsedLayers = parseSVGToLayers(text);
        if (parsedLayers) {
          setLayers(parsedLayers);
          setSelectedLayerId(null);
          setActiveNodeId(null);
        } else {
          alert('Invalid or incompatible SVG file. Please ensure it was exported from this studio.');
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="studio-layout">
      {!isPreview && (
        <Topbar
          onExport={handleExport}
          onImport={handleImport}
          onPreview={() => {
            setSelectedLayerId(null);
            setActiveNodeId(null);
            setIsPreview(true);
          }}
        />
      )}

      {isPreview && (
        <div style={{ position: 'fixed', top: '24px', right: '24px', zIndex: 1000, display: 'flex', gap: '8px' }}>
          <div style={{ background: 'var(--surface1)', padding: '8px 16px', borderRadius: '8px', color: 'var(--text-muted)', fontSize: '13px', display: 'flex', alignItems: 'center' }}>
            Press ESC to exit
          </div>
          <button className="btn-secondary" onClick={() => setIsPreview(false)}>
            Exit Preview
          </button>
        </div>
      )}

      <div className="studio-body">
        {!isPreview && (
          <Sidebar
            activeTool={activeTool}
            setActiveTool={setActiveTool}
            layers={layers}
            setLayers={setLayers}
            selectedLayerId={selectedLayerId}
            setSelectedLayerId={setSelectedLayerId}
          />
        )}

        <main className="studio-main">
          <div className="canvas-container" style={isPreview ? { background: '#000' } : {}}>
            <Canvas
              activeTool={activeTool}
              layers={layers}
              setLayers={setLayers}
              selectedLayerId={selectedLayerId}
              setSelectedLayerId={setSelectedLayerId}
              activeNodeId={activeNodeId}
              setActiveNodeId={setActiveNodeId}
            />
            {!isPreview && <Bottombar activeTool={activeTool} setActiveTool={setActiveTool} />}
          </div>
        </main>

        {!isPreview && (
          <PropertiesPanel
            selectedLayer={selectedLayer}
            onUpdateLayer={(updates: Partial<Layer>) => {
              if (!selectedLayerId) return;
              setLayers(layers.map(l => l.id === selectedLayerId ? { ...l, ...updates } as Layer : l));
            }}
            activeNode={
              selectedLayer?.type === 'path' && activeNodeId
                ? selectedLayer.nodes.find((n: any) => n.id === activeNodeId) || null
                : null
            }
            onUpdateNode={handleUpdateNode}
          />
        )}
      </div>
    </div>
  );
}

export default App;
