'use client';

import React, { useState } from 'react';
import { Psd, Layer } from 'ag-psd';
import { parsePsd } from '@/utils/psdProcessor';
import { Dropzone } from '@/components/Dropzone';
import { LayerExplorer } from '@/components/LayerExplorer';
import { DetailPanel } from '@/components/DetailPanel';
import { ColorPalette } from '@/components/ColorPalette';
import { Download, Layers, Palette, Info, Loader2 } from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

export default function Home() {
  const [psd, setPsd] = useState<Psd | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedLayer, setSelectedLayer] = useState<Layer | null>(null);
  const [activeTab, setActiveTab] = useState<'details' | 'palette'>('details');

  const handleFileSelect = async (file: File) => {
    setLoading(true);
    try {
      const parsedPsd = await parsePsd(file);
      setPsd(parsedPsd);
    } catch (error) {
      console.error('Failed to parse PSD:', error);
      alert('Error parsing PSD file. Check console for details.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadAllImages = async () => {
    if (!psd || !psd.children) return;
    const zip = new JSZip();
    const folder = zip.folder("images");

    let count = 0;
    const processLayer = (layer: Layer) => {
      if (layer.canvas) {
        // canvas.toDataURL() returns "data:image/png;base64,..."
        const dataUrl = layer.canvas.toDataURL();
        const base64Data = dataUrl.replace(/^data:image\/\w+;base64,/, "");
        const fileName = `${layer.name || 'image'}_${count++}.png`; // Ensure unique names
        folder?.file(fileName, base64Data, { base64: true });
      }
      if (layer.children) {
        layer.children.forEach(processLayer);
      }
    };

    psd.children.forEach(processLayer);

    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, "psd-images.zip");
  };

  if (!psd) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 dark:bg-black p-4">
        <h1 className="text-4xl font-bold mb-2">PSD Extractor</h1>
        <p className="text-zinc-500 mb-8">Extract layers, fonts, and colors instantly.</p>

        {loading ? (
          <div className="flex flex-col items-center">
            <Loader2 className="w-8 h-8 animate-spin text-blue-500 mb-2" />
            <p className="text-sm text-zinc-400">Processing file...</p>
          </div>
        ) : (
          <Dropzone onFileSelect={handleFileSelect} />
        )}
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-slate-50 text-slate-900 overflow-hidden font-sans selection:bg-blue-500/20">
      {/* Subtle Mesh Gradient Background */}
      <div className="fixed inset-0 bg-[radial-gradient(at_top_left,_var(--tw-gradient-stops))] from-blue-50 via-slate-50 to-slate-100 pointer-events-none" />

      {/* Header */}
      <header className="relative flex items-center justify-between px-6 py-4 z-20 glass border-b border-white/40">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-500/20">
            <Layers className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight text-slate-800">PSD Extractor</span>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={handleDownloadAllImages}
            className="flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl font-medium text-sm hover:translate-y-[-1px] hover:shadow-lg transition-all duration-200 active:scale-95"
          >
            <Download className="w-4 h-4" />
            Export Images
          </button>
          <button
            onClick={() => setPsd(null)}
            className="text-sm font-medium text-slate-500 hover:text-red-500 transition-colors px-3 py-2 rounded-lg hover:bg-red-50"
          >
            Close File
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="relative flex flex-1 overflow-hidden z-10">
        {/* Sidebar: Layer Explorer */}
        <aside className="w-80 flex flex-col glass border-r border-white/40 bg-white/50 backdrop-blur-xl">
          <div className="p-4 border-b border-slate-200/50 font-bold text-xs uppercase tracking-wider text-slate-400">
            Layers
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            {psd.children && (
              <LayerExplorer
                layers={psd.children}
                onSelectLayer={setSelectedLayer}
              />
            )}
          </div>
        </aside>

        {/* Center: Canvas Preview */}
        <main className="flex-1 overflow-auto p-12 flex items-center justify-center relative bg-slate-50/50">
          {/* Dot Pattern Background */}
          <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none"></div>

          {selectedLayer ? (
            <div className="max-w-5xl w-full text-center z-10 animate-in fade-in zoom-in duration-300">
              <div className="glass-card rounded-3xl p-10 border border-white/80 shadow-2xl shadow-slate-200/50 bg-white/60">
                <h2 className="text-2xl font-bold mb-8 text-slate-800">{selectedLayer.name}</h2>
                {selectedLayer.canvas ? (
                  <div className="relative inline-block rounded-lg overflow-hidden shadow-xl ring-1 ring-black/5 bg-[url('/transparent-grid.png')]">
                    <img
                      src={selectedLayer.canvas.toDataURL()}
                      alt="Preview"
                      className="max-h-[60vh] object-contain"
                    />
                  </div>
                ) : (
                  <div className="h-64 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 bg-slate-50/50">
                    <Layers className="w-12 h-12 mb-3 opacity-20" />
                    <p>No Renderable Preview</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center text-slate-400 bg-white/40 p-12 rounded-3xl border border-white/60 shadow-xl shadow-slate-100">
              <Layers className="w-16 h-16 mx-auto mb-4 text-slate-200" />
              <p className="text-lg font-medium text-slate-500">Select a layer to view details</p>
            </div>
          )}
        </main>

        {/* Right Sidebar: Details & Palette */}
        <aside className="w-80 flex flex-col glass border-l border-white/40 bg-white/50 backdrop-blur-xl">
          <div className="flex border-b border-slate-200/50 bg-white/20">
            <button
              onClick={() => setActiveTab('details')}
              className={`flex-1 py-3.5 text-sm font-semibold border-b-2 transition-all ${activeTab === 'details' ? 'border-blue-500 text-blue-600 bg-blue-50/50' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50/50'}`}
            >
              <div className="flex items-center justify-center gap-2">
                <Info className="w-4 h-4" /> Details
              </div>
            </button>
            <button
              onClick={() => setActiveTab('palette')}
              className={`flex-1 py-3.5 text-sm font-semibold border-b-2 transition-all ${activeTab === 'palette' ? 'border-purple-500 text-purple-600 bg-purple-50/50' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50/50'}`}
            >
              <div className="flex items-center justify-center gap-2">
                <Palette className="w-4 h-4" /> Colors
              </div>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            {activeTab === 'details' ? (
              <DetailPanel layer={selectedLayer} />
            ) : (
              <ColorPalette psd={psd} />
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

