
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

// Variables
let variables = {
        consumo: 0,
        inversion: 0,
        gasto: 0,
        exportaciones: 0,
        importaciones: 0,
        impuestos: 0
    };
    
    // Equilibrios
    const equilibrio0 = { y: 8000, p: 100 };
    let equilibrio1 = { y: 8000, p: 100 };
    
    // Animación
    let currentShift = 0;
    let targetShift = 0;
    let currentEq = { y: equilibrio0.y, p: equilibrio0.p };
    
    // Configuración
    const padding = 60;
    const graphWidth = canvas.width - padding * 2;
    const graphHeight = canvas.height - padding * 2;
    
    function calculateShift() {
        // Exportaciones netas
        const xn = variables.exportaciones - variables.importaciones;
        
        // Consumo afectado por impuestos (los impuestos reducen el consumo disponible)
        const consumoEfectivo = variables.consumo - (variables.impuestos * 0.6);
        
        // Total
        const total = consumoEfectivo + variables.inversion + variables.gasto + xn;
        
        return (total / 100) * graphWidth * 0.4;
    }
    
    function calculateNewEquilibrium(shift) {
        // Desplazamiento en términos de Y
        const yShift = (shift / graphWidth) * 4000;
        
        // Funciones:
        // DA: P = 200 - 0.0125*Y (desplazada)
        // OA: P = 40 + 0.0075*Y
        
        // Para encontrar intersección, igualamos:
        // 200 - 0.0125*(Y - yShift) = 40 + 0.0075*Y
        // 200 - 0.0125*Y + 0.0125*yShift = 40 + 0.0075*Y
        // 160 + 0.0125*yShift = 0.02*Y
        // Y = (160 + 0.0125*yShift) / 0.02
        
        const newY = (160 + 0.0125 * yShift) / 0.02;
        
        // Calcular P usando la función de OA
        const newP = 40 + 0.0075 * newY;
        
        return { y: Math.round(newY), p: Math.round(newP * 10) / 10 };
    }
    
    function yToCanvas(y) {
        const yRatio = (y - 5000) / 8000;
        return padding + graphHeight * (1 - yRatio);
    }
    
    function pToCanvas(p) {
        const pRatio = (p - 50) / 100;
        return padding + graphHeight * (1 - pRatio);
    }
    
    function canvasToY(cy) {
        const yRatio = 1 - (cy - padding) / graphHeight;
        return 5000 + yRatio * 8000;
    }
    
    function canvasToP(cy) {
        const pRatio = 1 - (cy - padding) / graphHeight;
        return 50 + pRatio * 100;
    }
    
    function drawAxes() {
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        
        // Ejes
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, canvas.height - padding);
        ctx.lineTo(canvas.width - padding, canvas.height - padding);
        ctx.stroke();
        
        // Flechas
        ctx.fillStyle = '#333';
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding - 5, padding + 10);
        ctx.lineTo(padding + 5, padding + 10);
        ctx.closePath();
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(canvas.width - padding, canvas.height - padding);
        ctx.lineTo(canvas.width - padding - 10, canvas.height - padding - 5);
        ctx.lineTo(canvas.width - padding - 10, canvas.height - padding + 5);
        ctx.closePath();
        ctx.fill();
        
        // Etiquetas
        ctx.fillStyle = '#333';
        ctx.font = 'bold 13px Arial';
        ctx.textAlign = 'center';
        ctx.save();
        ctx.translate(padding - 40, canvas.height / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText('Nivel de Precios (P)', 0, 0);
        ctx.restore();
        ctx.fillText('PIB Real (Y)', canvas.width / 2, canvas.height - padding + 40);
        
        // Marcas en los ejes
        ctx.font = '11px Arial';
        ctx.fillStyle = '#666';
        
        // Eje Y
        for (let p = 60; p <= 140; p += 20) {
            const cy = pToCanvas(p);
            ctx.fillText(p, padding - 25, cy + 4);
            ctx.beginPath();
            ctx.moveTo(padding - 5, cy);
            ctx.lineTo(padding, cy);
            ctx.strokeStyle = '#999';
            ctx.lineWidth = 1;
            ctx.stroke();
        }
        
        // Eje X
        for (let y = 6000; y <= 12000; y += 2000) {
            const cx = padding + ((y - 5000) / 8000) * graphWidth;
            ctx.fillText(y, cx, canvas.height - padding + 20);
            ctx.beginPath();
            ctx.moveTo(cx, canvas.height - padding);
            ctx.lineTo(cx, canvas.height - padding + 5);
            ctx.stroke();
        }
    }
    
    function drawDemandCurve(shift, color, lineWidth, label) {
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.beginPath();
        
        let started = false;
        for (let y = 5000; y <= 13000; y += 100) {
            // Función de demanda: P = 200 - 0.0125*Y
            const p = 200 - 0.0125 * y;
            
            // Desplazamiento
            const yShifted = y + (shift / graphWidth) * 4000;
            
            if (p >= 50 && p <= 150 && yShifted >= 5000 && yShifted <= 13000) {
                const cx = padding + ((yShifted - 5000) / 8000) * graphWidth;
                const cy = pToCanvas(p);
                
                if (!started) {
                    ctx.moveTo(cx, cy);
                    started = true;
                } else {
                    ctx.lineTo(cx, cy);
                }
            }
        }
        ctx.stroke();
        
        // Etiqueta
        ctx.fillStyle = color;
        ctx.font = 'bold 15px Arial';
        const labelY = 11000 + (shift / graphWidth) * 4000;
        const labelP = 200 - 0.0125 * 11000;
        if (labelY >= 5000 && labelY <= 13000) {
            const cx = padding + ((labelY - 5000) / 8000) * graphWidth;
            const cy = pToCanvas(labelP);
            ctx.fillText(label, cx + 10, cy);
        }
    }
    
    function drawSupplyCurve() {
        ctx.strokeStyle = '#f39c12';
        ctx.lineWidth = 3;
        ctx.beginPath();
        
        // Función de oferta: P = 40 + 0.0075*Y (pendiente positiva)
        for (let y = 5000; y <= 13000; y += 100) {
            const p = 40 + 0.0075 * y;
            
            if (p >= 50 && p <= 150) {
                const cx = padding + ((y - 5000) / 8000) * graphWidth;
                const cy = pToCanvas(p);
                
                if (y === 5000) {
                    ctx.moveTo(cx, cy);
                } else {
                    ctx.lineTo(cx, cy);
                }
            }
        }
        ctx.stroke();
        
        // Etiqueta
        ctx.fillStyle = '#f39c12';
        ctx.font = 'bold 15px Arial';
        ctx.fillText('OA', canvas.width - padding - 50, pToCanvas(140) - 10);
    }
    
    function drawEquilibrium(eq, color, label) {
        const cx = padding + ((eq.y - 5000) / 8000) * graphWidth;
        const cy = pToCanvas(eq.p);
        
        // Punto
        ctx.beginPath();
        ctx.arc(cx, cy, 6, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Líneas punteadas
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        
        ctx.beginPath();
        ctx.moveTo(padding, cy);
        ctx.lineTo(cx, cy);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx, canvas.height - padding);
        ctx.stroke();
        
        ctx.setLineDash([]);
        
        // Etiqueta
        ctx.fillStyle = color;
        ctx.font = 'bold 14px Arial';
        ctx.fillText(label, cx - 20, cy - 15);
    }
    
    function updateDisplay() {
        document.getElementById('y0').textContent = equilibrio0.y.toLocaleString();
        document.getElementById('p0').textContent = equilibrio0.p.toFixed(1);
        document.getElementById('y1').textContent = currentEq.y.toLocaleString();
        document.getElementById('p1').textContent = currentEq.p.toFixed(1);
        
        const deltaY = currentEq.y - equilibrio0.y;
        const deltaP = currentEq.p - equilibrio0.p;
        const deltaYPercent = ((deltaY / equilibrio0.y) * 100).toFixed(2);
        const deltaPPercent = ((deltaP / equilibrio0.p) * 100).toFixed(2);
        
        const dyEl = document.getElementById('deltaY');
        dyEl.textContent = (deltaY >= 0 ? '+' : '') + deltaY.toLocaleString();
        dyEl.className = deltaY >= 0 ? 'delta-positive' : 'delta-negative';
        
        const dpEl = document.getElementById('deltaP');
        dpEl.textContent = (deltaP >= 0 ? '+' : '') + deltaP.toFixed(1);
        dpEl.className = deltaP >= 0 ? 'delta-positive' : 'delta-negative';
        
        const dypEl = document.getElementById('deltaYPercent');
        dypEl.textContent = (deltaYPercent >= 0 ? '+' : '') + deltaYPercent + '%';
        dypEl.className = deltaYPercent >= 0 ? 'delta-positive' : 'delta-negative';
        
        const dppEl = document.getElementById('deltaPPercent');
        dppEl.textContent = (deltaPPercent >= 0 ? '+' : '') + deltaPPercent + '%';
        dppEl.className = deltaPPercent >= 0 ? 'delta-positive' : 'delta-negative';
    }
    
    function animate() {
        // Animación suave
        currentShift += (targetShift - currentShift) * 0.1;
        
        const newEq = calculateNewEquilibrium(currentShift);
        currentEq.y += (newEq.y - currentEq.y) * 0.1;
        currentEq.p += (newEq.p - currentEq.p) * 0.1;
        
        // Dibujar
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawAxes();
        drawSupplyCurve();
        drawDemandCurve(0, '#667eea', 3, 'DA₀');
        drawEquilibrium(equilibrio0, '#11998e', 'E₀');
        
        if (Math.abs(currentShift) > 1) {
            const color = currentShift > 0 ? '#ff6b9d' : '#9b59b6';
            drawDemandCurve(currentShift, color, 4, 'DA₁');
            drawEquilibrium(currentEq, '#ee0979', 'E₁');
        }
        
        updateDisplay();
        requestAnimationFrame(animate);
    }
    
    // Event listeners
    function setupControl(id, varName) {
        const input = document.getElementById(id);
        const display = document.getElementById(id + '-val');
        
        input.addEventListener('input', (e) => {
            const value = parseInt(e.target.value);
            variables[varName] = value;
            display.textContent = (value > 0 ? '+' : '') + value + '%';
            targetShift = calculateShift();
        });
    }
    
    setupControl('consumo', 'consumo');
    setupControl('inversion', 'inversion');
    setupControl('gasto', 'gasto');
    setupControl('exportaciones', 'exportaciones');
    setupControl('importaciones', 'importaciones');
    setupControl('impuestos', 'impuestos');
    
    animate();
