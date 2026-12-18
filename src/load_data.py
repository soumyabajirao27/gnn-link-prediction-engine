from torch_geometric.datasets import Planetoid
from torch_geometric.transforms import RandomLinkSplit


dataset = Planetoid(root='data/Cora', name='Cora')
data = dataset[0]

# Split edges for link prediction
transform = RandomLinkSplit(
    num_val=0.1,
    num_test=0.1,
    is_undirected=True,
    add_negative_train_samples=True
)

train_data, val_data, test_data = transform(data)


print("\nTrain Data:")
print(train_data)

print("\nValidation Data:")
print(val_data)

print("\nTest Data:")
print(test_data)

print("\nTrain positive edges:", train_data.edge_label.sum().item())
print("Train total edges:", train_data.edge_label.size(0))
