import { Layer } from 'ag-psd';

export const generateCss = (layer: Layer) => {
    const style: Record<string, string> = {};
    const rules: string[] = [];

    // 1. Text Styles
    if (layer.text) {
        const textStyle = layer.text.style;
        if (textStyle) {
            // @ts-ignore - Ag-psd types might strict on fontPostScriptName
            if ((textStyle as any).fontPostScriptName) {
                style['font-family'] = (textStyle as any).fontPostScriptName;
                rules.push(`font-family: '${(textStyle as any).fontPostScriptName}';`);
            }
            if (textStyle.fontSize) {
                style['font-size'] = `${textStyle.fontSize}px`;
                rules.push(`font-size: ${textStyle.fontSize}px;`);
            }
            if (textStyle.fillColor) {
                // @ts-ignore - Ag-psd types issue
                const { r, g, b } = textStyle.fillColor as any;
                if (r !== undefined) {
                    const color = `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
                    style['color'] = color;
                    rules.push(`color: ${color};`);
                }
            }
        }
        // Handle Paragraph styles (alignment)
        if (layer.text.paragraphStyle) {
            if (layer.text.paragraphStyle.justification) {
                style['text-align'] = layer.text.paragraphStyle.justification;
                rules.push(`text-align: ${layer.text.paragraphStyle.justification};`);
            }
        }
    }

    // 2. Opacity
    if (layer.opacity !== undefined && layer.opacity < 1) {
        // ag-psd opacity is 0-255 usually
        const opacityVal = (layer.opacity / 255).toFixed(2);
        if (opacityVal !== '1.00') {
            style['opacity'] = opacityVal;
            rules.push(`opacity: ${opacityVal};`);
        }
    }

    // 3. Dimensions (Position/Size) - Note: CSS is usually relative, but absolute for extraction
    if (layer.top !== undefined && layer.left !== undefined) {
        rules.push(`/* Position */`);
        rules.push(`top: ${layer.top}px;`);
        rules.push(`left: ${layer.left}px;`);

        const width = (layer.right || 0) - (layer.left || 0);
        const height = (layer.bottom || 0) - (layer.top || 0);

        if (width > 0) rules.push(`width: ${width}px;`);
        if (height > 0) rules.push(`height: ${height}px;`);
    }

    return {
        styleObject: style,
        cssString: rules.join('\n')
    };
};

export const rgbToHex = (r: number, g: number, b: number) => {
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase();
};
