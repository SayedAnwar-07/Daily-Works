import { getAuth } from "@clerk/express";
import { fileTypeFromBuffer } from "file-type";

import cloudinary from "../config/cloudinary.js";

const allowedMimeTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export const uploadNoteImageController = async (req, res, next) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image.",
      });
    }

    // Inspect actual file bytes, not only the MIME header.
    const detected = await fileTypeFromBuffer(req.file.buffer);

    if (!detected || !allowedMimeTypes.has(detected.mime)) {
      return res.status(400).json({
        success: false,
        message: "Invalid image format.",
      });
    }

    // Stream the uploaded image to Cloudinary.
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: `daily-life-track/notes/${userId}`,
          resource_type: "image",
          allowed_formats: ["jpg", "jpeg", "png", "webp", "gif"],
          overwrite: false,
        },
        (error, uploaded) => {
          if (error) {
            return reject(error);
          }

          resolve(uploaded);
        },
      );

      stream.end(req.file.buffer);
    });

    return res.status(201).json({
      success: true,
      message: "Image uploaded successfully.",
      data: {
        image: {
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
          format: result.format,
        },
      },
    });
  } catch (error) {
    return next(error);
  }
};
