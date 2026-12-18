import { ArrowRight, Upload, Play } from 'lucide-react';
import Button from '../components/Button';
import AnimatedBackground from '../components/AnimatedBackground';

interface LandingProps {
  onNavigate: (page: string) => void;
}

export default function Landing({ onNavigate }: LandingProps) {
  return (
    <div className="relative min-h-screen flex flex-col">
      <AnimatedBackground nodeCount={50} />

      <nav className="relative z-10 flex items-center justify-between px-8 py-6">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xl">G</span>
          </div>
          <div>
            <h1 className="text-white font-bold text-lg">GNN Link Prediction</h1>
            <p className="text-gray-400 text-xs">Graph Neural Networks</p>
          </div>
        </div>
        <Button onClick={() => onNavigate('home')} variant="secondary">
          Dashboard <ArrowRight className="w-4 h-4 ml-2 inline" />
        </Button>
      </nav>

      <main className="relative z-10 flex-1 flex items-center justify-center px-8">
        <div className="max-w-5xl mx-auto text-center">
          <div className="mb-6 inline-block">
            <span className="px-4 py-2 bg-blue-500/10 border border-blue-500/30 rounded-full text-blue-400 text-sm font-medium">
              AI-Powered Network Analysis
            </span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
            Predicting Hidden
            <br />
            <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-500 bg-clip-text text-transparent">
              Connections
            </span>
            <br />
            Using Graph Neural Networks
          </h1>

          <p className="text-xl text-gray-400 mb-12 max-w-2xl mx-auto leading-relaxed">
            AI-driven link prediction for complex networks. Discover potential relationships
            and missing connections in large-scale graph structures.
          </p>

          <div className="flex gap-4 justify-center">
            <Button onClick={() => onNavigate('dataset')}>
              <Upload className="w-5 h-5 mr-2 inline" />
              Upload Graph Data
            </Button>
            <Button onClick={() => onNavigate('predictions')} variant="secondary">
              <Play className="w-5 h-5 mr-2 inline" />
              Run Prediction
            </Button>
          </div>

          <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            <div className="bg-gray-900/30 backdrop-blur-sm border border-gray-800 rounded-xl p-6 hover:border-blue-500/30 transition-colors">
              <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">🧠</span>
              </div>
              <h3 className="text-white font-semibold text-lg mb-2">GraphSAGE Architecture</h3>
              <p className="text-gray-400 text-sm">
                State-of-the-art graph neural network for inductive learning on large graphs
              </p>
            </div>

            <div className="bg-gray-900/30 backdrop-blur-sm border border-gray-800 rounded-xl p-6 hover:border-cyan-500/30 transition-colors">
              <div className="w-12 h-12 bg-cyan-500/10 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">⚡</span>
              </div>
              <h3 className="text-white font-semibold text-lg mb-2">High Performance</h3>
              <p className="text-gray-400 text-sm">
                Optimized for large-scale networks with millions of nodes and edges
              </p>
            </div>

            <div className="bg-gray-900/30 backdrop-blur-sm border border-gray-800 rounded-xl p-6 hover:border-blue-500/30 transition-colors">
              <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">📊</span>
              </div>
              <h3 className="text-white font-semibold text-lg mb-2">Detailed Analytics</h3>
              <p className="text-gray-400 text-sm">
                Comprehensive evaluation metrics and interactive visualizations
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 text-center py-6 text-gray-500 text-sm">
        <p>University PBL Project • Graph Neural Networks • 2024</p>
      </footer>
    </div>
  );
}
