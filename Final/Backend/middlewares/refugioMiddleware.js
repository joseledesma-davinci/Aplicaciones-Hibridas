const refugioMiddleware = (req, res, next) => {
  if (req.user?.rol !== 'refugio') {
    return res.status(403).json({
      success: false,
      message: 'Acceso denegado. Se requiere rol refugio.',
      data: null,
      error: { code: 'FORBIDDEN', details: [] }
    });
  }

  if (!req.user.refugio) {
    return res.status(403).json({
      success: false,
      message: 'Este usuario no tiene un refugio asignado.',
      data: null,
      error: { code: 'FORBIDDEN', details: [] }
    });
  }

  next();
};

export default refugioMiddleware;