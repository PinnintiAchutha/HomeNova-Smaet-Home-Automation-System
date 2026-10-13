"""
HomeNova - Smart Home Automation System Root Entry Point
"""
import os
import sys

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.join(CURRENT_DIR, "backend")

# Ensure virtualenv site-packages are included if present
for venv_dir in [os.path.join(BACKEND_DIR, "venv"), os.path.join(CURRENT_DIR, "venv")]:
    win_site_packages = os.path.join(venv_dir, "Lib", "site-packages")
    if os.path.isdir(win_site_packages) and win_site_packages not in sys.path:
        sys.path.insert(0, win_site_packages)
    for py_ver in ["python3.12", "python3.11", "python3.10", "python3.9"]:
        nix_site = os.path.join(venv_dir, "lib", py_ver, "site-packages")
        if os.path.isdir(nix_site) and nix_site not in sys.path:
            sys.path.insert(0, nix_site)

if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from app.main import app

if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    host = os.environ.get("HOST", "0.0.0.0")
    print(f"Starting HomeNova Smart Home Server on http://{host}:{port}")
    uvicorn.run("app.main:app", host=host, port=port, reload=False)
