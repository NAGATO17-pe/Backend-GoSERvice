import Producto from "../models/Productos.js";
import Pedido from "../models/Pedido.js";
import { Op } from "sequelize";

// ─── GET /api/shop/productos ───────────────────────────────────────────────
// Retorna productos con stock > 0, con filtros opcionales de búsqueda y categoría
export const getProductos = async (req, res) => {
  try {
    const { buscar, categoria, page = 1, limit = 20 } = req.query;
    const where = { stock_actual: { [Op.gt]: 0 } };

    if (buscar) {
      where.nombre = { [Op.like]: `%${buscar}%` };
    }
    if (categoria && categoria !== "Todos") {
      where.categoria = categoria;
    }

    const offset = (Number(page) - 1) * Number(limit);

    const { count, rows } = await Producto.findAndCountAll({
      where,
      attributes: ["id_producto", "nombre", "categoria", "precio_venta", "stock_actual", "stock_minimo"],
      order: [["nombre", "ASC"]],
      limit: Number(limit),
      offset,
    });

    res.json({
      total: count,
      paginas: Math.ceil(count / Number(limit)),
      paginaActual: Number(page),
      productos: rows,
    });
  } catch (error) {
    console.error("Error al obtener productos para shop:", error);
    res.status(500).json({ msg: "Error al obtener productos" });
  }
};

// ─── GET /api/shop/productos/:id ──────────────────────────────────────────
export const getProductoById = async (req, res) => {
  try {
    const { id } = req.params;
    const producto = await Producto.findOne({
      where: { id_producto: id, stock_actual: { [Op.gt]: 0 } },
      attributes: ["id_producto", "nombre", "categoria", "precio_venta", "stock_actual", "stock_minimo"],
    });
    if (!producto) return res.status(404).json({ msg: "Producto no encontrado o sin stock" });
    res.json(producto);
  } catch (error) {
    console.error("Error al obtener producto:", error);
    res.status(500).json({ msg: "Error al obtener producto" });
  }
};

// ─── GET /api/shop/categorias ─────────────────────────────────────────────
// Retorna las categorías únicas que tienen productos en stock
export const getCategorias = async (req, res) => {
  try {
    const categorias = await Producto.findAll({
      where: { stock_actual: { [Op.gt]: 0 } },
      attributes: ["categoria"],
      group: ["categoria"],
      raw: true,
    });
    const lista = categorias
      .map((c) => c.categoria)
      .filter(Boolean)
      .sort();
    res.json(["Todos", ...lista]);
  } catch (error) {
    console.error("Error al obtener categorías:", error);
    res.status(500).json({ msg: "Error al obtener categorías" });
  }
};

// ─── POST /api/shop/pedidos ───────────────────────────────────────────────
// Recibe datos del cliente + lista de productos y crea el pedido
export const crearPedido = async (req, res) => {
  try {
    const { nombre_cliente, telefono_cliente, direccion_cliente, items, notas } = req.body;

    if (!nombre_cliente || !telefono_cliente || !items || items.length === 0) {
      return res.status(400).json({ msg: "Nombre, teléfono e ítems son requeridos" });
    }

    // Calcular total
    const total = items.reduce(
      (sum, item) => sum + (Number(item.precio_unitario) * Number(item.cantidad)),
      0
    );

    const pedido = await Pedido.create({
      nombre_cliente,
      telefono_cliente,
      direccion_cliente,
      items,
      total,
      notas: notas || null,
      estado: "pendiente",
    });

    res.status(201).json({
      id_pedido: pedido.id_pedido,
      total: pedido.total,
      estado: pedido.estado,
      msg: "Pedido registrado correctamente",
    });
  } catch (error) {
    console.error("Error al crear pedido:", error);
    res.status(500).json({ msg: "Error al registrar el pedido" });
  }
};

// ─── GET /api/shop/pedidos (Admin) ────────────────────────────────────────
export const getPedidos = async (req, res) => {
  try {
    const pedidos = await Pedido.findAll({ order: [["fecha", "DESC"]] });
    res.json(pedidos);
  } catch (error) {
    console.error("Error al listar pedidos:", error);
    res.status(500).json({ msg: "Error al listar pedidos" });
  }
};

// ─── PUT /api/shop/pedidos/:id ────────────────────────────────────────────
// Admin puede cambiar el estado
export const actualizarEstadoPedido = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;
    const pedido = await Pedido.findByPk(id);
    if (!pedido) return res.status(404).json({ msg: "Pedido no encontrado" });
    await pedido.update({ estado });
    res.json({ msg: "Estado actualizado", pedido });
  } catch (error) {
    console.error("Error al actualizar pedido:", error);
    res.status(500).json({ msg: "Error al actualizar pedido" });
  }
};
