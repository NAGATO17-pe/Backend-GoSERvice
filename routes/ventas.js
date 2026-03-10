import express from "express";
import { 
  registrarVenta, 
  listarVentas, 
  obtenerVenta, 
  procesarDevolucion,
  listarDevoluciones,
  obtenerEstadisticasDevoluciones
} from "../controllers/ventasController.js";
const router = express.Router();

router.post("/", registrarVenta);
router.get("/", listarVentas);
router.get("/:id", obtenerVenta);
router.post("/:id/devolucion", procesarDevolucion);

// Rutas de devoluciones
router.get("/devoluciones/listar", listarDevoluciones);
router.get("/devoluciones/estadisticas", obtenerEstadisticasDevoluciones);

export default router;
