import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import dotenv from "dotenv";
dotenv.config();

const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } =
  process.env;

cloudinary.config({
  cloud_name: CLOUDINARY_CLOUD_NAME,
  api_key: CLOUDINARY_API_KEY,
  api_secret: CLOUDINARY_API_SECRET,
});

// cloudinary storage
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "uploads", // Specify the folder in Cloudinary where images will be stored
    resource_type: "image", // Specify the resource type as image
    allowed_formats: ["jpg", "jpeg", "png", "gif", "bmp", "webp"], // Specify the allowed image formats
    public_id: (req, file) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      return `product-${uniqueSuffix}`;
    },
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only images files are allowed"), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 1024 * 1024 * 5 }, // 5MB limit for file
});

const uploadSingle = upload.single("image");
const uploadMultiple = upload.fields([
  { name: "images", maxCount: 10 },
  { name: "image", maxCount: 10 },
]);

const getFileURL = (req, file) => {
  // const protocol = req.protocol; // http or https
  // const host = req.get("host"); // localhost:3000 or mydomain.com

  // const url = `${protocol}://${host}/public/uploads/${filename}`;
  // return url;

  if (!file) {
    return null;
  }
  return file.path || file.secure_url || file.url || null;
};

// Get Public ID from URL
const getPublicIDFromURL = (url) => {
  if (!url) return null;
  const parts = url.split("/image/upload/")[1];
  if (!parts) return null;

  // Remove the version segment if present in the URL
  const withoutVersion = parts.replace(/^v\d+\//, "");
  // Remove the file extension
  const publicId = withoutVersion.replace(/\.[^/.]+$/, "");
  return publicId;
};

// Deleting the cloudinary image
const deleteCloudinaryImage = async (url) => {
  const publicId = getPublicIDFromURL(url);
  if (!publicId) {
    return;
  }

  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error("Error deleting image from Cloudinary:", error.message);
  }
};

// Handle Uplaod Errors
const handleUploadError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    switch (error.code) {
      case "LIMIT_FILE_SIZE":
        return res.status(400).json({
          success: false,
          message: req.t("fileSizeLimit5MB"),
        });
      case "LIMIT_FILE_COUNT":
        return res.status(400).json({
          success: false,
          message: req.t("fileCountLimit10Files"),
        });
      case "LIMIT_UNEXPECTED_FILE":
        return res.status(400).json({
          success: false,
          message: req.t("unexpectedFile"),
        });
      default:
        return res.status(400).json({
          success: false,
          message: req.t("uploadError"),
        });
    }
  } else if (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
  next();
};

export {
  cloudinary,
  deleteCloudinaryImage,
  uploadSingle,
  uploadMultiple,
  getFileURL,
  handleUploadError,
};
//
