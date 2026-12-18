
import os
import uuid
import posixpath
from io import BytesIO

import requests
import cloudinary
import cloudinary.uploader
import cloudinary.utils

from django.core.files import File
from django.core.files.storage import Storage
from django.utils.deconstruct import deconstructible


cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
    secure=True,
)


@deconstructible
class CloudinaryMediaStorage(Storage):

    def _save(self, name, content):
        directory = posixpath.dirname(name)
        public_id = (
            f"{directory}/{uuid.uuid4().hex}"
            if directory else uuid.uuid4().hex
        )

        if hasattr(content, "seek"):
            content.seek(0)

        result = cloudinary.uploader.upload(
            content,
            public_id=public_id,
            resource_type="image",
            overwrite=True,
        )

        return result["public_id"]

    def _open(self, name, mode="rb"):
        if mode not in ("rb", "r"):
            raise ValueError("Cloudinary storage supports read-only access.")

        response = requests.get(self.url(name), timeout=30)
        response.raise_for_status()

        return File(BytesIO(response.content), name=name)

    def url(self, name):
        if name.startswith(("http://", "https://")):
            return name

        url, options = cloudinary.utils.cloudinary_url(
            name,
            secure=True,
            resource_type="image",
        )

        return url

    def exists(self, name):
        # New uploads receive unique UUID-based names.
        return False

    def get_available_name(self, name, max_length=None):
        directory = posixpath.dirname(name)
        extension = posixpath.splitext(name)[1]

        filename = f"{uuid.uuid4().hex}{extension}"

        return (
            posixpath.join(directory, filename)
            if directory else filename
        )

    def delete(self, name):
        if name:
            cloudinary.uploader.destroy(
                name,
                resource_type="image",
            )
