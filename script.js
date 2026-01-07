// QR Code Generator - Main JavaScript File

let logoImage = null;

// Dark Mode Toggle
const darkModeToggle = document.getElementById('darkModeToggle');
const darkModeIcon = document.getElementById('darkModeIcon');
const html = document.documentElement;

// Check for saved dark mode preference
try {
    if (localStorage.getItem('darkMode') === 'true') {
        html.classList.add('dark');
        darkModeIcon.textContent = '☀️';
    }
} catch (e) {
    // localStorage blocked, use default light mode
}

darkModeToggle.addEventListener('click', () => {
    html.classList.toggle('dark');
    const isDark = html.classList.contains('dark');
    darkModeIcon.textContent = isDark ? '☀️' : '🌙';
    try {
        localStorage.setItem('darkMode', isDark);
    } catch (e) {
        // localStorage blocked, continue without saving preference
    }
});

// Logo Upload Handler
document.getElementById('logoInput').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                logoImage = img;
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    } else {
        logoImage = null;
    }
});

// Generate QR Code
document.getElementById('generateBtn').addEventListener('click', generateQR);

function generateQR() {
    const input = document.getElementById('qrInput').value.trim();
    const colorDark = document.getElementById('colorDark').value;
    const colorLight = document.getElementById('colorLight').value;
    const size = parseInt(document.getElementById('qrSize').value);
    const style = document.getElementById('qrStyle').value;
    const frame = document.getElementById('frameStyle').value;

    if (!input) {
        alert('Please enter a URL or text to generate QR code');
        return;
    }

    // Create QR code on canvas
    const canvas = document.getElementById('qrCanvas');
    const ctx = canvas.getContext('2d');
    
    // Calculate frame padding
    let framePadding = 0;
    if (frame !== 'none') {
        framePadding = frame === 'elegant' ? 30 : 20;
    }
    
    const qrSize = size - (framePadding * 2);
    
    // Generate QR using QRCode.js library
    const tempDiv = document.createElement('div');
    const qrcode = new QRCode(tempDiv, {
        text: input,
        width: qrSize,
        height: qrSize,
        colorDark: colorDark,
        colorLight: colorLight,
        correctLevel: QRCode.CorrectLevel.H
    });
    
    // Wait for QR to be generated
    setTimeout(() => {
        const qrCanvas = tempDiv.querySelector('canvas');
        
        // Set canvas size including frame
        canvas.width = size;
        canvas.height = size;
        
        // Clear canvas
        ctx.clearRect(0, 0, size, size);
        
        // Draw frame background
        ctx.fillStyle = colorLight;
        ctx.fillRect(0, 0, size, size);
        
        // Draw frame
        if (frame !== 'none') {
            drawFrame(ctx, size, frame, colorDark);
        }
        
        // Apply QR style
        if (style === 'square') {
            ctx.drawImage(qrCanvas, framePadding, framePadding, qrSize, qrSize);
        } else {
            applyQRStyle(ctx, qrCanvas, framePadding, qrSize, style, colorDark, colorLight);
        }
        
        // Draw logo if uploaded
        if (logoImage) {
            drawLogo(ctx, size, framePadding);
        }
        
        // Add animation class
        canvas.classList.add('qr-generated');
        
        // Enable download button
        document.getElementById('downloadBtn').disabled = false;
    }, 100);
}

// Draw Frame
function drawFrame(ctx, size, frameType, color) {
    ctx.strokeStyle = color;
    
    if (frameType === 'simple') {
        ctx.lineWidth = 4;
        ctx.strokeRect(10, 10, size - 20, size - 20);
    } else if (frameType === 'rounded') {
        ctx.lineWidth = 4;
        roundRect(ctx, 10, 10, size - 20, size - 20, 16, false, true);
    } else if (frameType === 'elegant') {
        ctx.lineWidth = 6;
        roundRect(ctx, 15, 15, size - 30, size - 30, 12, false, true);
        
        // Add shadow effect
        ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;
        roundRect(ctx, 15, 15, size - 30, size - 30, 12, false, true);
        ctx.shadowColor = 'transparent';
    }
}

