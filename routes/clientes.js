import express from "express";
import { crearCliente, listarClientes } from "../controllers/clientesController.js";
const router = express.Router();

router.post("/", crearCliente);
router.get("/", listarClientes);

export default router;
