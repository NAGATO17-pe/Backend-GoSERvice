import express from "express";
import { listarAlertas, marcarResuelta } from "../controllers/alertasController.js";
const router = express.Router();

router.get("/", listarAlertas);
router.put("/resuelto/:id", marcarResuelta);

export default router;
