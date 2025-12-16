'use client';

import React, { useCallback, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { cn } from '@/lib/utils'; // I need to create lib/utils or just import clsx directly

interface DropzoneProps {
    onFileSelect: (file: File) => void;
}

export const Dropzone: React.FC<DropzoneProps> = ({ onFileSelect }) => {
    const [isDragging, setIsDragging] = useState(false);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            setIsDragging(false);
            const files = Array.from(e.dataTransfer.files);
            if (files.length > 0 && files[0].name.toLowerCase().endsWith('.psd')) {
                onFileSelect(files[0]);
            }
        },
        [onFileSelect]
    );

    const handleInputChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const files = e.target.files;
            if (files && files.length > 0) {
                onFileSelect(files[0]);
            }
        },
        [onFileSelect]
    );

    return (
        <div
            className={
                `w-full max-w-xl h-64 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all duration-300 cursor-pointer glass-card relative overflow-hidden group
        ${isDragging
                    ? 'border-blue-500 bg-blue-50/50 shadow-[0_0_40px_rgba(59,130,246,0.15)] scale-[1.02]'
                    : 'border-slate-200 bg-white/40 hover:border-blue-400 hover:bg-white/60 hover:shadow-lg hover:shadow-blue-500/5'}
        `
            }
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => document.getElementById('fileInput')?.click()}
        >
            <input
                type="file"
                id="fileInput"
                className="hidden"
                accept=".psd"
                onChange={handleInputChange}
            />
            {/* Background Glow Effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

            <div className="bg-white p-5 rounded-2xl mb-5 shadow-sm border border-slate-100 group-hover:scale-110 transition-transform duration-300">
                <UploadCloud className={`w-8 h-8 ${isDragging ? 'text-blue-500' : 'text-slate-400 group-hover:text-blue-500'} transition-colors duration-300`} />
            </div>
            <p className="text-xl font-bold text-slate-700 tracking-tight">
                Click or drag PSD file here
            </p>
            <p className="text-sm text-slate-400 mt-2 font-medium">
                Supports large files (processed locally)
            </p>
        </div>
    );
};
