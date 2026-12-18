import torch
import torch.nn.functional as F
from torch_geometric.utils import negative_sampling
from sklearn.metrics import roc_auc_score
# Added GAT to the imports
from .model import GraphSAGE, GCN, GAT, DotProductPredictor

def train_model(dataset_name, model_type, hidden_dim, lr, epochs):
    # 1. Setup Data
    data = dataset_name[0]
    device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
    data = data.to(device)

    # 2. Initialize Model (Updated to include GAT)
    if model_type == "GraphSAGE":
        model = GraphSAGE(data.num_node_features, hidden_dim).to(device)
    elif model_type == "GCN":
        model = GCN(data.num_node_features, hidden_dim).to(device)
    elif model_type == "GAT":
        model = GAT(data.num_node_features, hidden_dim).to(device)
    else:
        raise ValueError(f"Unsupported model type: {model_type}")

    predictor = DotProductPredictor().to(device)
    optimizer = torch.optim.Adam(
        list(model.parameters()) + list(predictor.parameters()), 
        lr=lr
    )
    
    # 3. Training Loop
    final_loss = 0
    
    model.train()
    predictor.train()

    for epoch in range(epochs):
        optimizer.zero_grad()
        
        # Forward Pass
        z = model(data.x, data.edge_index)
        
        # Positive Edges (Real links)
        pos_edge_index = data.edge_index
        
        # Negative Edges (Fake links for training)
        neg_edge_index = negative_sampling(
            edge_index=data.edge_index, 
            num_nodes=data.num_nodes,
            num_neg_samples=pos_edge_index.size(1)
        )

        # Calculate Loss
        pos_out = predictor(z, pos_edge_index)
        neg_out = predictor(z, neg_edge_index)
        
        # Binary Cross Entropy with Logits
        loss = -torch.log(torch.sigmoid(pos_out) + 1e-15).mean() - \
               torch.log(1 - torch.sigmoid(neg_out) + 1e-15).mean()

        loss.backward()
        optimizer.step()
        
        final_loss = loss.item()

    # 4. Evaluation (Real AUC Calculation)
    model.eval()
    predictor.eval()
    
    with torch.no_grad():
        z = model(data.x, data.edge_index)
        
        # Create a test set for AUC (Positive + Negative samples)
        pos_edge_index = data.edge_index
        neg_edge_index = negative_sampling(
            edge_index=data.edge_index, 
            num_nodes=data.num_nodes,
            num_neg_samples=pos_edge_index.size(1)
        )
        
        # Get scores
        pos_out = predictor(z, pos_edge_index)
        neg_out = predictor(z, neg_edge_index)
        
        # Combine predictions and create true labels (1 for real, 0 for fake)
        preds = torch.cat([pos_out, neg_out], dim=0).sigmoid().cpu().numpy()
        labels = torch.cat([torch.ones(pos_out.size(0)), torch.zeros(neg_out.size(0))], dim=0).cpu().numpy()
        
        # Calculate the actual ROC-AUC score
        final_test_auc = roc_auc_score(labels, preds)

    # Return the trained objects and metrics
    return {
        "model": model,           
        "predictor": predictor,   
        "test_auc": float(final_test_auc), # Now a real calculated value!
        "final_loss": float(final_loss)
    }