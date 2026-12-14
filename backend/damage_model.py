"""Uses the CNN from ml/AidFlowCNN.ipynb to label the damage in a photo.

The notebook trains a ResNet-50 on the MEDIC dataset and saves the weights to
resnet50_medic.pth. If that file or PyTorch is missing, predict() returns None
and the app keeps working without photo scores.
"""

import io

import config

# Alphabetical order, the same order the notebook gives the labels.
LABELS = ["little_or_none", "mild", "severe"]

model = None
transform = None


def load_model():
    """Builds the network and loads the weights the first time. Returns True if ready."""
    global model, transform
    if model is not None:
        return True
    if not config.MODEL_PATH.exists():
        return False
    try:
        import torch
        from torch import nn
        from torchvision import models, transforms
    except ImportError:
        return False

    network = models.resnet50(weights=None)
    network.fc = nn.Linear(network.fc.in_features, len(LABELS))
    network.load_state_dict(torch.load(config.MODEL_PATH, map_location="cpu"))
    network.eval()
    # The same resizing and normalizing the notebook used for training.
    transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
    ])
    model = network
    return True


def predict(image_bytes):
    """Returns (label, confidence) for a photo, or None if it can't be scored."""
    if not load_model():
        return None
    import torch
    from PIL import Image

    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    with torch.no_grad():
        scores = model(transform(image).unsqueeze(0))
        chances = torch.softmax(scores, dim=1)[0].tolist()
    best = chances.index(max(chances))
    return LABELS[best], round(chances[best], 2)
