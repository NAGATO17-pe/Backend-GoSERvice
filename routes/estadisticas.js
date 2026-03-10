import express from "express";
import { 
  obtenerEstadisticasGenerales,
  obtenerVentasPorCategoria,
  obtenerTendenciasMensuales
} from "../controllers/estadisticasController.js";

const router = express.Router();

// Ruta principal de estadísticas del dashboard
router.get("/dashboard", obtenerEstadisticasGenerales);

// Ventas por categoría
router.get("/categorias", obtenerVentasPorCategoria);

// Tendencias mensuales
router.get("/tendencias", obtenerTendenciasMensuales);

export default router;
