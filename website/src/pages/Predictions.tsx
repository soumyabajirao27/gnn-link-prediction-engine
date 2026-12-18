import { useState, useEffect, useRef } from "react";
import ForceGraph2D, { ForceGraphMethods } from "react-force-graph-2d";
import Card from "../components/Card";
import Button from "../components/Button";

// --- Types ---
interface GraphNode {
  id: string | number;
  x?: number;
  y?: number;
}

interface GraphLink {
  source: string | number | GraphNode;
  target: string | number | GraphNode;
  isPrediction?: boolean; // Custom flag for our dashed line
}

interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}

export default function Predictions() {
  // State
  const [graphData, setGraphData] = useState<GraphData | null>(null);
  const [node1, setNode1] = useState("0");
  const [node2, setNode2] = useState("1");
  const [prediction, setPrediction] = useState<number | null>(null);

  // UI State
  const [loadingGraph, setLoadingGraph] = useState(false);
  const [loadingPred, setLoadingPred] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Ref for Camera Control
  const fgRef = useRef<ForceGraphMethods>();

  // --- Helper: Check if a link matches our selected nodes ---
  const isTargetLink = (link: GraphLink) => {
    const src = typeof link.source === 'object' ? (link.source as any).id : link.source;
    const tgt = typeof link.target === 'object' ? (link.target as any).id : link.target;
    
    // Check bi-directionally
    return (
        (String(src) === String(node1) && String(tgt) === String(node2)) ||
        (String(src) === String(node2) && String(tgt) === String(node1))
    );
  };

  // --- 1. Fetch Graph Data ---
  const fetchGraph = async () => {
    setLoadingGraph(true);
    setError(null);
    try {
      const res = await fetch("http://127.0.0.1:8000/graph");
      
      if (!res.ok) {
        if (res.status === 400) throw new Error("Please train the model first.");
        throw new Error("Failed to load graph.");
      }

      const data = await res.json();
      
      // Handle legacy 'edges' vs new 'links'
      setGraphData({
        nodes: data.nodes,
        links: data.links || data.edges 
      });

      // Auto-zoom to fit whole graph initially
      setTimeout(() => { if (fgRef.current) fgRef.current.zoomToFit(400); }, 500);

    } catch (err: any) {
      setError(err.message);
      setGraphData(null);
    } finally {
      setLoadingGraph(false);
    }
  };

  // Load graph on mount
  useEffect(() => { fetchGraph(); }, []);

  // --- 2. Run Prediction & Update Visualization ---
  const runPrediction = async () => {
    if (!node1 || !node2 || !graphData) return;
    
    setLoadingPred(true);
    setPrediction(null);
    
    try {
      // A. Call Backend
      const response = await fetch(`http://127.0.0.1:8000/predict?node1=${node1}&node2=${node2}`);
      if (!response.ok) throw new Error("Prediction failed");
      
      const data = await response.json();
      setPrediction(data.link_probability);

      // B. Inject "Phantom" Link for Visualization
      // 1. Remove old prediction lines
      const cleanLinks = graphData.links.filter(l => !l.isPrediction);
      
      // 2. Check if connection already exists
      const exists = cleanLinks.some(l => isTargetLink(l));
      
      // 3. If not, add temporary dashed line
      let newLinks = cleanLinks;
      if (!exists) {
          const phantomLink = {
              source: parseInt(node1),
              target: parseInt(node2),
              isPrediction: true 
          };
          newLinks = [...cleanLinks, phantomLink];
      }

      // 4. Update Graph Data
      setGraphData({
          nodes: graphData.nodes,
          links: newLinks
      });

      // C. Zoom Camera to the Connection
      setTimeout(() => {
        const n1 = graphData.nodes.find(n => String(n.id) === String(node1));
        const n2 = graphData.nodes.find(n => String(n.id) === String(node2));

        if (n1 && n2 && fgRef.current) {
            // Calculate center point
            const x = ((n1.x || 0) + (n2.x || 0)) / 2;
            const y = ((n1.y || 0) + (n2.y || 0)) / 2;
            
            // Fly to point (x, y, zoomLevel, duration_ms)
            fgRef.current.centerAt(x, y, 1000);
            fgRef.current.zoom(4, 1000); // Zoom level 4 (Close up)
        }
      }, 100);

    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setLoadingPred(false);
    }
  };

  return (
    <div className="p-8 space-y-8 min-h-screen bg-gray-900 text-white">

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
            <h1 className="text-3xl font-bold text-white">Dynamic Graph Visualization</h1>
            <p className="text-gray-400 text-sm">Interactive Link Prediction Explorer</p>
        </div>
        <button 
            onClick={fetchGraph} 
            className="bg-gray-800 hover:bg-gray-700 border border-gray-600 px-4 py-2 rounded text-sm transition"
        >
            Reload Graph
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* --- LEFT: GRAPH VISUALIZATION --- */}
        <Card className="lg:col-span-2 border border-gray-700 bg-gray-800 overflow-hidden relative shadow-xl">
          <div className="h-[650px] w-full bg-black relative flex items-center justify-center">
            
            {loadingGraph && (
                <div className="absolute z-10 text-blue-400 animate-pulse font-bold tracking-wider">
                    LOADING TOPOLOGY...
                </div>
            )}
            
            {error && (
                <div className="absolute z-10 text-center p-8 bg-gray-900/90 rounded-lg border border-red-500/50">
                    <p className="text-red-400 font-bold text-2xl mb-2">⚠️ {error}</p>
                    <p className="text-gray-300">
                        Please go to the <strong>Model</strong> page and train the system first.
                    </p>
                </div>
            )}

            {!error && graphData && (
              <ForceGraph2D
                ref={fgRef}
                graphData={graphData}
                
                // Nodes
                nodeCanvasObject={(node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
                  // 1. Draw the blue circle
                  ctx.beginPath();
                  ctx.arc(node.x, node.y, 6, 0, 2 * Math.PI, false);
                  ctx.fillStyle = "#3b82f6"; 
                  ctx.fill();

                  // 2. Draw the white text inside it
                  const label = String(node.id);
                  const fontSize = 14 / globalScale; // Scales text so it stays readable when zooming
                  ctx.font = `${fontSize}px Sans-Serif`;
                  ctx.textAlign = 'center';
                  ctx.textBaseline = 'middle';
                  ctx.fillStyle = '#ffffff'; // White text
                  
                  // Only draw text if we zoom in a bit (prevents massive clutter on 20k node datasets!)
                  if (globalScale > 0.8) {
                      ctx.fillText(label, node.x, node.y);
                  }
                }}

                // --- Links Styling ---
                
                // 1. Dashed Lines (for predicted/phantom links)
                linkLineDash={link => {
                    if (link.isPrediction || isTargetLink(link)) return [4, 3]; 
                    return null; // Solid for others
                }}

                // 2. Color (Cyan for prediction, Light Grey for others)
                linkColor={link => {
                    if (link.isPrediction || isTargetLink(link)) return "#22d3ee"; // Cyan-400
                    return "#cbd5e1"; // Slate-300 (Visible Grey)
                }}

                // 3. Width (Thicker for prediction)
                linkWidth={link => {
                    if (link.isPrediction || isTargetLink(link)) return 3;
                    return 1.5;
                }}

                // 4. Particles (Flowing dots on predicted link)
                linkDirectionalParticles={link => (link.isPrediction || isTargetLink(link)) ? 4 : 0}
                linkDirectionalParticleWidth={4}
                linkDirectionalParticleColor={() => "#22d3ee"}

                backgroundColor="#000000"
              />
            )}
          </div>
        </Card>

        {/* --- RIGHT: CONTROLS --- */}
        <Card className="border border-gray-700 bg-gray-800 p-6 h-fit sticky top-6">
          <h3 className="text-xl font-semibold mb-6 border-b border-gray-700 pb-2 text-blue-400">
            Link Prediction
          </h3>
          
          <div className="space-y-6">
            
            {/* Input Fields */}
            <div>
                <label className="block text-xs font-uppercase text-gray-500 mb-1 tracking-wider">SOURCE NODE</label>
                <input 
                    type="number" 
                    value={node1} 
                    onChange={(e) => setNode1(e.target.value)} 
                    className="w-full bg-gray-900 border border-gray-600 rounded px-4 py-3 text-white focus:border-blue-500 focus:outline-none transition" 
                    placeholder="e.g. 0"
                />
            </div>
            
            <div>
                <label className="block text-xs font-uppercase text-gray-500 mb-1 tracking-wider">TARGET NODE</label>
                <input 
                    type="number" 
                    value={node2} 
                    onChange={(e) => setNode2(e.target.value)} 
                    className="w-full bg-gray-900 border border-gray-600 rounded px-4 py-3 text-white focus:border-blue-500 focus:outline-none transition" 
                    placeholder="e.g. 100"
                />
            </div>

            {/* Action Button */}
            <Button 
                onClick={runPrediction} 
                disabled={loadingPred || !graphData}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-bold py-3 rounded shadow-lg transform active:scale-95 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loadingPred ? "Calculating Probability..." : "Predict Link"}
            </Button>

            {/* Result Display */}
            {prediction !== null && (
              <div className={`mt-6 p-5 rounded-lg border-l-4 ${prediction > 0.5 ? 'bg-green-900/20 border-green-500' : 'bg-red-900/20 border-red-500'}`}>
                <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-400 text-sm">Probability</span>
                    <span className={`text-xs font-bold px-2 py-1 rounded ${prediction > 0.5 ? 'bg-green-500 text-black' : 'bg-red-500 text-white'}`}>
                        {prediction > 0.5 ? "CONNECTED" : "NO LINK"}
                    </span>
                </div>
                <div className="text-4xl font-mono font-bold text-white tracking-tight">
                    {(prediction * 100).toFixed(2)}%
                </div>
                <p className="text-xs text-gray-500 mt-2">
                    GNN confidence score based on citation patterns.
                </p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}