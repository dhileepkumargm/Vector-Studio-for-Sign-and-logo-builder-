import { MousePointer2, PenTool, Square, Hand, ZoomIn, ZoomOut } from 'lucide-react';
import type { ToolType } from '../types/vector';
import './Bottombar.css';

interface BottombarProps {
    activeTool: ToolType;
    setActiveTool: (tool: ToolType) => void;
}

export default function Bottombar({ activeTool, setActiveTool }: BottombarProps) {
    return (
        <div className="bottombar-container">
            <div className="bottombar">
                <button
                    className={`tb-icon-btn ${activeTool === 'select' ? 'active' : ''}`}
                    onClick={() => setActiveTool('select')}
                    title="Select (V)"
                >
                    <MousePointer2 size={16} />
                </button>
                <button
                    className={`tb-icon-btn ${activeTool === 'pen' ? 'active' : ''}`}
                    onClick={() => setActiveTool('pen')}
                    title="Pen (P)"
                >
                    <PenTool size={16} />
                </button>

                <button className="btn-upgrade">Animate</button>
            </div>
        </div>
    );
}
