import { ArrowUpRight, Play } from 'lucide-react';
import './Topbar.css';

interface TopbarProps {
    onImport?: (file: File) => void;
    onExport?: () => void;
    onPreview?: () => void;
}

export default function Topbar({ onImport, onExport, onPreview }: TopbarProps) {
    return (
        <header className="topbar">
            <div className="topbar-left">
                <div className="logo-placeholder">F</div>
            </div>

            <div className="topbar-right">
                <button className="icon-btn" title="Variables"><ArrowUpRight size={16} /></button>
                <div style={{ position: 'relative', display: 'inline-block' }}>
                    <input
                        type="file"
                        accept=".svg"
                        id="svg-import"
                        style={{ display: 'none' }}
                        onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file && onImport) onImport(file);
                            e.target.value = ''; // reset so same file can be imported again
                        }}
                    />
                    <label htmlFor="svg-import" className="btn-secondary" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                        Import
                    </label>
                </div>
                <button className="icon-btn" title="Preview Mode" onClick={onPreview} style={{ margin: '0 8px' }}>
                    <Play size={16} />
                </button>
                <button className="btn-primary" onClick={onExport}>Export SVG</button>
            </div>
        </header>
    );
}
