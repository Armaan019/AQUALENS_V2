# Model checkpoint

Expected file: `trash_mbari_09072023_640imgsz_50epochs_yolov8.pt`

- Source: https://huggingface.co/FathomNet/trash-detector
- Architecture stated by the model card: Ultralytics YOLOv8x
- Model-card licence: CC BY 4.0
- Verified checkpoint size: 136,708,926 bytes
- Verified SHA-256: `deebcced65ec08042d982522dd5326b0137b0b7935bf41ed51a10e714d54226e`

From the project root, download and verify it with:

```bash
python download_model.py
```

The application never invents detections when this file is missing; it displays an error instead. The installed Ultralytics package declares AGPL-3.0. Review model, dataset, Ultralytics and image licences before redistribution or commercial use.
