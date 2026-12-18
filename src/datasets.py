from torch_geometric.datasets import Planetoid
import torch_geometric.transforms as T


def load_dataset(name: str):
    """
    Load dataset dynamically.
    Supported: Cora, CiteSeer, PubMed
    """
    name = name.strip()

    if name not in ["Cora", "CiteSeer", "PubMed"]:
        raise ValueError("Unsupported dataset")

    dataset = Planetoid(
        root="data",
        name=name,
        transform=T.NormalizeFeatures()
    )

    return dataset
