'use client';

import React, { useState } from 'react';
import { Layer } from 'ag-psd';
import { Folder, FileImage, Type, ChevronRight, ChevronDown, Eye, EyeOff } from 'lucide-react';

interface LayerExplorerProps {
    layers: Layer[];
    onSelectLayer: (layer: Layer) => void;
    selectedLayerId?: string; // Using name or some heuristic if no ID
    depth?: number;
}

// Helper to determine icon
const LayerIcon = ({ layer }: { layer: Layer }) => {
    if (layer.children) return <Folder className="w-4 h-4 text-blue-500" />;
    if (layer.text) return <Type className="w-4 h-4 text-green-500" />;
    return <FileImage className="w-4 h-4 text-purple-500" />;
};

export const LayerExplorer: React.FC<LayerExplorerProps> = ({ layers, onSelectLayer, selectedLayerId, depth = 0 }) => {
    return (
        <div className="flex flex-col w-full text-sm">
            {layers.map((layer, index) => (
                <LayerItem
                    key={index}
                    layer={layer}
                    onSelectLayer={onSelectLayer}
                    isSelected={false} // Complex to track selection by object ref without IDs, usually we add IDs in processing
                    depth={depth}
                />
            ))}
        </div>
    );
};

const LayerItem = ({ layer, onSelectLayer, depth, isSelected }: { layer: Layer, onSelectLayer: (l: Layer) => void, depth: number, isSelected: boolean }) => {
    const [isOpen, setIsOpen] = useState(false);
    const hasChildren = layer.children && layer.children.length > 0;

    const handleToggle = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsOpen(!isOpen);
    };

    return (
        <>
            <div
                className={`flex items-center py-1.5 px-3 cursor-pointer transition-colors duration-150 rounded-lg mx-1 my-0.5
                    ${isSelected
                        ? 'bg-blue-50 text-blue-700 shadow-sm border border-blue-100 font-medium'
                        : 'hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-transparent'
                    }`}
                style={{ paddingLeft: `${depth * 16 + 12}px` }}
                onClick={() => onSelectLayer(layer)}
            >
                <div className="mr-2" onClick={hasChildren ? handleToggle : undefined}>
                    {hasChildren ? (
                        isOpen ? <ChevronDown className={`w-3.5 h-3.5 ${isSelected ? 'text-blue-500' : 'text-slate-400'}`} /> : <ChevronRight className={`w-3.5 h-3.5 ${isSelected ? 'text-blue-500' : 'text-slate-400'}`} />
                    ) : (
                        <div className="w-3.5" />
                    )}
                </div>

                <div className="mr-2.5">
                    <LayerIcon layer={layer} />
                </div>

                <span className="truncate flex-1 select-none text-sm">{layer.name || 'Unnamed Layer'}</span>

                {layer.hidden ? <EyeOff className="w-3.5 h-3.5 text-slate-300" /> : <Eye className="w-3.5 h-3.5 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />}
            </div>

            {hasChildren && isOpen && (
                <LayerExplorer layers={layer.children!} onSelectLayer={onSelectLayer} depth={depth + 1} />
            )}
        </>
    );
};
