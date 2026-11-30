/**
 * NEXUS - Animated constellation background.
 */

class InteractiveBlobs {
  constructor() {
    this.nodes = [];
    this.frame = null;
    this.width = 0;
    this.height = 0;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.init();
  }

  init() {
    let container = document.getElementById('blob-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'blob-container';
      container.className = 'glass-bg-container';
      container.setAttribute('aria-hidden', 'true');
      document.body.insertBefore(container, document.body.firstChild);
    }

    ['aurora-ribbon-blue', 'aurora-ribbon-violet', 'aurora-ribbon-gold'].forEach(className => {
      const ribbon = document.createElement('div');
      ribbon.className = 'aurora-ribbon ' + className;
      container.appendChild(ribbon);
    });

    this.canvas = document.createElement('canvas');
    this.canvas.className = 'background-network';
    container.appendChild(this.canvas);
    this.context = this.canvas.getContext('2d');
    this.overlay = document.createElement('div');
    this.overlay.className = 'glass-bg-overlay';
    container.appendChild(this.overlay);

    this.resize();
    window.addEventListener('resize', () => this.resize());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        cancelAnimationFrame(this.frame);
      } else if (!this.reducedMotion) {
        this.animate();
      }
    });

    if (!this.reducedMotion) this.animate();
  }

  resize() {
    const oldWidth = this.width;
    const oldHeight = this.height;
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    this.canvas.width = Math.round(this.width * ratio);
    this.canvas.height = Math.round(this.height * ratio);
    this.context.setTransform(ratio, 0, 0, ratio, 0, 0);

    const count = Math.min(64, Math.max(22, Math.round((this.width * this.height) / 23000)));
    if (!this.nodes.length) {
      this.nodes = Array.from({ length: count }, () => this.createNode());
    } else {
      this.nodes = this.nodes.slice(0, count);
      while (this.nodes.length < count) this.nodes.push(this.createNode());
      if (oldWidth && oldHeight) {
        this.nodes.forEach(node => {
          node.x = (node.x / oldWidth) * this.width;
          node.y = (node.y / oldHeight) * this.height;
        });
      }
    }

    this.draw();
    if (!this.reducedMotion && !document.hidden) this.animate();
  }

  createNode() {
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.08 + Math.random() * 0.16;
    return {
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 0.7 + Math.random() * 1.2,
      gold: Math.random() > 0.84,
      phase: Math.random() * Math.PI * 2
    };
  }

  draw() {
    const context = this.context;
    context.clearRect(0, 0, this.width, this.height);

    for (let i = 0; i < this.nodes.length; i++) {
      const node = this.nodes[i];
      if (!this.reducedMotion && !document.hidden) {
        node.x += node.vx;
        node.y += node.vy;
        if (node.x < 0 || node.x > this.width) node.vx *= -1;
        if (node.y < 0 || node.y > this.height) node.vy *= -1;
        node.x = Math.max(0, Math.min(this.width, node.x));
        node.y = Math.max(0, Math.min(this.height, node.y));
        node.phase += 0.015;
      }

      for (let j = i + 1; j < this.nodes.length; j++) {
        const other = this.nodes[j];
        const dx = node.x - other.x;
        const dy = node.y - other.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < 175) {
          const opacity = (1 - distance / 175) * 0.27;
          context.strokeStyle = `rgba(140, 180, 226, ${opacity})`;
          context.lineWidth = 0.7;
          context.beginPath();
          context.moveTo(node.x, node.y);
          context.lineTo(other.x, other.y);
          context.stroke();
        }
      }

      const pulse = 0.72 + Math.sin(node.phase) * 0.22;
      context.beginPath();
      context.arc(node.x, node.y, node.radius * 4, 0, Math.PI * 2);
      context.fillStyle = node.gold
        ? 'rgba(244, 205, 119, 0.08)'
        : 'rgba(118, 177, 255, 0.08)';
      context.fill();
      context.beginPath();
      context.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      context.fillStyle = node.gold
        ? `rgba(244, 205, 119, ${pulse})`
        : `rgba(190, 218, 255, ${pulse})`;
      context.fill();
    }
  }

  animate() {
    cancelAnimationFrame(this.frame);
    this.draw();
    if (!this.reducedMotion && !document.hidden) {
      this.frame = requestAnimationFrame(() => this.animate());
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new InteractiveBlobs();
});
