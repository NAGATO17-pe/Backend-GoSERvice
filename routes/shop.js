import express from "express";
import {
  getProductos,
  getProductoById,
  getCategorias,
  crearPedido,
  getPedidos,
  actualizarEstadoPedido,
} from "../controllers/shopController.js";

const router = express.Router();

// ── Rutas PÚBLICAS (sin autenticación) ─────────────────────────────────────
router.get("/productos", getProductos);
router.get("/productos/:id", getProductoById);
router.get("/categorias", getCategorias);
router.post("/pedidos", crearPedido);

// ── Rutas ADMIN (requieren auth en producción) ─────────────────────────────
router.get("/pedidos", getPedidos);
router.put("/pedidos/:id", actualizarEstadoPedido);

export default router;
