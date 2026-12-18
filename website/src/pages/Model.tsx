import { useState } from "react";
import { Play } from "lucide-react";
import Card from "../components/Card";
import Button from "../components/Button";

export default function Model() {
  const [dataset, setDataset] = useState("Cora");
  const [customDatasetName, setCustomDatasetName] = useState("");
  const [modelType, setModelType] = useState("GraphSAGE");
  const [hiddenDim, setHiddenDim] = useState(64);
  const [lr, setLr] = useState(0.01);
  const [epochs, setEpochs] = useState(100);

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const startTraining = async () => {
    setLoading(true);
    setResults(null);
    setError(null);

    // If Custom is selected, use the text input value
    const finalDatasetName = dataset === "Custom" ? customDatasetName : dataset;

    if (dataset === "Custom" && !customDatasetName) {
      setError("Please enter the uploaded filename.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:8000/train", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dataset: finalDatasetName,
          model: modelType,
          hidden_dim: Number(hiddenDim),
          lr: Number(lr),
          epochs: Number(epochs),
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Training failed");
      setResults(data);

    } catch (err: any) {
      setError(err.message || "Check backend connection");
    }
    setLoading(false);
  };

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Model Configuration</h1>
        <p className="text-gray-400">Configure and train your Graph Neural Network</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <h3 className="text-lg font-semibold text-white mb-6">Architecture Settings</h3>
          <div className="space-y-6">
            
            {/* Dataset Dropdown */}
            <div>
              <label className="text-gray-400 text-sm mb-2 block">Dataset</label>
              <select
                value={dataset}
                onChange={(e) => setDataset(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white"
              >
                <option value="Cora">Cora</option>
                <option value="CiteSeer">CiteSeer</option>
                <option value="PubMed">PubMed</option>
                <option value="Custom">Custom (Uploaded File)</option>
              </select>
            </div>

            {/* Custom File Input - Only shows if 'Custom' is selected */}
            {dataset === "Custom" && (
              <div className="pt-2">
                <label className="text-blue-400 text-sm mb-2 block">Uploaded Filename</label>
                <input
                  type="text"
                  placeholder="e.g. social_network.csv"
                  value={customDatasetName}
                  onChange={(e) => setCustomDatasetName(e.target.value)}
                  className="w-full bg-gray-800 border border-blue-500/50 rounded-lg px-4 py-3 text-white"
                />
              </div>
            )}

            {/* Model Type */}
            <div>
              <label className="text-gray-400 text-sm mb-2 block">Model Type</label>
              <select
                value={modelType}
                onChange={(e) => setModelType(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white"
              >
                <option>GraphSAGE</option>
                <option>GCN</option>
                <option>GAT</option>
              </select>
            </div>

            {/* Numeric Inputs */}
            <div>
              <label className="text-gray-400 text-sm mb-2 block">Hidden Dimensions</label>
              <input
                type="number"
                value={hiddenDim}
                onChange={(e) => setHiddenDim(Number(e.target.value))}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white"
              />
            </div>

            <div>
              <label className="text-gray-400 text-sm mb-2 block">Learning Rate</label>
              <input
                type="number"
                step="0.001"
                value={lr}
                onChange={(e) => setLr(Number(e.target.value))}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white"
              />
            </div>

            <div>
              <label className="text-gray-400 text-sm mb-2 block">Epochs</label>
              <input
                type="number"
                value={epochs}
                onChange={(e) => setEpochs(Number(e.target.value))}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white"
              />
            </div>
          </div>
        </Card>

        {/* Quick Actions / Start Training Box */}
        <Card>
          <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
          <Button className="w-full" onClick={startTraining} disabled={loading}>
            <Play className="w-4 h-4 mr-2 inline" />
            {loading ? "Training..." : "Start Training"}
          </Button>
          {error && <p className="text-red-400 mt-4 text-sm">{error}</p>}
        </Card>
      </div>

      {/* Results Card at the Bottom */}
      <Card title="Training Results">
        {results ? (
          <div className="space-y-4 text-white">
            <div>
              <span className="text-gray-400">Final Test AUC:</span>{" "}
              <span className="text-green-400 font-bold">
                {(results.test_auc * 100).toFixed(2)}%
              </span>
            </div>
            <div>
              <span className="text-gray-400">Final Loss:</span>{" "}
              <span className="text-blue-400 font-bold">
                {results.final_loss.toFixed(4)}
              </span>
            </div>
          </div>
        ) : (
          <p className="text-gray-400">No training yet. Click Start Training.</p>
        )}
      </Card>
    </div>
  );
}