import AlertaStock from "../models/AlertaStock.js";
import Producto from "../models/Productos.js";

export const listarAlertas = async (req, res) => {
  try {
    const alertas = await AlertaStock.findAll({
      include: [{ model: Producto }]
    });
    res.json(alertas);
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Error al listar alertas" });
  }
};

export const marcarResuelta = async (req, res) => {
  try {
    const { id } = req.params;
    const alerta = await AlertaStock.findByPk(id);
    if (!alerta) return res.status(404).json({ msg: "Alerta no encontrada" });
    alerta.estado = "resuelto";
    await alerta.save();
    res.json({ msg: "Alerta resuelta" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Error al actualizar alerta" });
  }
};
