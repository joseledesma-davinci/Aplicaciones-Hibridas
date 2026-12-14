import Mascota from '../models/Mascota.js';
import Refugio from '../models/Refugio.js';

class MascotaController {
    async getAll(req, res) {
        try {
            const { especie, tamano, estado, refugio } = req.query;
            const filtro = {};

            if (especie) {
                filtro.especie = especie.toLowerCase();
            }
            if (tamano) {
                filtro.tamano = tamano.toLowerCase();
            }
            if (estado) {
                filtro.estado = estado.toLowerCase();
            }
            if (refugio) {
                filtro.refugio = refugio;
            }

            const mascotas = await Mascota.find(filtro).populate('refugio');

            res.json({
                message: 'success',
                data: mascotas
            })

        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Error al obtener las mascotas'
            })
        }
    }
    async getById(req, res) {
        try {
            const id = req.params.id;
            const mascota = await Mascota.findById(id).populate('refugio');

            if (!mascota) {
                return res.status(404).json({
                    message: 'Mascota no encontrada'
                });
            }
            res.json({
                message: 'success',
                data: mascota
            })

        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Error al obtener la mascota'
            })
        }
    }
    async create(req, res) {
        try {
            const { nombre, especie, edad, tamano, sexo, refugio } = req.body;
            if (!nombre || !especie || !edad || !tamano || !sexo || !refugio) {
                return res.status(403).send('Faltan Parametros Obligatorios');
            }

            const refugioExists = await Refugio.findById(refugio);

            if (!refugioExists) {
                return res.status(404).json({
                    message: 'El refugio no existe'
                });
            }

            const mascota = await Mascota.create({ nombre, especie, edad, tamano, sexo, refugio })

            res.json({
                message: 'success',
                data: mascota
            })

        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Error al crear la mascota'
            })
        }
    }
    async update(req, res) {
        try {
            const id = req.params.id;

            const { nombre, especie, raza, edad, tamano, sexo, estado, refugio } = req.body;
            if (!nombre || !especie || !raza || !edad || !tamano || !sexo || !estado || !refugio) {
                return res.status(403).send('Faltan Parametros Obligatorios');
            }

            const mascota = await Mascota.findByIdAndUpdate(
                id,
                { nombre, especie, raza, edad, tamano, sexo, estado, refugio },
                { new: true }
            )

            res.json({
                message: 'success',
                data: mascota
            })

        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Error al actualizar la mascota'
            })
        }
    }
    async delete(req, res) {
        try {
            const id = req.params.id;

            const mascota = await Mascota.findByIdAndDelete(id);

            if (!mascota) {
                return res.status(404).json({
                    message: 'Mascota no encontrada'
                });
            }

            res.json({
                message: 'success'
            })

        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Error al eliminar la mascota'
            })
        }
    }
    // GET /api/mascotas/mis-mascotas
    async getMisMascotas(req, res) {
        try {
            const mascotas = await Mascota.find({ refugio: req.user.refugio })
                .populate('refugio', 'nombre');
            res.json({ success: true, message: 'Mascotas obtenidas', data: mascotas, error: null });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Error', data: null, error: { code: 'INTERNAL_ERROR', details: [] } });
        }
    }

    // POST /api/mascotas/mis-mascotas
    async createPropia(req, res) {
        try {
            // El refugio se asigna automáticamente desde el token
            const mascota = new Mascota({ ...req.body, refugio: req.user.refugio });
            await mascota.save();
            res.status(201).json({ success: true, message: 'Mascota creada', data: mascota, error: null });
        } catch (error) {
            res.status(400).json({ success: false, message: 'Error al crear', data: null, error: { code: 'VALIDATION_ERROR', details: [] } });
        }
    }


    // PUT /api/mascotas/mis-mascotas/:id
    async updatePropia(req, res) {
        try {
            const mascota = await Mascota.findOne({ _id: req.params.id, refugio: req.user.refugio });
            if (!mascota) {
                return res.status(404).json({ success: false, message: 'Mascota no encontrada o no pertenece a tu refugio', data: null, error: { code: 'NOT_FOUND', details: [] } });
            }
            const actualizada = await Mascota.findByIdAndUpdate(
                req.params.id,
                req.body,
                { new: true, runValidators: true }
            );
            res.json({ success: true, message: 'Mascota actualizada', data: actualizada, error: null });
        } catch (error) {
            res.status(400).json({ success: false, message: 'Error al actualizar', data: null, error: { code: 'VALIDATION_ERROR', details: [] } });
        }
    }

    // DELETE /api/mascotas/mis-mascotas/:id
    async deletePropia(req, res) {
        try {
            const mascota = await Mascota.findOne({ _id: req.params.id, refugio: req.user.refugio });
            if (!mascota) {
                return res.status(404).json({ success: false, message: 'Mascota no encontrada o no pertenece a tu refugio', data: null, error: { code: 'NOT_FOUND', details: [] } });
            }
            await Mascota.findByIdAndDelete(req.params.id);
            res.json({ success: true, message: 'Mascota eliminada', data: null, error: null });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Error al eliminar', data: null, error: { code: 'INTERNAL_ERROR', details: [] } });
        }
    }

    async iniciarAdopcion(req, res) {
        try {
            // Solo el rol 'usuario' puede iniciar una adopción
            if (req.user.rol !== 'usuario') {
                return res.status(403).json({ message: 'Solo un usuario común puede iniciar una adopción' });
            }

            const mascota = await Mascota.findById(req.params.id);

            if (!mascota) {
                return res.status(404).json({ message: 'Mascota no encontrada' });
            }

            // La mascota tiene que estar disponible
            if (mascota.estado !== 'disponible') {
                return res.status(409).json({
                    message: `La mascota no está disponible. Estado actual: ${mascota.estado}`
                });
            }

            mascota.estado = 'en proceso';
            await mascota.save();

            res.json({
                message: 'Proceso de adopción iniciado',
                data: mascota
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Error al iniciar la adopción' });
        }
    }

    async concretarAdopcion(req, res) {
        try {
            const mascota = await Mascota.findById(req.params.id);

            if (!mascota) {
                return res.status(404).json({ message: 'Mascota no encontrada' });
            }

            // La mascota tiene que pertenecer a ESTE refugio
            if (mascota.refugio.toString() !== req.user.refugio) {
                return res.status(403).json({ message: 'Esta mascota no pertenece a tu refugio' });
            }

            // Solo se puede concretar si el proceso ya fue iniciado por un usuario
            if (mascota.estado !== 'en proceso') {
                return res.status(409).json({
                    message: `No se puede concretar. Estado actual: ${mascota.estado}`
                });
            }

            mascota.estado = 'adoptado';
            await mascota.save();

            res.json({ message: 'Adopción concretada', data: mascota });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Error al concretar la adopción' });
        }
    }

    async rechazarAdopcion(req, res) {
        try {
            const mascota = await Mascota.findById(req.params.id);

            if (!mascota) {
                return res.status(404).json({ message: 'Mascota no encontrada' });
            }

            if (mascota.refugio.toString() !== req.user.refugio) {
                return res.status(403).json({ message: 'Esta mascota no pertenece a tu refugio' });
            }

            if (mascota.estado !== 'en proceso') {
                return res.status(409).json({
                    message: `Solo se puede rechazar una solicitud en proceso. Estado actual: ${mascota.estado}`
                });
            }

            mascota.estado = 'disponible';
            await mascota.save();

            res.json({ message: 'Solicitud rechazada. La mascota vuelve a estar disponible.', data: mascota });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Error al rechazar la solicitud' });
        }
    }

    async uploadFoto(req, res) {
        try {
            if (!req.file) {
                return res.status(400).json({ message: 'No se envió ningún archivo' });
            }

            const mascota = await Mascota.findById(req.params.id);

            if (!mascota) {
                return res.status(404).json({ message: 'Mascota no encontrada' });
            }

            // El refugio solo puede subir fotos de sus propias mascotas
            if (req.user.rol === 'refugio' && mascota.refugio.toString() !== req.user.refugio) {
                return res.status(403).json({ message: 'Esta mascota no pertenece a tu refugio' });
            }

            mascota.imagenUrl = `/uploads/mascotas/${req.file.filename}`;
            await mascota.save();

            res.json({
                message: 'Foto actualizada',
                data: { imagenUrl: mascota.imagenUrl }
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Error al subir la foto' });
        }
    }
}

export default MascotaController;