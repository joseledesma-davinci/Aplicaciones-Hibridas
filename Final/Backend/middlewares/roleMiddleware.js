// roleMiddleware.js
function roleMiddleware(roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.rol)) {
      return res.status(403).json({ message: 'No tenés permisos para realizar esta acción.' })
    }
    next()
  }
}
export default roleMiddleware