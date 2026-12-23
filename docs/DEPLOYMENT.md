# Deployment status

## Local

- Target URL: http://localhost:8501
- Runtime: Windows 11, Python 3.11.18, Streamlit 1.68.0
- Hardware path: NVIDIA GeForce RTX 4050 Laptop GPU with CUDA; explicit CPU execution also tested
- Health endpoint checked during development: `http://127.0.0.1:8501/_stcore/health` returned `ok`
- Browser evidence: `evidence/01_home_dashboard.png` and subsequent screenshots

## Hugging Face Spaces

**Prepared, not publicly deployed/verified in this run.**

The repository includes:

- Docker SDK metadata in `README.md` (`app_port: 7860`)
- CPU-oriented `Dockerfile`
- `requirements-cloud.txt`
- Model download and SHA-256 verification during Docker build
- Streamlit health check and `0.0.0.0:7860` startup command
- `.dockerignore` excluding the local environment, tools and checkpoint

An authentication check was executed with `huggingface_hub.HfApi().whoami()` and returned `LocalTokenNotFoundError`: no Hugging Face token is configured on this machine. Therefore no repository was created or published. A successful local run is not evidence of a public deployment. After authentication, create a Docker Space, push the source, wait for the build, and verify the public URL plus one real scan before changing this status. CPU inference and cold model loading will be slower than local GPU inference.

## Build preparation checks

- `requirements-cloud.txt` was resolved with `uv pip install --dry-run`; resolution succeeded, including `opencv-python-headless==5.1.0.95`.
- Docker is not installed on this Windows host, so a local image build was not available to run. This is a preparation limitation, not a claimed Docker build success.
