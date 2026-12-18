# GNN Link Prediction

A full-stack Graph Neural Network (GNN) link prediction application with a **FastAPI** + **PyTorch Geometric** backend and a **React + TypeScript + Vite** frontend.

## Features

- **GNN Architectures**: Supports **GCN**, **GraphSAGE**, and **GAT** (Graph Attention Network) with a `DotProductPredictor` for link prediction.
- **Datasets**: Supports Planetoid citation datasets (`Cora`, `CiteSeer`, `PubMed`) as well as custom graph uploads.
- **Interactive Frontend**: Built with React, TypeScript, Tailwind CSS, and `react-force-graph-2d` for visualizing graphs and predicted links.
- **Model Persistence**: Saves and reloads trained model checkpoints (`model_checkpoint.pth`).

## Project Structure

```text
gnn-link-prediction/
├── src/                    # FastAPI backend & PyTorch Geometric models
│   ├── api.py              # FastAPI application & endpoints
│   ├── model.py            # GCN, GraphSAGE, GAT, and DotProductPredictor
│   ├── datasets.py         # Dataset loading utilities
│   ├── trainer.py          # Training loop & evaluation
│   ├── train.py            # Standalone training script
│   └── load_data.py        # Data loading helpers
├── website/                # React + Vite + TypeScript frontend
│   ├── src/
│   ├── package.json
│   └── vite.config.ts
├── requirements.txt        # Python dependencies
└── .gitignore
```

## Getting Started

### 1. Backend Setup

```bash
# Create and activate a virtual environment
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run the FastAPI server
uvicorn src.api:app --reload
```

### 2. Frontend Setup

```bash
cd website
npm install
npm run dev
```

## License

MIT
