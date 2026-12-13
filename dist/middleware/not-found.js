"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const notFoundHandler = (req, res) => {
    return res.status(404).json({
        status: "error",
        message: "La ruta solicitada no existe.",
        path: req.originalUrl
    });
};
exports.default = notFoundHandler;
//# sourceMappingURL=not-found.js.map