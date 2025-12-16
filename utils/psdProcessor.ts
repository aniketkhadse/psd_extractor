import { Psd, Layer, readPsd } from 'ag-psd';

export interface ProcessedLayer extends Layer {
  uuid: string; // Add a unique ID for React keys if not present
  children?: ProcessedLayer[];
}

export const parsePsd = async (file: File): Promise<Psd> => {
  const buffer = await file.arrayBuffer();

  // readPsd in browser environment usually creates canvases if we don't skip them.
  // However, we ensure they are created.
  const psd = readPsd(buffer, {
    skipLayerImageData: false,
    skipThumbnail: true,
    // useWorker: false, // Ensure main thread for canvas creation if needed
  });

  // Post-process to ensure canvases exist (if ag-psd didn't create them due to env)
  // Note: ag-psd's readPsd might handle this if imports are correct. 
  // If not, we might need to manually handle pixel data, but let's assume valid browser usage.

  // Assign IDs to layers for React keys - TODO: Re-enable when switching from index keys
  // assignIds(psd.children);

  return psd;
};

// const assignIds = (layers: Layer[] = []) => {
//   layers.forEach((layer, index) => {
//     const pLayer = layer as ProcessedLayer;
//     if (!pLayer.uuid) {
//       pLayer.uuid = `${layer.name || 'layer'}-${index}-${Math.random().toString(36).substr(2, 9)}`;
//     }
//     if (layer.children) assignIds(layer.children);
//   });
// };

/*
 * Note: If canvases are missing, we might need to use `initializeCanvas` from ag-psd
 * but standard readPsd usually attaches them in browser.
 */

export const extractLayerImage = (layer: Layer): string | null => {
  if (layer.canvas) {
    return layer.canvas.toDataURL();
  }
  return null;
};
