
import type { RequestHandler } from "express";

const notFoundHandler: RequestHandler = (req, res) => {
  return res.status(404).json({
    status: "error",
    message: "La ruta solicitada no existe.",
    path: req.originalUrl
  });
};

export default notFoundHandler;
