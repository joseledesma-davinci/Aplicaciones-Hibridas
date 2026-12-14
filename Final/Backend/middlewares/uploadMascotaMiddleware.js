import multer from 'multer';
import path from 'path';
import fs from 'fs';

const uploadDirectory = 'uploads/mascotas';

if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDirectory);
  },
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname);
    // Usamos el id de la mascota (params) + timestamp para evitar colisiones
    const fileName = `mascota-${req.params.id}-${Date.now()}${extension}`;
    cb(null, fileName);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Formato de archivo no permitido. Usá JPG, PNG o WebP'));
  }
};

const uploadMascota = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 } // 2 MB
});

export default uploadMascota;