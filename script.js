document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const baseImageLoader = document.getElementById('baseImageLoader');
    const watermarkImageLoader = document.getElementById('watermarkImageLoader');
    const opacitySlider = document.getElementById('opacity');
    const positionSelector = document.getElementById('position');
    const downloadBtn = document.getElementById('downloadBtn');
    const canvas = document.getElementById('canvas');
    const ctx = canvas.getContext('2d');

    const scaleButtons = document.querySelectorAll('.scale-btn');
    const sizeSlider = document.getElementById('sizeSlider');
    const sizeInput = document.getElementById('sizeInput');
    const sizeValue = document.getElementById('sizeValue');
    const rotationSlider = document.getElementById('rotationSlider');
    const rotationInput = document.getElementById('rotationInput');
    const rotationValue = document.getElementById('rotationValue');

    const formatSelector = document.getElementById('formatSelector');
    const qualityControl = document.getElementById('qualityControl');
    const qualitySlider = document.getElementById('qualitySlider');
    const qualityValue = document.getElementById('qualityValue');


    // State
    let baseImage = null;
    let watermarkImage = null;
    let sizePercent = 100;
    let rotationAngle = 0;
    let opacity = parseFloat(opacitySlider.value);
    let position = 'center';
    let outputFormat = 'jpeg';
    let outputQuality = 92;

    // --- Event Listeners ---

    baseImageLoader.addEventListener('change', (e) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            baseImage = new Image();
            baseImage.onload = () => {
                canvas.width = baseImage.width;
                canvas.height = baseImage.height;
                redrawCanvas();
            };
            baseImage.src = event.target.result;
        };
        reader.readAsDataURL(e.target.files[0]);
    });

    watermarkImageLoader.addEventListener('change', (e) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            watermarkImage = new Image();
            watermarkImage.onload = redrawCanvas;
            watermarkImage.src = event.target.result;
        };
        reader.readAsDataURL(e.target.files[0]);
    });

    // Sync size controls
    sizeSlider.addEventListener('input', (e) => {
        const value = parseInt(e.target.value, 10);
        sizePercent = value;
        sizeInput.value = value;
        sizeValue.textContent = value;
        redrawCanvas();
    });
    sizeInput.addEventListener('input', (e) => {
        const value = parseInt(e.target.value, 10);
        sizePercent = value;
        sizeSlider.value = value;
        sizeValue.textContent = value;
        redrawCanvas();
    });

    // Sync rotation controls
    rotationSlider.addEventListener('input', (e) => {
        const value = parseInt(e.target.value, 10);
        rotationAngle = value;
        rotationInput.value = value;
        rotationValue.textContent = value;
        redrawCanvas();
    });
    rotationInput.addEventListener('input', (e) => {
        const value = parseInt(e.target.value, 10);
        rotationAngle = value;
        rotationSlider.value = value;
        rotationValue.textContent = value;
        redrawCanvas();
    });


    opacitySlider.addEventListener('input', (e) => {
        opacity = parseFloat(e.target.value);
        redrawCanvas();
    });

    positionSelector.addEventListener('input', (e) => {
        position = e.target.value;
        redrawCanvas();
    });

    scaleButtons.forEach(button => {
        button.addEventListener('click', () => {
            if (!baseImage || !watermarkImage) return;

            let newPercent = 100;
            const baseRatio = baseImage.width / baseImage.height;
            const watermarkRatio = watermarkImage.width / watermarkImage.height;

            switch (button.dataset.scale) {
                case 'fit-width':
                    newPercent = (baseImage.width / watermarkImage.width) * 100;
                    break;
                case 'fit-height':
                    newPercent = (baseImage.height / watermarkImage.height) * 100;
                    break;
                case 'fill':
                     if (baseRatio > watermarkRatio) {
                        newPercent = (baseImage.width / watermarkImage.width) * 100;
                    } else {
                        newPercent = (baseImage.height / watermarkImage.height) * 100;
                    }
                    break;
                case 'original':
                    newPercent = 100;
                    break;
            }
            
            const finalPercent = Math.max(1, Math.min(Math.round(newPercent), 500));
            
            sizePercent = finalPercent;
            sizeSlider.value = finalPercent;
            sizeInput.value = finalPercent;
            sizeValue.textContent = finalPercent;

            redrawCanvas();
        });
    });

    // --- Output Settings Listeners ---
    formatSelector.addEventListener('change', (e) => {
        outputFormat = e.target.value;
        if (outputFormat === 'png') {
            qualityControl.classList.add('hidden');
        } else {
            qualityControl.classList.remove('hidden');
        }
    });

    qualitySlider.addEventListener('input', (e) => {
        const value = parseInt(e.target.value, 10);
        outputQuality = value;
        qualityValue.textContent = value;
    });


    downloadBtn.addEventListener('click', () => {
        if (!baseImage) {
            alert('請先上傳一張基底圖片！');
            return;
        }
        redrawCanvas(); // Ensure canvas is current
        
        const mimeType = `image/${outputFormat}`;
        const quality = outputQuality / 100;
        
        const link = document.createElement('a');
        link.download = `watermarked-image.${outputFormat}`;
        link.href = canvas.toDataURL(mimeType, quality);
        link.click();
    });


    // --- Core Drawing Functions ---

    function redrawCanvas() {
        if (!baseImage) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            return;
        }
        // Since JPEG doesn't support transparency, draw a white background first
        // if the output format is JPEG and the base image has transparency.
        // For simplicity, we'll just always draw a white background for JPEG.
        if (outputFormat === 'jpeg') {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        } else {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }

        ctx.drawImage(baseImage, 0, 0);

        if (!watermarkImage) return;

        const drawWidth = watermarkImage.width * (sizePercent / 100);
        const drawHeight = watermarkImage.height * (sizePercent / 100);

        const { x, y } = getWatermarkPosition(drawWidth, drawHeight);

        ctx.save();
        
        ctx.translate(x + drawWidth / 2, y + drawHeight / 2);
        ctx.rotate(rotationAngle * Math.PI / 180);
        
        ctx.globalAlpha = opacity;
        
        ctx.drawImage(watermarkImage, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
        
        ctx.restore();
    }

    function getWatermarkPosition(width, height) {
        const margin = 20;
        let x, y;

        switch (position) {
            case 'top-left':
                x = margin;
                y = margin;
                break;
            case 'top-right':
                x = canvas.width - width - margin;
                y = margin;
                break;
            case 'bottom-left':
                x = margin;
                y = canvas.height - height - margin;
                break;
            case 'bottom-right':
                x = canvas.width - width - margin;
                y = canvas.height - height - margin;
                break;
            case 'center':
            default:
                x = (canvas.width - width) / 2;
                y = (canvas.height - height) / 2;
                break;
        }
        return { x, y };
    }
});
