import Tienda from "../models/Tienda.js";

// Listar todas las tiendas
export const listarTiendas = async (req, res) => {
  try {
    const tiendas = await Tienda.findAll({ order: [['nombre', 'ASC']] });
    res.json(tiendas);
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Error al listar tiendas" });
  }
};

// Crear una nueva tienda
export const crearTienda = async (req, res) => {
  try {
    const { nombre, direccion, telefono, es_principal } = req.body;
    
    if (!nombre) {
      return res.status(400).json({ msg: "El nombre de la tienda es requerido" });
    }
    
    const tienda = await Tienda.create({
      nombre,
      direccion,
      telefono,
      es_principal: es_principal || false
    });
    
    res.status(201).json(tienda);
  } catch (error) {
    console.error(error);
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ msg: "Ya existe una tienda con ese nombre" });
    }
    res.status(500).json({ msg: "Error al crear tienda" });
  }
};

// Obtener una tienda por ID
export const obtenerTienda = async (req, res) => {
  try {
    const { id } = req.params;
    const tienda = await Tienda.findByPk(id);
    
    if (!tienda) {
      return res.status(404).json({ msg: "Tienda no encontrada" });
    }
    
    res.json(tienda);
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Error al obtener tienda" });
  }
};

// Actualizar una tienda
export const actualizarTienda = async (req, res) => {
  try {
    const { id } = req.params;
    const tienda = await Tienda.findByPk(id);
    
    if (!tienda) {
      return res.status(404).json({ msg: "Tienda no encontrada" });
    }
    
    await tienda.update(req.body);
    res.json(tienda);
  } catch (error) {
    console.error(error);
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ msg: "Ya existe una tienda con ese nombre" });
    }
    res.status(500).json({ msg: "Error al actualizar tienda" });
  }
};

// Eliminar una tienda
export const eliminarTienda = async (req, res) => {
  try {
    const { id } = req.params;
    const tienda = await Tienda.findByPk(id);
    
    if (!tienda) {
      return res.status(404).json({ msg: "Tienda no encontrada" });
    }
    
    await tienda.destroy();
    res.json({ msg: "Tienda eliminada correctamente" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Error al eliminar tienda" });
  }
};
