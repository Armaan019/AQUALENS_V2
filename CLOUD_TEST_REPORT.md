# AQUALENS Cloud Test Report

## Isolated CPU-only verification

Executed with `.venv-cloud`, which is separate from the NVIDIA development environment.

| Check | Actual result |
|---|---|
| PyTorch wheel | `2.11.0+cpu` |
| CUDA available / required | `False` / no |
| NVIDIA-related packages | `nvidia-ml-py` only (Ultralytics dependency); no CUDA runtime packages |
| Fresh model download to empty temporary directory | passed |
| Checkpoint SHA-256 | `deebcced65ec08042d982522dd5326b0137b0b7935bf41ed51a10e714d54226e` |
| Download+verification time in this run | 18861.84 ms |
| Inference size / confidence / NMS IoU | 640 px / 25% / 0.70 |
| CPU thread limit | 2 |
| Warm-up inference | 3146.31 ms |
| Three measured runs | 6994.68, 7063.97, 7188.64 ms |
| Mean / min / max | 7082.43 / 6994.68 / 7188.64 ms |
| Waste / non-waste detections | 11 / 0 |
| Repeated-result consistency | True |
| Maximum pairwise same-class IoU after NMS | 0.01476 |
| Process RSS after inference | 878.12 MiB |

The checkpoint is retained at 640 px; detection quality was not silently reduced by changing model or input size. CPU thread count is limited to reduce contention on shared hosts. Model loading is cached. The fresh-download check used the same checksum-verifying function called by application startup.

These are isolated local CPU results, not public-host results. Timing and detection counts are not accuracy measurements. See `docs/LABELLED_EVALUATION.md` for the small labelled evaluation.

## Streamlit Community Cloud

**Deployment and hosted verification are pending.** This section must be updated only after a public URL and real hosted inference are verified.
