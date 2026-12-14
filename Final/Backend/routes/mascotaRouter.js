import express from 'express';
import MascotaController from '../controllers/mascotaController.js';
import authMiddleware from '../middlewares/authMiddleware.js';
import roleMiddleware from '../middlewares/roleMiddleware.js';
import refugioMiddleware from '../middlewares/refugioMiddleware.js';
import uploadMascota from '../middlewares/uploadMascotaMiddleware.js';

const router = express.Router();
const controller = new MascotaController();

// ─── Públicas ────────────────────────────────────────────
router.get('/', controller.getAll);
router.get('/mis-mascotas', authMiddleware, roleMiddleware(['usuario', 'refugio']), refugioMiddleware, controller.getMisMascotas);
router.get('/:id', controller.getById);

// ─── Usuario común ───────────────────────────────────────
router.patch('/:id/adoptar', authMiddleware, controller.iniciarAdopcion);

// ─── Solo refugio ────────────────────────────────────────
router.patch('/:id/concretar', authMiddleware, refugioMiddleware, controller.concretarAdopcion);
router.patch('/:id/rechazar',  authMiddleware, refugioMiddleware, controller.rechazarAdopcion);

// ─── Admin o refugio ────────
router.post('/:id/foto', authMiddleware, roleMiddleware(['admin', 'refugio']),uploadMascota.single('imagenMascota'), controller.uploadFoto);
// router.post('/',   authMiddleware, roleMiddleware(['admin', 'refugio']), controller.create);
router.post('/', authMiddleware, roleMiddleware(['admin','refugio']), (req, res, next) => {
  if (req.user.rol === 'refugio') req.body.refugio = req.user.refugio
  next()
}, controller.create)
router.put('/:id', authMiddleware, roleMiddleware(['admin', 'refugio']), controller.update);
router.delete('/:id', authMiddleware, roleMiddleware(['admin', 'refugio']), controller.delete);

export default router;