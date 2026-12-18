import torch
import torch.nn.functional as F
from torch_geometric.datasets import Planetoid
from torch_geometric.transforms import RandomLinkSplit
import random
import numpy as np
from sklearn.metrics import roc_auc_score


torch.manual_seed(42)
random.seed(42)
np.random.seed(42)


from model import GraphSAGE, LinkPredictor

# Load dataset
dataset = Planetoid(root='data/Cora', name='Cora')
data = dataset[0]

transform = RandomLinkSplit(
    num_val=0.1,
    num_test=0.1,
    is_undirected=True,
    add_negative_train_samples=True
)



train_data, val_data, test_data = transform(data)
torch.manual_seed(42)


device = torch.device('cpu')

# Model setup
in_channels = dataset.num_node_features
hidden_channels = 128

model = GraphSAGE(in_channels, hidden_channels).to(device)
predictor = LinkPredictor().to(device)


optimizer = torch.optim.Adam(
    list(model.parameters()) + list(predictor.parameters()),
    lr=0.005
)



# Training function
def train():
    model.train()
    predictor.train()
    optimizer.zero_grad()

    # Get node embeddings
    z = model(train_data.x, train_data.edge_index)

    # Predict edges
    pred = predictor(z, train_data.edge_label_index).view(-1)

    # Compute loss
    loss = F.binary_cross_entropy_with_logits(
    pred,
    train_data.edge_label.float()
)



    loss.backward()
    optimizer.step()

    return loss.item()

def evaluate(data):
    model.eval()
    predictor.eval()

    with torch.no_grad():
        z = model(data.x, data.edge_index)
        logits = predictor(z, data.edge_label_index)
        pred = torch.sigmoid(logits)


        pred = pred.cpu().numpy()
        true = data.edge_label.cpu().numpy()

        auc = roc_auc_score(true, pred)

        pred_labels = (pred > 0.5).astype(float)
        accuracy = (pred_labels == true).mean()

    return accuracy, auc



# Training loop
for epoch in range(1, 101):
    loss = train()

val_acc, val_auc = evaluate(val_data)
test_acc, test_auc = evaluate(test_data)

print(f"\nValidation Accuracy: {val_acc:.4f}")
print(f"Validation AUC: {val_auc:.4f}")

print(f"\nTest Accuracy: {test_acc:.4f}")
print(f"Test AUC: {test_auc:.4f}")

# Save model
torch.save({
    'model_state_dict': model.state_dict(),
    'predictor_state_dict': predictor.state_dict()
}, 'gnn_link_model.pth')

print("\nModel saved successfully!")


