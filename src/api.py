import os
import random
import pandas as pd
import io
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, File, UploadFile
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import torch
import torch.nn.functional as F
from torch_geometric.data import Data

# Standard imports for your project structure
from src.datasets import load_dataset
from src.trainer import train_model
from src.model import GraphSAGE, GCN, GAT, DotProductPredictor

# --- CONFIG ---
CHECKPOINT_FILE = "model_checkpoint.pth"

# --- GLOBAL VARIABLES ---
current_dataset_name = None
current_dataset = None
data = None
model = None
predictor = None

# --- HELPERS: PERSISTENCE ---

def save_checkpoint(model, predictor, dataset_name, model_type, hidden_dim):
    """Saves model weights and configuration to disk."""
    checkpoint = {
        "model_state": model.state_dict(),
        "predictor_state": predictor.state_dict(),
        "config": {
            "dataset": dataset_name,
            "model_type": model_type,
            "hidden_dim": hidden_dim
        }
    }
    torch.save(checkpoint, CHECKPOINT_FILE)
    print(f"✅ Model saved to {CHECKPOINT_FILE}")

def load_checkpoint():
    """Loads the saved model from disk into memory on startup."""
    global model, predictor, data, current_dataset_name, current_dataset

    if not os.path.exists(CHECKPOINT_FILE):
        print("ℹ️ No checkpoint found. System starting fresh.")
        return False

    print(f"🔄 Found saved model. Loading...")
    try:
        # Dynamically load to GPU if available
        device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        checkpoint = torch.load(CHECKPOINT_FILE, map_location=device)
        config = checkpoint["config"]

        # 1. Reload the correct Dataset
        dataset = load_dataset(config["dataset"])
        data = dataset[0]
        current_dataset_name = config["dataset"]
        current_dataset = dataset

        # 2. Re-Initialize the specific Architecture
        if config["model_type"] == "GraphSAGE":
            model = GraphSAGE(dataset.num_node_features, config["hidden_dim"])
        elif config["model_type"] == "GCN":
            model = GCN(dataset.num_node_features, config["hidden_dim"])
        elif config["model_type"] == "GAT":
            model = GAT(dataset.num_node_features, config["hidden_dim"])
        
        predictor = DotProductPredictor()

        # 3. Load Trained Weights and move to GPU
        model.load_state_dict(checkpoint["model_state"])
        predictor.load_state_dict(checkpoint["predictor_state"])

        model = model.to(device)
        predictor = predictor.to(device)

        model.eval()
        predictor.eval()
        print(f"✅ System successfully restored from checkpoint to {device}!")
        return True
    except Exception as e:
        print(f"⚠️ Failed to load checkpoint: {e}")
        return False

# --- LIFESPAN: Startup logic ---
@asynccontextmanager
async def lifespan(app: FastAPI):
    load_checkpoint()
    yield

app = FastAPI(lifespan=lifespan)

# --- MIDDLEWARE ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- REQUEST MODELS ---
class TrainRequest(BaseModel):
    dataset: str
    model: str
    hidden_dim: int
    lr: float
    epochs: int

# --- ENDPOINTS ---

@app.post("/train")
def train_endpoint(req: TrainRequest):
    global current_dataset_name, current_dataset, data, model, predictor

    # CHECK: If training on the currently uploaded custom dataset
    if current_dataset_name == req.dataset and data is not None:
        dataset_to_train = [data] # Wrap in list to mimic Dataset object
    else:
        # Otherwise, load academic dataset
        try:
            dataset_to_train = load_dataset(req.dataset)
            data = dataset_to_train[0]
            current_dataset_name = req.dataset
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Dataset error: {str(e)}")

    # 2. Run Training
    results = train_model(
        dataset_name=dataset_to_train, 
        model_type=req.model,
        hidden_dim=req.hidden_dim,
        lr=req.lr,
        epochs=req.epochs
    )

    # 3. Update Global State
    model = results["model"]
    predictor = results["predictor"]
    model.eval()
    predictor.eval()

    # 4. Persistence
    save_checkpoint(model, predictor, req.dataset, req.model, req.hidden_dim)

    return {
        "dataset": req.dataset,
        "model": req.model,
        "test_auc": results.get("test_auc", 0.0),
        "final_loss": results.get("final_loss", 0.0)
    }

