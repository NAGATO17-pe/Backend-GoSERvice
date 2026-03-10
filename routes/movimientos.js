import express from "express";
import { 
  listarMovimientos, 
  movimientosPorProducto, 
  registrarMovimientoManual,
  registrarTransferencia,
  estadisticasMovimientos,
  eliminarMovimiento
} from "../controllers/movimientosController.js";

const router = express.Router();

// GET /api/movimientos/estadisticas - Estadísticas de movimientos (debe ir primero)
router.get("/estadisticas", estadisticasMovimientos);

// GET /api/movimientos/producto/:id - Movimientos de un producto específico
router.get("/producto/:id", movimientosPorProducto);

// GET /api/movimientos - Listar todos los movimientos con filtros
router.get("/", listarMovimientos);

// POST /api/movimientos - Registrar movimiento manual
router.post("/", registrarMovimientoManual);

// POST /api/movimientos/transferencia - Registrar transferencia entre tiendas
router.post("/transferencia", registrarTransferencia);

// DELETE /api/movimientos/:id - Eliminar movimiento manual
router.delete("/:id", eliminarMovimiento);

export default router;
