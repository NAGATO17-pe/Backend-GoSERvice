import express from "express";
import { 
  listarTiendas, 
  crearTienda, 
  obtenerTienda, 
  actualizarTienda, 
  eliminarTienda 
} from "../controllers/tiendasController.js";

const router = express.Router();

router.get("/", listarTiendas);
router.post("/", crearTienda);
router.get("/:id", obtenerTienda);
router.put("/:id", actualizarTienda);
router.delete("/:id", eliminarTienda);

export default router;
