'use client';

import React, { useEffect, useState } from 'react';
import { Psd, Layer } from 'ag-psd';
import { rgbToHex } from '@/utils/styleGenerator';
import { Check, Copy } from 'lucide-react';

interface ColorPaletteProps {
    psd: Psd;
}

export const ColorPalette: React.FC<ColorPaletteProps> = ({ psd }) => {
    const [colors, setColors] = useState<string[]>([]);

    useEffect(() => {
        const uniqueColors = new Set<string>();

        const traverse = (layers: Layer[] = []) => {
            layers.forEach(layer => {
                // Text Colors
                if (layer.text?.style?.fillColor) {
                    // @ts-ignore - Ag-psd types might be strict or missing r,g,b directly on some versions
                    const { r, g, b } = layer.text.style.fillColor as any;
                    if (r !== undefined && g !== undefined && b !== undefined) {
                        uniqueColors.add(rgbToHex(r, g, b));
                    }
                }
                // TODO: Extract colors from solid fill layers or shape layers if needed
                // For efficiency, standard traversal
                if (layer.children) traverse(layer.children);
            });
        };

        if (psd.children) traverse(psd.children);
        setColors(Array.from(uniqueColors));
    }, [psd]);

    return (
        <div className="p-6">
            <h3 className="font-bold mb-4 text-slate-800 text-sm uppercase tracking-wider">Document Colors</h3>
            <div className="grid grid-cols-1 gap-3">
                {colors.map((color) => (
                    <ColorSwatch key={color} color={color} />
                ))}
            </div>
            {colors.length === 0 && <p className="text-sm text-slate-400 italic">No common colors found in text layers.</p>}
        </div>
    );
};

const ColorSwatch = ({ color }: { color: string }) => {
    const [copied, setCopied] = useState(false);

    const copy = () => {
        navigator.clipboard.writeText(color);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <button
            onClick={copy}
            className="group flex items-center gap-3 p-2.5 rounded-xl border border-slate-200 bg-white hover:border-blue-400 hover:shadow-md transition-all duration-200 w-full"
        >
            <div className="w-10 h-10 rounded-lg border border-slate-100 shadow-sm shrink-0" style={{ backgroundColor: color }} />
            <div className="flex-1 text-left min-w-0">
                <p className="text-xs font-mono font-medium text-slate-600 truncate">{color}</p>
            </div>
            <div className="w-6 h-6 flex items-center justify-center">
                {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4 text-slate-300 group-hover:text-blue-500 transition-colors" />}
            </div>
        </button>
    );
};
