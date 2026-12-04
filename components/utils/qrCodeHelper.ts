// Real, scannable QR codes (encoder from @zxing/library)
import {BarcodeFormat, EncodeHintType, QRCodeWriter} from "@zxing/library";

// true = dark module
export const getQrMatrix = (text: string): boolean[][] => {
    if (!text) return [];
    const hints = new Map<EncodeHintType, any>([
        [EncodeHintType.MARGIN, 0],
        [EncodeHintType.ERROR_CORRECTION, "M"],
        [EncodeHintType.CHARACTER_SET, "UTF-8"]
    ]);
    const matrix = new QRCodeWriter().encode(text, BarcodeFormat.QR_CODE, 0, 0, hints);
    return Array.from({length: matrix.getHeight()}, (_, y) =>
        Array.from({length: matrix.getWidth()}, (_, x) => matrix.get(x, y)));
};

// One SVG path for all dark modules, with a 4-module quiet zone
export const getQrPath = (matrix: boolean[][], quiet: number = 4) => {
    let path = "";
    matrix.forEach((row, y) => row.forEach((dark, x) => {
        if (dark) path += `M${x + quiet} ${y + quiet}h1v1h-1z`;
    }));
    return {path, size: (matrix.length || 0) + quiet * 2};
};

export const getQrSvgString = (text: string, color: string = "#0f2d40") => {
    const {path, size} = getQrPath(getQrMatrix(text));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="#fff"/><path d="${path}" fill="${color}"/></svg>`;
};
