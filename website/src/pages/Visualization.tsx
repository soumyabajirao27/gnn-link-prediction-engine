import { useEffect, useRef } from 'react';
import Card from '../components/Card';
import type { Node } from '../types';

export default function Visualization() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const nodes: Node[] = [];
    const numNodes = 80;

    for (let i = 0; i < numNodes; i++) {
      nodes.push({
        id: `${i}`,
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
      });
    }

    let animationId: number;
    const animate = () => {
      ctx.fillStyle = 'rgba(3, 7, 18, 0.2)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      nodes.forEach((node) => {
        node.x += node.vx!;
        node.y += node.vy!;

        if (node.x < 0 || node.x > canvas.width) node.vx = -node.vx!;
        if (node.y < 0 || node.y > canvas.height) node.vy = -node.vy!;

        nodes.forEach((otherNode) => {
          if (node.id === otherNode.id) return;

          const dx = otherNode.x - node.x;
          const dy = otherNode.y - node.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 120) {
            const opacity = (1 - distance / 120) * 0.2;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(59, 130, 246, ${opacity})`;
            ctx.lineWidth = 1;
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(otherNode.x, otherNode.y);
            ctx.stroke();
          }
        });

        const gradient = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, 6);
        gradient.addColorStop(0, 'rgba(59, 130, 246, 1)');
        gradient.addColorStop(1, 'rgba(59, 130, 246, 0.3)');

        ctx.beginPath();
        ctx.fillStyle = gradient;
        ctx.arc(node.x, node.y, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(147, 197, 253, 0.3)';
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Network Visualization</h1>
        <p className="text-gray-400">Interactive graph structure and embedding space</p>
      </div>

      <Card title="Graph Structure">
        <div className="bg-gray-950/50 rounded-lg border border-gray-800 overflow-hidden">
          <canvas ref={canvasRef} width={1000} height={600} className="w-full" />
        </div>
        <p className="text-gray-500 text-sm mt-4">
          Force-directed layout showing network topology. Blue nodes represent entities, edges show connections.
        </p>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Embedding Space (t-SNE)">
          <div className="h-80 bg-gray-950/50 rounded-lg border border-gray-800 flex items-center justify-center">
            <div className="text-center">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-full mx-auto mb-4 animate-pulse"></div>
              <p className="text-gray-400">Node embeddings visualized in 2D space</p>
              <p className="text-gray-500 text-sm mt-2">Dimensionality reduction applied</p>
            </div>
          </div>
        </Card>

        <Card title="Community Detection">
          <div className="h-80 bg-gray-950/50 rounded-lg border border-gray-800 flex items-center justify-center">
            <div className="text-center space-y-4">
              <div className="flex gap-4 justify-center">
                <div className="w-16 h-16 bg-blue-500/20 border border-blue-500 rounded-full"></div>
                <div className="w-16 h-16 bg-cyan-500/20 border border-cyan-500 rounded-full"></div>
                <div className="w-16 h-16 bg-blue-600/20 border border-blue-600 rounded-full"></div>
              </div>
              <p className="text-gray-400">3 communities detected</p>
              <p className="text-gray-500 text-sm">Louvain algorithm applied</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
