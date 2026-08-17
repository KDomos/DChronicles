"""Object storage helpers.

Uses Emergent's cloud storage if EMERGENT_LLM_KEY is set (for parity with the
original hosted app). Otherwise falls back to saving files on local disk,
so the app runs fully standalone on your own machine.
"""
import os
import logging
import requests
from pathlib import Path

logger = logging.getLogger(__name__)

STORAGE_URL = "https://integrations.emergentagent.com/objstore/api/v1/storage"
_storage_key = None

LOCAL_STORAGE_DIR = Path(__file__).parent / "local_uploads"


def _use_local_storage() -> bool:
    return not os.environ.get("EMERGENT_LLM_KEY")


def init_storage():
    """Initialize once at startup, returns storage key (cloud mode only)."""
    global _storage_key
    if _use_local_storage():
        LOCAL_STORAGE_DIR.mkdir(parents=True, exist_ok=True)
        return "local"
    if _storage_key:
        return _storage_key
    emergent_key = os.environ.get("EMERGENT_LLM_KEY")
    resp = requests.post(
        f"{STORAGE_URL}/init",
        json={"emergent_key": emergent_key},
        timeout=30,
    )
    resp.raise_for_status()
    _storage_key = resp.json()["storage_key"]
    logger.info("Object storage initialized")
    return _storage_key


def put_object(path: str, data: bytes, content_type: str) -> dict:
    if _use_local_storage():
        init_storage()
        dest = LOCAL_STORAGE_DIR / path
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(data)
        return {"path": path, "size": len(data)}
    key = init_storage()
    resp = requests.put(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key, "Content-Type": content_type},
        data=data,
        timeout=120,
    )
    resp.raise_for_status()
    return resp.json()


def get_object(path: str):
    if _use_local_storage():
        src = LOCAL_STORAGE_DIR / path
        if not src.exists():
            raise FileNotFoundError(path)
        return src.read_bytes(), "application/octet-stream"
    key = init_storage()
    resp = requests.get(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key},
        timeout=60,
    )
    resp.raise_for_status()
    return resp.content, resp.headers.get("Content-Type", "application/octet-stream")
