# AQUALENS Deployment Guide

## Current deployment status

| Item | Verified status |
|---|---|
| Local application | http://localhost:8501 — healthy |
| GitHub repository | https://github.com/Armaan019/aqualens-ai-marine-waste-detector |
| Repository visibility | **PRIVATE**, verified through GitHub API |
| Deployment branch | `main` |
| Cloud entry point | `app.py` |
| Cloud dependency file | root `requirements.txt` with CPU-only PyTorch wheels |
| System packages | `packages.txt`: `libgl1`, `libglib2.0-0` |
| Streamlit secrets | none required |
| Public Streamlit URL | **pending actual Community Cloud deployment and unauthenticated verification** |
| Hugging Face Docker | preserved as fallback; not deployed |

Do not treat the expected subdomain as a public URL until the platform assigns it and an unauthenticated browser successfully loads it.

## Streamlit Community Cloud procedure

1. Open https://share.streamlit.io/ and sign in using the authorised account.
2. Grant Streamlit access to the private GitHub repository when the platform requests it. This is an account-authorisation step; do not paste tokens into chat or source.
3. Choose **Deploy an app** / create a new app from GitHub.
4. Select:
   - **Repository:** `Armaan019/aqualens-ai-marine-waste-detector`
   - **Branch:** `main`
   - **Main file path:** `app.py`
5. If Python selection is offered, choose **3.11**. Current official documentation says Community Cloud defaults to Python 3.12, so do not silently accept a different runtime without checking compatibility.
6. Request `aqualens` as the custom app URL if available; otherwise request `aqualens-marine-ai` or accept another sensible available subdomain.
7. Do not add user authentication or secrets. The model download is public and the app should be usable without signing into the owner's account.
8. Start deployment and inspect actual build logs.

## Expected startup behaviour

- Community Cloud installs root `requirements.txt`, including `torch==2.11.0+cpu` and `torchvision==0.26.0+cpu` from the official CPU index.
- `packages.txt` installs OpenCV's required Linux libraries.
- On the first startup, `ensure_model_checkpoint()` downloads the public FathomNet checkpoint if absent and verifies SHA-256 `deebcced65ec08042d982522dd5326b0137b0b7935bf41ed51a10e714d54226e`.
- The checkpoint is cached; it is not downloaded for every scan.
- Inference remains at 640 px with two CPU threads by default. No NVIDIA GPU is required.

The latest fresh model download took about 18.9 seconds in the isolated local test; hosted network timing may differ. The local CPU-only environment used about 878 MiB RSS after inference, not a guaranteed hosted peak.

## Hosted acceptance tests

After the public URL loads in an unauthenticated browser:

1. Open the home page and **Scan & Analyze**.
2. Upload `samples/marine_trash_beach.jpg` or load its bundled sample.
3. Run inference at 25%; confirm real boxes, counts, confidence values and CPU device display.
4. Open **Analytics** and verify all three charts.
5. Download and validate annotated PNG, CSV, JSON and Markdown outputs.
6. Test the dense, clean-ocean, marine-animal and blurry samples as time permits.
7. Submit an invalid upload and confirm a controlled error.
8. Record hosted timing/results in `CLOUD_TEST_REPORT.md`; do not copy local results into hosted fields.

## Troubleshooting

- **CUDA wheels installed:** verify root `requirements.txt` still contains `+cpu` and the official PyTorch CPU index. Do not use `requirements-local.txt` for the cloud app.
- **OpenCV import/libGL error:** confirm `packages.txt` contains `libgl1` and `libglib2.0-0`, then reboot/redeploy.
- **Model download failure:** inspect Hugging Face/network logs and retry; the app intentionally stops with a visible error rather than fabricating detections.
- **Cold-start timeout:** allow for the initial 136.7 MB checkpoint download and model load; keep the startup spinner and check outbound access.
- **Memory pressure:** retain one cached model, two CPU threads and current upload limits. Do not silently change model or inference size; investigate any alternative only with a documented output comparison.
- **Private repository not listed:** grant Streamlit access to that exact private repository through GitHub's authorised integration flow.

## Local NVIDIA launch

```bat
C:\Users\Armaan\AQUALENS\run.bat
```

The local CUDA profile remains in `requirements-local.txt`; root cloud requirements do not replace it.

## Hugging Face fallback

The existing Docker SDK metadata, `Dockerfile`, port 7860 configuration and CPU dependencies remain available. Docker is not mandatory for Community Cloud. Do not purchase or activate any paid Hugging Face plan without explicit user approval.
