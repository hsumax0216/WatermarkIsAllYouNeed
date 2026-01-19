// 獲取DOM元素
const imageLoader = document.getElementById('imageLoader');
const watermarkText = document.getElementById('watermarkText');
const fontSize = document.getElementById('fontSize');
const fontColor = document.getElementById('fontColor');
const opacity = document.getElementById('opacity');
const position = document.getElementById('position');
const downloadBtn = document.getElementById('downloadBtn');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

let originalImage = null;

// 當用戶上傳圖片時觸發
imageLoader.addEventListener('change', (e) => {
    const reader = new FileReader();
    reader.onload = (event) => {
        originalImage = new Image();
        originalImage.onload = () => {
            canvas.width = originalImage.width;
            canvas.height = originalImage.height;
            drawWatermark();
        };
        originalImage.src = event.target.result;
    };
    reader.readAsDataURL(e.target.files[0]);
});

// 當任何一個控件的值改變時，重新繪製水印
[watermarkText, fontSize, fontColor, opacity, position].forEach(element => {
    element.addEventListener('input', drawWatermark);
});

// 繪製水印的核心函數
function drawWatermark() {
    if (!originalImage) return;

    // 清除畫布並重新繪製原始圖片
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(originalImage, 0, 0);

    // 設置水印樣式
    const text = watermarkText.value;
    const size = parseInt(fontSize.value, 10);
    const color = fontColor.value;
    const alpha = parseFloat(opacity.value);
    const pos = position.value;

    ctx.font = `${size}px Arial`;
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // 計算水印位置
    const { x, y } = getWatermarkPosition(pos, size);

    // 繪製水印
    ctx.fillText(text, x, y);

    // 恢復透明度，以免影響其他繪圖
    ctx.globalAlpha = 1.0;
}

// 根據選擇的方位計算水印的 x, y 坐標
function getWatermarkPosition(pos, size) {
    const margin = 20; // 邊距
    let x, y;

    switch (pos) {
        case 'top-left':
            x = margin;
            y = margin;
            ctx.textAlign = 'left';
            ctx.textBaseline = 'top';
            break;
        case 'top-right':
            x = canvas.width - margin;
            y = margin;
            ctx.textAlign = 'right';
            ctx.textBaseline = 'top';
            break;
        case 'bottom-left':
            x = margin;
            y = canvas.height - margin;
            ctx.textAlign = 'left';
            ctx.textBaseline = 'bottom';
            break;
        case 'bottom-right':
            x = canvas.width - margin;
            y = canvas.height - margin;
            ctx.textAlign = 'right';
            ctx.textBaseline = 'bottom';
            break;
        case 'center':
        default:
            x = canvas.width / 2;
            y = canvas.height / 2;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            break;
    }
    return { x, y };
}

// 下載按鈕的點擊事件
downloadBtn.addEventListener('click', () => {
    if (!originalImage) {
        alert('請先上傳一張圖片！');
        return;
    }
    const link = document.createElement('a');
    link.download = 'watermarked-image.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
});