// Rounded rectangle helper
function roundRect(ctx, x, y, width, height, radius, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
    if (fill) ctx.fill();
    if (stroke) ctx.stroke();
}

// Apply QR Style (dots or rounded)
function applyQRStyle(ctx, sourceCanvas, offset, size, style, colorDark, colorLight) {
    const sourceCtx = sourceCanvas.getContext('2d');
    const imageData = sourceCtx.getImageData(0, 0, sourceCanvas.width, sourceCanvas.height);
    const data = imageData.data;
    
    const moduleSize = sourceCanvas.width / 33; // Approximate module count
    
    ctx.fillStyle = colorLight;
    ctx.fillRect(offset, offset, size, size);
    
    for (let y = 0; y < sourceCanvas.height; y += moduleSize) {
        for (let x = 0; x < sourceCanvas.width; x += moduleSize) {
            const i = (Math.floor(y) * sourceCanvas.width + Math.floor(x)) * 4;
            const isDark = data[i] < 128;
            
            if (isDark) {
                ctx.fillStyle = colorDark;
                const drawX = offset + x;
                const drawY = offset + y;
                
                if (style === 'dots') {
                    ctx.beginPath();
                    ctx.arc(drawX + moduleSize / 2, drawY + moduleSize / 2, moduleSize / 2.5, 0, Math.PI * 2);
                    ctx.fill();
                } else if (style === 'rounded') {
                    roundRect(ctx, drawX, drawY, moduleSize - 1, moduleSize - 1, moduleSize / 4, true, false);
                }
            }
        }
    }
}

// Draw Logo in Center
function drawLogo(ctx, canvasSize, framePadding) {
    const logoSize = (canvasSize - framePadding * 2) * 0.2; // 20% of QR size
    const x = (canvasSize - logoSize) / 2;
    const y = (canvasSize - logoSize) / 2;
    
    // Draw white background for logo
    ctx.fillStyle = 'white';
    ctx.fillRect(x - 5, y - 5, logoSize + 10, logoSize + 10);
    
    // Draw logo
    ctx.drawImage(logoImage, x, y, logoSize, logoSize);
    
    // Draw border around logo
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 5, y - 5, logoSize + 10, logoSize + 10);
}

// Download QR Code
document.getElementById('downloadBtn').addEventListener('click', downloadQR);

function downloadQR() {
    const canvas = document.getElementById('qrCanvas');
    const format = document.getElementById('downloadFormat').value;
    
    if (!canvas.width || !canvas.height) {
        alert('Please generate a QR code first');
        return;
    }
    
    if (format === 'png') {
        downloadAsPNG(canvas);
    } else if (format === 'jpeg') {
        downloadAsJPEG(canvas);
    } else if (format === 'pdf') {
        downloadAsPDF(canvas);
    }
}

function downloadAsPNG(canvas) {
    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = 'qrcode.png';
    link.href = url;
    link.click();
}

function downloadAsJPEG(canvas) {
    const url = canvas.toDataURL('image/jpeg', 0.95);
    const link = document.createElement('a');
    link.download = 'qrcode.jpg';
    link.href = url;
    link.click();
}

function downloadAsPDF(canvas) {
    const { jsPDF } = window.jspdf;
    const imgData = canvas.toDataURL('image/png');
    
    // Create PDF with A4 size
    const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
    });
    
    // Calculate dimensions to center QR code
    const imgWidth = 100;
    const imgHeight = 100;
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const x = (pageWidth - imgWidth) / 2;
    const y = (pageHeight - imgHeight) / 2;
    
    pdf.addImage(imgData, 'PNG', x, y, imgWidth, imgHeight);
    pdf.save('qrcode.pdf');
}

// Allow Enter key to generate
document.getElementById('qrInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        generateQR();
    }
});

// Smooth scroll for navigation
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});