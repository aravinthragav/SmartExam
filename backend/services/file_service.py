"""File upload service — local storage (extendable to S3)."""

import os
import uuid
import aiofiles
from fastapi import UploadFile
from config import get_settings

settings = get_settings()


async def save_upload(file: UploadFile, subfolder: str = "general") -> dict:
    """Save uploaded file to local storage. Returns file metadata."""
    upload_dir = os.path.join(settings.upload_dir, subfolder)
    os.makedirs(upload_dir, exist_ok=True)

    ext = os.path.splitext(file.filename or "file")[1]
    filename = f"{uuid.uuid4()}{ext}"
    filepath = os.path.join(upload_dir, filename)

    content = await file.read()
    file_size = len(content)

    # Check max file size
    max_bytes = settings.max_file_size_mb * 1024 * 1024
    if file_size > max_bytes:
        raise ValueError(f"File exceeds {settings.max_file_size_mb}MB limit")

    async with aiofiles.open(filepath, "wb") as f:
        await f.write(content)

    return {
        "file_url": f"/uploads/{subfolder}/{filename}",
        "file_size_bytes": file_size,
        "original_name": file.filename,
        "content_type": file.content_type,
    }