@app.get("/graph")
def get_graph():
    global data
    if data is None:
        raise HTTPException(status_code=400, detail="No dataset loaded.")
    
    nodes = [{"id": int(i)} for i in range(data.num_nodes)]
    edges = [{"source": int(data.edge_index[0][i]), "target": int(data.edge_index[1][i])} 
             for i in range(data.edge_index.shape[1])]
    
    return {"nodes": nodes, "links": edges}

@app.get("/predict")
def predict(node1: int, node2: int):
    global model, predictor, data
    if model is None or predictor is None or data is None:
        raise HTTPException(status_code=400, detail="Model/Data not ready.")

    if not (0 <= node1 < data.num_nodes) or not (0 <= node2 < data.num_nodes):
        raise HTTPException(status_code=400, detail="Node ID out of range.")

    try:
        # 1. Detect exactly where the model is currently living (GPU or CPU)
        device = next(model.parameters()).device
        
        with torch.no_grad():
            # 2. Make sure the graph data is on the same device
            x = data.x.to(device)
            edge_idx = data.edge_index.to(device)
            
            z = model(x, edge_idx)
            # Normalize embeddings to prevent explosive 100% probabilities
            z = F.normalize(z, p=2, dim=1)
            
            # 3. CRITICAL FIX: Create the new prediction tensor ON THE SAME DEVICE
            edge_label_index = torch.tensor([[node1], [node2]], dtype=torch.long).to(device)
            
            logits = predictor(z, edge_label_index)
            prob = torch.sigmoid(logits).item()

        return {
            "node1": node1, "node2": node2,
            "link_probability": round(prob, 4),
            "prediction": "Linked" if prob > 0.5 else "Not Linked"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Math Error: {str(e)}")

@app.get("/find_strong_link")
def find_strong_link():
    global data
    if data is None:
        raise HTTPException(status_code=400, detail="No dataset loaded.")
    
    idx = random.randint(0, data.edge_index.shape[1] - 1)
    return {
        "node1": int(data.edge_index[0, idx]), 
        "node2": int(data.edge_index[1, idx])
    }

# --- CUSTOM DATASET UPLOAD ENDPOINT ---

@app.post("/upload_custom")
async def upload_custom_graph(file: UploadFile = File(...)):
    global data, current_dataset_name, model 

    try:
        contents = await file.read()
        df = pd.read_csv(io.BytesIO(contents))
        
        if len(df.columns) < 2:
            return {"status": "error", "message": "CSV must have 2 columns (Source, Target)."}

        col1, col2 = df.columns[0], df.columns[1]

        # 1. Map text nodes to integers
        unique_nodes = pd.concat([df[col1], df[col2]]).unique()
        num_nodes = len(unique_nodes)
        node_mapping = {val: i for i, val in enumerate(unique_nodes)}

        src_nodes = df[col1].map(node_mapping).values
        dst_nodes = df[col2].map(node_mapping).values
        edge_index = torch.tensor([src_nodes, dst_nodes], dtype=torch.long)

        # 2. Match Feature Dimension to current model to prevent crashes
        if model is not None:
            # Try to infer input dim from the first layer
            num_features = list(model.parameters())[0].shape[1]
        elif data is not None:
            num_features = data.x.shape[1]
        else:
            num_features = 16 
            
        # 3. Use Random Noise (randn) instead of ones to break symmetry
        x = torch.randn((num_nodes, num_features), dtype=torch.float)

        # 4. Global Update
        data = Data(x=x, edge_index=edge_index)
        current_dataset_name = file.filename

        return {
            "status": "success",
            "filename": file.filename,
            "nodes": num_nodes,
            "edges": edge_index.shape[1],
            "message": f"Custom graph {file.filename} loaded with {num_features} features."
        }
    except Exception as e:
        return {"status": "error", "message": str(e)}