import { TrendingUp, Target, Zap, Award } from 'lucide-react';
import Card from '../components/Card';

const metrics = [
  {
    name: 'AUC-ROC',
    value: 0.924,
    description: 'Area Under Curve',
    icon: TrendingUp,
    color: 'blue',
  },
  {
    name: 'Precision',
    value: 0.867,
    description: 'At K=100',
    icon: Target,
    color: 'cyan',
  },
  {
    name: 'Recall',
    value: 0.791,
    description: 'At K=100',
    icon: Zap,
    color: 'blue',
  },
  {
    name: 'F1 Score',
    value: 0.827,
    description: 'Harmonic Mean',
    icon: Award,
    color: 'cyan',
  },
];

const modelComparison = [
  { model: 'GraphSAGE', auc: 0.924, precision: 0.867, recall: 0.791, f1: 0.827 },
  { model: 'GCN', auc: 0.898, precision: 0.834, recall: 0.756, f1: 0.793 },
  { model: 'GAT', auc: 0.911, precision: 0.852, recall: 0.778, f1: 0.813 },
  { model: 'Node2Vec', auc: 0.856, precision: 0.789, recall: 0.721, f1: 0.753 },
];

export default function Evaluation() {
  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Model Evaluation</h1>
        <p className="text-gray-400">Performance metrics and comparative analysis</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.name} className="hover:scale-105 transition-transform">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-gray-400 text-sm mb-1">{metric.name}</p>
                  <p className="text-4xl font-bold text-white">{metric.value.toFixed(3)}</p>
                  <p className="text-gray-500 text-xs mt-1">{metric.description}</p>
                </div>
                <div
                  className={`w-12 h-12 bg-${metric.color}-500/10 rounded-lg flex items-center justify-center`}
                >
                  <Icon className={`w-6 h-6 text-${metric.color}-400`} />
                </div>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-2">
                <div
                  className={`bg-gradient-to-r from-${metric.color}-600 to-cyan-500 h-2 rounded-full`}
                  style={{ width: `${metric.value * 100}%` }}
                ></div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Model Comparison">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Model</th>
                  <th className="text-center py-3 px-4 text-gray-400 font-medium">AUC</th>
                  <th className="text-center py-3 px-4 text-gray-400 font-medium">Precision</th>
                  <th className="text-center py-3 px-4 text-gray-400 font-medium">Recall</th>
                  <th className="text-center py-3 px-4 text-gray-400 font-medium">F1</th>
                </tr>
              </thead>
              <tbody>
                {modelComparison.map((row, idx) => (
                  <tr
                    key={idx}
                    className={`border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors ${
                      idx === 0 ? 'bg-blue-500/5' : ''
                    }`}
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        {idx === 0 && (
                          <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                        )}
                        <span className="text-white font-medium">{row.model}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center text-white">{row.auc.toFixed(3)}</td>
                    <td className="py-3 px-4 text-center text-white">
                      {row.precision.toFixed(3)}
                    </td>
                    <td className="py-3 px-4 text-center text-white">{row.recall.toFixed(3)}</td>
                    <td className="py-3 px-4 text-center text-white">{row.f1.toFixed(3)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-gray-500 text-xs mt-4">
            GraphSAGE demonstrates superior performance across all metrics
          </p>
        </Card>

        <Card title="Training Metrics">
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-400">Training Accuracy</span>
                <span className="text-white font-medium">94.2%</span>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-blue-600 to-cyan-500 h-2 rounded-full"
                  style={{ width: '94.2%' }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-400">Validation Accuracy</span>
                <span className="text-white font-medium">91.8%</span>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-blue-600 to-cyan-500 h-2 rounded-full"
                  style={{ width: '91.8%' }}
                ></div>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-800">
              <h4 className="text-white font-medium mb-3">Key Insights</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li className="flex items-start gap-2">
                  <span className="text-green-400 mt-1">✓</span>
                  <span>Model converged after 47 epochs with minimal overfitting</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-400 mt-1">✓</span>
                  <span>GraphSAGE outperforms baseline methods by 6.8% AUC</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-400 mt-1">✓</span>
                  <span>High precision suitable for production deployment</span>
                </li>
              </ul>
            </div>
          </div>
        </Card>
      </div>

      <Card title="Confusion Matrix">
        <div className="flex items-center justify-center py-8">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-8 text-center">
              <p className="text-sm text-gray-400 mb-2">True Positive</p>
              <p className="text-4xl font-bold text-green-400">782</p>
            </div>
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-8 text-center">
              <p className="text-sm text-gray-400 mb-2">False Positive</p>
              <p className="text-4xl font-bold text-red-400">123</p>
            </div>
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-8 text-center">
              <p className="text-sm text-gray-400 mb-2">False Negative</p>
              <p className="text-4xl font-bold text-red-400">206</p>
            </div>
            <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-8 text-center">
              <p className="text-sm text-gray-400 mb-2">True Negative</p>
              <p className="text-4xl font-bold text-green-400">889</p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
