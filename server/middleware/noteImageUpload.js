import multer from "multer";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const storage = multer.memoryStorage();

export const uploadNoteImage = multer({
  storage,

  limits: {
    fileSize: MAX_IMAGE_SIZE,
    files: 1,
  },

  fileFilter: (req, file, callback) => {
    const allowedMimeTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ];

    if (!allowedMimeTypes.includes(file.mimetype)) {
      const error = new Error(
        "Only JPEG, PNG, WebP and GIF images are allowed.",
      );

      error.statusCode = 400;

      return callback(error);
    }

    callback(null, true);
  },
});
