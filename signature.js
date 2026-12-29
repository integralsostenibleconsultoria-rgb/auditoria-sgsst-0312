// ============================================================================
// Motor de Firma Táctil en Pantalla (Celular Android / iPhone + Mouse / Lápiz)
// Soporta alta resolución (devicePixelRatio), suavizado de trazos, deshacer,
// recorte automático a PNG transparente y carga de firma desde imagen.
// ============================================================================

(function () {
  class TouchSignaturePad {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.color = options.color || '#0f172a';
      this.lineWidth = options.lineWidth || 2.8;
      this.onChange = options.onChange || (() => {});

      this.strokes = [];
      this.currentStroke = null;
      this.isDrawing = false;
      this.dpr = Math.max(window.devicePixelRatio || 1, 2);

      this._bindEvents();
      this.resize(false);
    }

    resize(preserve = true) {
      const rect = this.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const prevStrokes = preserve ? this.strokes : [];
      const prevW = this._cssWidth || rect.width;
      const prevH = this._cssHeight || rect.height;

      this._cssWidth = rect.width;
      this._cssHeight = rect.height;

      this.canvas.width = Math.round(rect.width * this.dpr);
      this.canvas.height = Math.round(rect.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      if (preserve && prevStrokes.length && prevW > 0 && prevH > 0) {
        const sx = rect.width / prevW;
        const sy = rect.height / prevH;
        this.strokes = prevStrokes.map((s) => ({
          ...s,
          points: s.points.map((p) => ({ x: p.x * sx, y: p.y * sy }))
        }));
      }

      this.redraw();
    }

    setColor(color) {
      this.color = color;
    }

    setLineWidth(width) {
      this.lineWidth = Number(width) || 2.8;
    }

    isEmpty() {
      return this.strokes.length === 0;
    }

    clear() {
      this.strokes = [];
      this.currentStroke = null;
      this.redraw();
      this.onChange(true);
    }

    undo() {
      if (!this.strokes.length) return;
      this.strokes.pop();
      this.redraw();
      this.onChange(this.isEmpty());
    }

    _getPoint(ev) {
      const rect = this.canvas.getBoundingClientRect();
      let clientX, clientY;
      if (ev.touches && ev.touches.length) {
        clientX = ev.touches[0].clientX;
        clientY = ev.touches[0].clientY;
      } else {
        clientX = ev.clientX;
        clientY = ev.clientY;
      }
      return {
        x: clientX - rect.left,
        y: clientY - rect.top
      };
    }

    _start(ev) {
      if (ev.button && ev.button !== 0) return;
      ev.preventDefault();
      if (this.canvas.setPointerCapture && ev.pointerId !== undefined) {
        try {
          this.canvas.setPointerCapture(ev.pointerId);
        } catch (_) {}
      }
      const pt = this._getPoint(ev);
      this.isDrawing = true;
      this.currentStroke = {
        color: this.color,
        width: this.lineWidth,
        points: [pt]
      };
      this.strokes.push(this.currentStroke);
      this._drawDot(pt, this.color, this.lineWidth);
      this.onChange(false);
    }

    _move(ev) {
      if (!this.isDrawing || !this.currentStroke) return;
      ev.preventDefault();
      const pt = this._getPoint(ev);
      const pts = this.currentStroke.points;
      const last = pts[pts.length - 1];
      const dx = pt.x - last.x;
      const dy = pt.y - last.y;
      if (dx * dx + dy * dy < 1.2) return;
      pts.push(pt);
      this.redraw();
    }

    _end(ev) {
      if (!this.isDrawing) return;
      if (ev && ev.preventDefault) ev.preventDefault();
      this.isDrawing = false;
      this.currentStroke = null;
      this.redraw();
    }

    _bindEvents() {
      // Pointer Events cubren Android táctil, iPhone táctil, Apple Pencil y Mouse
      if (window.PointerEvent) {
        this.canvas.addEventListener('pointerdown', (e) => this._start(e), { passive: false });
        this.canvas.addEventListener('pointermove', (e) => this._move(e), { passive: false });
        this.canvas.addEventListener('pointerup', (e) => this._end(e), { passive: false });
        this.canvas.addEventListener('pointercancel', (e) => this._end(e), { passive: false });
      } else {
        this.canvas.addEventListener('touchstart', (e) => this._start(e), { passive: false });
        this.canvas.addEventListener('touchmove', (e) => this._move(e), { passive: false });
        this.canvas.addEventListener('touchend', (e) => this._end(e), { passive: false });
        this.canvas.addEventListener('mousedown', (e) => this._start(e));
        window.addEventListener('mousemove', (e) => this._move(e));
        window.addEventListener('mouseup', (e) => this._end(e));
      }
    }

    _drawDot(pt, color, width) {
      const ctx = this.ctx;
      ctx.save();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, width / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawStroke(stroke) {
      const pts = stroke.points;
      if (!pts.length) return;
      if (pts.length === 1) {
        this._drawDot(pts[0], stroke.color, stroke.width);
        return;
      }

      const ctx = this.ctx;
      ctx.save();
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);

      for (let i = 1; i < pts.length - 1; i++) {
        const midX = (pts[i].x + pts[i + 1].x) / 2;
        const midY = (pts[i].y + pts[i + 1].y) / 2;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
      }

      const last = pts[pts.length - 1];
      ctx.lineTo(last.x, last.y);
      ctx.stroke();
      ctx.restore();
    }

    redraw() {
      const w = this._cssWidth || this.canvas.width / this.dpr;
      const h = this._cssHeight || this.canvas.height / this.dpr;
      this.ctx.clearRect(0, 0, w, h);
      for (const stroke of this.strokes) {
        this._drawStroke(stroke);
      }
    }

    // Exporta PNG recortado al área de la firma con fondo 100% transparente
    // para que se vea limpio al "pegarlo" en actas y documentos PDF.
    exportTrimmedDataURL() {
      if (this.isEmpty()) return null;

      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      let maxStrokeWidth = 4;

      for (const stroke of this.strokes) {
        maxStrokeWidth = Math.max(maxStrokeWidth, stroke.width);
        for (const p of stroke.points) {
          if (p.x < minX) minX = p.x;
          if (p.y < minY) minY = p.y;
          if (p.x > maxX) maxX = p.x;
          if (p.y > maxY) maxY = p.y;
        }
      }

      const pad = Math.ceil(maxStrokeWidth * 2 + 12);
      const cropW = Math.max(Math.ceil(maxX - minX) + pad * 2, 120);
      const cropH = Math.max(Math.ceil(maxY - minY) + pad * 2, 56);

      const out = document.createElement('canvas');
      const scale = 2;
      out.width = cropW * scale;
      out.height = cropH * scale;
      const octx = out.getContext('2d');
      octx.scale(scale, scale);

      const offsetX = pad - minX;
      const offsetY = pad - minY;

      for (const stroke of this.strokes) {
        const pts = stroke.points;
        if (!pts.length) continue;
        if (pts.length === 1) {
          octx.fillStyle = stroke.color;
          octx.beginPath();
          octx.arc(pts[0].x + offsetX, pts[0].y + offsetY, stroke.width / 2, 0, Math.PI * 2);
          octx.fill();
          continue;
        }
        octx.strokeStyle = stroke.color;
        octx.lineWidth = stroke.width;
        octx.lineCap = 'round';
        octx.lineJoin = 'round';
        octx.beginPath();
        octx.moveTo(pts[0].x + offsetX, pts[0].y + offsetY);
        for (let i = 1; i < pts.length - 1; i++) {
          const midX = (pts[i].x + pts[i + 1].x) / 2 + offsetX;
          const midY = (pts[i].y + pts[i + 1].y) / 2 + offsetY;
          octx.quadraticCurveTo(pts[i].x + offsetX, pts[i].y + offsetY, midX, midY);
        }
        const last = pts[pts.length - 1];
        octx.lineTo(last.x + offsetX, last.y + offsetY);
        octx.stroke();
      }

      return out.toDataURL('image/png');
    }
  }

  window.TouchSignaturePad = TouchSignaturePad;
})();
