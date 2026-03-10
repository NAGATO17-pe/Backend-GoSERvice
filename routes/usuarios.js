import express from "express";
import { registrarUsuario, login, listarUsuarios, actualizarUsuario, eliminarUsuario } from "../controllers/usuariosController.js";
const router = express.Router();

router.post("/register", registrarUsuario);
router.post("/login", login);

// Rutas protegidas (o abiertas, según el caso) 
// Temporalmente dejaremos sin authMiddleware para pruebas rápidas si no está exigido, pero es ideal.
router.get("/", listarUsuarios);
router.put("/:id", actualizarUsuario);
router.delete("/:id", eliminarUsuario);

export default router;
