import React, { useEffect, useRef } from 'react';
import { Move, Shield, Activity } from 'lucide-react';

export default function WireframePrism({ colegioName = 'COL-EDU 2026', totalEstudiantes = 360 }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    // Polyhedron 3D vertices (Prisma / Escudo Geométrico)
    const vertices = [
      [-1, -1.2, -0.8], [1, -1.2, -0.8], [1, 0.8, -0.8], [0, 1.6, -0.8], [-1, 0.8, -0.8],
      [-1, -1.2, 0.8],  [1, -1.2, 0.8],  [1, 0.8, 0.8],  [0, 1.6, 0.8],  [-1, 0.8, 0.8]
    ];
    const edges = [
      [0, 1], [1, 2], [2, 3], [3, 4], [4, 0],
      [5, 6], [6, 7], [7, 8], [8, 9], [9, 5],
      [0, 5], [1, 6], [2, 7], [3, 8], [4, 9]
    ];

    let angleX = 0.3;
    let angleY = 0.5;
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };
    const autoRotateSpeed = 0.007;

    let width = 320;
    let height = 260;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      width = Math.max(rect.width, 240);
      height = Math.max(rect.height, 220);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const onMouseDown = (e) => {
      isDragging = true;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e) => {
      if (!isDragging) return;
      const deltaX = e.clientX - previousMousePosition.x;
      const deltaY = e.clientY - previousMousePosition.y;
      angleY += deltaX * 0.01;
      angleX += deltaY * 0.01;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    const parent = containerRef.current;
    if (parent) {
      parent.addEventListener('mousedown', onMouseDown);
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    }

    const project = (x, y, z) => {
      const scale = Math.min(width, height) * 0.28;
      const distance = 3.8;
      const fov = 220;

      // Rotate X
      const y1 = y * Math.cos(angleX) - z * Math.sin(angleX);
      const z1 = y * Math.sin(angleX) + z * Math.cos(angleX);
      // Rotate Y
      const x2 = x * Math.cos(angleY) + z1 * Math.sin(angleY);
      const z2 = -x * Math.sin(angleY) + z1 * Math.cos(angleY);

      const factor = fov / (distance + z2);
      const xProjected = (x2 * factor * scale / 100) + width / 2;
      const yProjected = (y1 * factor * scale / 100) + height / 2;

      return [xProjected, yProjected, z2];
    };

    const render = () => {
      if (!isDragging) {
        angleY += autoRotateSpeed;
        angleX += autoRotateSpeed * 0.35;
      }

      ctx.clearRect(0, 0, width, height);
      const projected = vertices.map(v => project(v[0], v[1], v[2]));

      // Draw Edges with Wine -> Teal Gradient
      ctx.lineWidth = 1.8;
      edges.forEach(edge => {
        const p1 = projected[edge[0]];
        const p2 = projected[edge[1]];
        const grad = ctx.createLinearGradient(p1[0], p1[1], p2[0], p2[1]);
        grad.addColorStop(0, '#DE3673'); // Wine glow
        grad.addColorStop(1, '#34D399'); // Teal accent
        ctx.strokeStyle = grad;
        ctx.beginPath();
        ctx.moveTo(p1[0], p1[1]);
        ctx.lineTo(p2[0], p2[1]);
        ctx.stroke();
      });

      // Draw Vertex Nodes
      projected.forEach(p => {
        ctx.beginPath();
        ctx.arc(p[0], p[1], 3, 0, Math.PI * 2);
        ctx.fillStyle = '#FFF1F5';
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (parent) parent.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div ref={containerRef} className="prism-box" data-tilt title="Arrastra para rotar el prisma">
      <canvas ref={canvasRef} id="prismCanvas" />
      <div className="prism-telemetry">
        <span><Move size={14} /> Arrastra para rotar 3D</span>
        <span style={{ color: 'var(--wine-400)' }}><Shield size={14} /> {colegioName}</span>
        <span style={{ color: 'var(--teal-400)' }}><Activity size={14} /> CAPACIDAD: {totalEstudiantes} ALUMNOS</span>
      </div>
    </div>
  );
}
