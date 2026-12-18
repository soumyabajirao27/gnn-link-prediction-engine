import { Database, Activity, TrendingUp, Layers } from 'lucide-react';
import Card from '../components/Card';

export default function Dashboard() {
  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Dashboard Overview</h1>
        <p className="text-gray-400">Monitor your graph neural network training and predictions</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="hover:scale-105 transition-transform">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1">Total Nodes</p>
              <p className="text-3xl font-bold text-white">2,458</p>
              <p className="text-green-400 text-sm mt-2">Active dataset</p>
            </div>
            <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center">
              <Database className="w-6 h-6 text-blue-400" />
            </div>
          </div>
        </Card>

        <Card className="hover:scale-105 transition-transform">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1">Total Edges</p>
              <p className="text-3xl font-bold text-white">8,742</p>
              <p className="text-blue-400 text-sm mt-2">Connections mapped</p>
            </div>
            <div className="w-12 h-12 bg-cyan-500/10 rounded-lg flex items-center justify-center">
              <Activity className="w-6 h-6 text-cyan-400" />
            </div>
          </div>
        </Card>

        <Card className="hover:scale-105 transition-transform">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1">Graph Density</p>
              <p className="text-3xl font-bold text-white">0.145</p>
              <p className="text-gray-400 text-sm mt-2">Sparsity index</p>
            </div>
            <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-blue-400" />
            </div>
          </div>
        </Card>

        <Card className="hover:scale-105 transition-transform">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1">Avg Degree</p>
              <p className="text-3xl font-bold text-white">7.12</p>
              <p className="text-gray-400 text-sm mt-2">Per node</p>
            </div>
            <div className="w-12 h-12 bg-cyan-500/10 rounded-lg flex items-center justify-center">
              <Layers className="w-6 h-6 text-cyan-400" />
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Model Configuration">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Architecture</span>
              <span className="text-white font-medium">GraphSAGE</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Hidden Dimensions</span>
              <span className="text-white font-medium">128</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Number of Layers</span>
              <span className="text-white font-medium">3</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Aggregation</span>
              <span className="text-white font-medium">Mean Pooling</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Learning Rate</span>
              <span className="text-white font-medium">0.001</span>
            </div>
          </div>
        </Card>

        <Card title="Training Status">
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-400">Training Progress</span>
                <span className="text-white font-medium">Epoch 47/100</span>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-2">
                <div className="bg-gradient-to-r from-blue-600 to-cyan-500 h-2 rounded-full" style={{ width: '47%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-400">Current Loss</span>
                <span className="text-green-400 font-medium">0.0823</span>
              </div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-400">Training Time</span>
                <span className="text-white font-medium">12m 34s</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Status</span>
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                  <span className="text-green-400 font-medium">Training</span>
                </span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Card title="Node Embedding Visualization">
        <div className="h-64 bg-gray-950/50 rounded-lg flex items-center justify-center border border-gray-800">
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-full mx-auto mb-4 animate-pulse"></div>
            <p className="text-gray-400">Embeddings evolving during training...</p>
            <p className="text-gray-500 text-sm mt-2">t-SNE dimensionality reduction applied</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
