'use client';

import React, { useMemo } from 'react';
import { Layer } from 'ag-psd';
import { generateCss } from '@/utils/styleGenerator';
import { Copy, Check } from 'lucide-react';
import { useState } from 'react';

interface DetailPanelProps {
    layer: Layer | null;
}

export const DetailPanel: React.FC<DetailPanelProps> = ({ layer }) => {
    const [copied, setCopied] = useState(false);

    const { cssString, styleObject } = useMemo(() => {
        if (!layer) return { cssString: '', styleObject: {} };
        return generateCss(layer);
    }, [layer]);

    const handleCopyCss = () => {
        navigator.clipboard.writeText(cssString);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (!layer) {
        return (
            <div className="p-6 text-center text-zinc-400">
                Select a layer to view details
            </div>
        );
    }

    return (
        <div className="h-full overflow-y-auto p-6 space-y-8">
            <div>
                <h2 className="text-xl font-bold break-words text-slate-800 tracking-tight">{layer.name}</h2>
                <div className="flex gap-4 mt-2">
                    <div className="px-2 py-1 bg-slate-100 rounded text-xs font-mono text-slate-500 border border-slate-200">
                        {Math.round((layer.right || 0) - (layer.left || 0))} &times; {Math.round((layer.bottom || 0) - (layer.top || 0))} px
                    </div>
                    <div className="px-2 py-1 bg-slate-100 rounded text-xs font-mono text-slate-500 border border-slate-200">
                        X: {Math.round(layer.left || 0)}, Y: {Math.round(layer.top || 0)}
                    </div>
                </div>
            </div>

            {layer.text && (
                <div className="space-y-3">
                    <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400">Typography</h3>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                            <span className="block text-[10px] uppercase text-slate-400 font-semibold mb-1">Font</span>
                            {/* @ts-ignore */}
                            <span className="font-medium text-slate-700 truncate block" title={(layer.text.style as any)?.fontPostScriptName || 'Unknown'}>
                                {/* Try multiple fallbacks: fontPostScriptName, fontName, or look inside font object */}
                                {(layer.text.style as any)?.fontPostScriptName ||
                                    (layer.text.style as any)?.fontName ||
                                    (layer.text.style as any)?.font?.name ||
                                    'Unknown'}
                            </span>
                        </div>
                        <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                            <span className="block text-[10px] uppercase text-slate-400 font-semibold mb-1">Size</span>
                            <span className="font-medium text-slate-700">
                                {layer.text.style?.fontSize ? Math.round(layer.text.style.fontSize) + 'px' : '-'}
                            </span>
                        </div>
                        <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm col-span-2">
                            <span className="block text-[10px] uppercase text-slate-400 font-semibold mb-1">Content</span>
                            <span className="font-mono text-xs text-slate-600 break-all leading-relaxed block">
                                {layer.text.text}
                            </span>
                        </div>
                    </div>
                </div>
            )}

            {/* CSS Generator Section */}
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400">CSS Code</h3>
                    <button
                        onClick={handleCopyCss}
                        className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors group"
                        title="Copy CSS"
                    >
                        {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4 text-slate-300 group-hover:text-blue-500" />}
                    </button>
                </div>
                <div className="relative group">
                    <pre className="bg-slate-900 text-slate-50 p-4 rounded-xl text-xs font-mono overflow-x-auto shadow-inner border border-slate-800 leading-relaxed selection:bg-blue-500/40">
                        {cssString || '/* No specific styles */'}
                    </pre>
                </div>
            </div>

            {/* Image Preview if applicable */}
            {layer.canvas && (
                <div>
                    <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-3">Layer Preview</h3>
                    <div className="border border-slate-200 bg-[url('/transparent-grid.png')] p-4 rounded-xl shadow-sm bg-white">
                        <img src={layer.canvas.toDataURL()} alt="Layer Preview" className="max-w-full h-auto mx-auto shadow-sm rounded" />
                    </div>
                </div>
            )}
        </div>
    );
};
