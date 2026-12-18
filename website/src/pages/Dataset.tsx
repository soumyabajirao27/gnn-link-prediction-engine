import React, { useRef, useState } from 'react';
import { Upload, FileText, Database } from 'lucide-react';
import Card from '../components/Card';
import Button from '../components/Button';

export default function Dataset() {
  // 1. Reference for our hidden file input
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 2. State to dynamically update the UI when a file is uploaded
  const [datasetInfo, setDatasetInfo] = useState({
    name: 'social_network.csv',
    size: '2.4 MB',
    uploaded: '2 hours ago',
    format: 'Edge List'
  });

  // 3. The Upload Engine
  const handleFileChange = async (event: any) => {
    console.log("🔴 1. The input detected a click!"); 

    const file = event.target.files?.[0];
    if (!file) {
        console.log("⚠️ 2. No file was selected.");
        return;
    }
    
    console.log("🟢 3. File successfully grabbed:", file.name);

    const formData = new FormData();
    formData.append("file", file);

    try {
      console.log("🚀 4. Firing request to FastAPI at localhost:8000...");
      const response = await fetch("http://localhost:8000/upload_custom", {
        method: "POST",
        body: formData,
      });
      
      const result = await response.json();
      console.log("📩 5. Backend replied:", result);

      if (response.ok) {
          // Calculate file size in MB
          const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);
          
          // Dynamically update the UI panel on the right!
          setDatasetInfo({
            name: result.filename,
            size: `${fileSizeMB} MB`,
            uploaded: 'Just now',
            format: 'Custom CSV'
          });

          alert(`Success! Uploaded ${result.filename} with ${result.rows} rows.`);
      } else {
          alert("Upload failed. Check console.");
      }
      
      // Reset the input so you can upload the same file again later
      event.target.value = ''; 

    } catch (error) {
      console.error("❌ 6. Network Error:", error);
      alert("Network Error: Make sure your Python server is running!");
    }
  };

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Dataset Management</h1>
        <p className="text-gray-400">Upload and manage your graph datasets</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          {/* UPDATED: Added onClick to the container box */}
          <div 
            className="border-2 border-dashed border-gray-700 rounded-lg p-12 text-center hover:border-blue-500/50 transition-colors cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Upload className="w-8 h-8 text-blue-400" />
            </div>
            <h3 className="text-white font-semibold text-lg mb-2">Upload Graph Data</h3>
            <p className="text-gray-400 text-sm mb-4">
              Drag and drop your graph file here, or click to browse
            </p>
            <p className="text-gray-500 text-xs">Supported formats: CSV, JSON, EdgeList</p>
            
            {/* NEW: The hidden file input */}
            <input 
              type="file" 
              ref={fileInputRef}
              className="hidden" 
              accept=".csv, .json"
              onChange={handleFileChange}
            />

            {/* UPDATED: Button triggers the hidden input */}
            <Button 
              className="mt-6"
              onClick={(e: any) => {
                e.stopPropagation(); // Prevents double-clicking the parent div
                fileInputRef.current?.click();
              }}
            >
              Choose File
            </Button>
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-semibold text-white mb-4">Dataset Info</h3>
          <div className="space-y-4">
            {/* UPDATED: These now use the dynamic state! */}
            <div>
              <p className="text-gray-400 text-sm mb-1">Current Dataset</p>
              <p className="text-white font-medium break-all">{datasetInfo.name}</p>
            </div>
            <div>
              <p className="text-gray-400 text-sm mb-1">Size</p>
              <p className="text-white font-medium">{datasetInfo.size}</p>
            </div>
            <div>
              <p className="text-gray-400 text-sm mb-1">Uploaded</p>
              <p className="text-white font-medium">{datasetInfo.uploaded}</p>
            </div>
            <div>
              <p className="text-gray-400 text-sm mb-1">Format</p>
              <p className="text-white font-medium">{datasetInfo.format}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* The rest of your UI remains completely unchanged */}
      <Card title="Available Datasets">
        <div className="space-y-3">
          {['social_network.csv', 'citation_network.json', 'collaboration_graph.csv'].map(
            (dataset, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-4 bg-gray-800/30 rounded-lg hover:bg-gray-800/50 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-white font-medium">{dataset}</p>
                    <p className="text-gray-400 text-sm">
                      {idx === 0 ? '2,458 nodes • 8,742 edges' : idx === 1 ? '5,123 nodes • 12,456 edges' : '1,892 nodes • 6,234 edges'}
                    </p>
                  </div>
                </div>
                <Button variant="secondary">Load</Button>
              </div>
            )
          )}
        </div>
      </Card>

      <Card title="Dataset Statistics">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center mx-auto mb-3">
              <Database className="w-6 h-6 text-blue-400" />
            </div>
            <p className="text-2xl font-bold text-white mb-1">2,458</p>
            <p className="text-gray-400 text-sm">Total Nodes</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-cyan-500/10 rounded-lg flex items-center justify-center mx-auto mb-3">
              <Database className="w-6 h-6 text-cyan-400" />
            </div>
            <p className="text-2xl font-bold text-white mb-1">8,742</p>
            <p className="text-gray-400 text-sm">Total Edges</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center mx-auto mb-3">
              <Database className="w-6 h-6 text-blue-400" />
            </div>
            <p className="text-2xl font-bold text-white mb-1">0.145</p>
            <p className="text-gray-400 text-sm">Density</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-cyan-500/10 rounded-lg flex items-center justify-center mx-auto mb-3">
              <Database className="w-6 h-6 text-cyan-400" />
            </div>
            <p className="text-2xl font-bold text-white mb-1">7.12</p>
            <p className="text-gray-400 text-sm">Avg Degree</p>
          </div>
        </div>
      </Card>
    </div>
  );
}