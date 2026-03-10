import Producto from "../models/Productos.js";
import MovimientoInventario from "../models/MovimientoInventario.js";
import DetalleVenta from "../models/DetalleVenta.js";
import AlertaStock from "../models/AlertaStock.js";
import sequelize from "../config/db.js";

export const crearProducto = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { nombre, categoria, precio_compra, precio_venta, stock_actual = 0, stock_minimo } = req.body;
    const cantidadIngreso = Number(stock_actual);
    
    // Buscar o crear producto
    let producto = await Producto.findOne({ where: { nombre }, transaction: t });
    const esNuevo = !producto;
    
    if (producto) {
      // Producto existe: incrementar stock y actualizar datos
      const stockAnterior = Number(producto.stock_actual);
      await producto.increment('stock_actual', { by: cantidadIngreso, transaction: t });
      await producto.update({ categoria, precio_compra, precio_venta, stock_minimo }, { transaction: t });
      await producto.reload({ transaction: t });
      
      // Registrar movimiento
      if (cantidadIngreso > 0) {
        await MovimientoInventario.create({
          id_producto: producto.id_producto,
          tipo_movimiento: 'INGRESO',
          motivo: 'COMPRA',
          cantidad: cantidadIngreso,
          stock_anterior: stockAnterior,
          stock_nuevo: stockAnterior + cantidadIngreso,
          id_usuario: req.usuario?.id_usuario || null,
          observaciones: `Ingreso de stock a producto existente: ${nombre}`
        }, { transaction: t });
      }
    } else {
      // Producto nuevo: crear
      producto = await Producto.create({ nombre, categoria, precio_compra, precio_venta, stock_actual, stock_minimo }, { transaction: t });
      
      // Registrar movimiento inicial
      if (cantidadIngreso > 0) {
        await MovimientoInventario.create({
          id_producto: producto.id_producto,
          tipo_movimiento: 'INGRESO',
          motivo: 'COMPRA',
          cantidad: cantidadIngreso,
          stock_anterior: 0,
          stock_nuevo: cantidadIngreso,
          id_usuario: req.usuario?.id_usuario || null,
          observaciones: `Stock inicial al crear producto nuevo`
        }, { transaction: t });
      }
    }
    
    await t.commit();
    res.status(esNuevo ? 201 : 200).json({ 
      msg: esNuevo ? "Producto nuevo creado" : "Producto existente actualizado", 
      producto,
      stock_agregado: cantidadIngreso
    });
  } catch (error) {
    console.error(error);
    try { await t.rollback(); } catch (e) { /* ignore */ }
    res.status(500).json({ msg: "Error al crear producto" });
  }
};

export const listarProductos = async (req, res) => {
  try {
    const productos = await Producto.findAll();
    res.json(productos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Error al listar productos" });
  }
};

export const actualizarProducto = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.params;
    const producto = await Producto.findByPk(id, { transaction: t });
    if (!producto) {
      await t.rollback();
      return res.status(404).json({ msg: "Producto no encontrado" });
    }
    
    const stockAnterior = Number(producto.stock_actual);
    const stockNuevo = req.body.stock_actual !== undefined ? Number(req.body.stock_actual) : stockAnterior;
    
    // Actualizar producto
    await producto.update(req.body, { transaction: t });
    
    // Registrar movimiento de inventario si cambió el stock
    if (stockNuevo !== stockAnterior) {
      const diferencia = stockNuevo - stockAnterior;
      const tipoMovimiento = diferencia > 0 ? 'INGRESO' : 'EGRESO';
      const cantidad = Math.abs(diferencia);
      
      await MovimientoInventario.create({
        id_producto: producto.id_producto,
        tipo_movimiento: tipoMovimiento,
        motivo: 'AJUSTE',
        cantidad: cantidad,
        stock_anterior: stockAnterior,
        stock_nuevo: stockNuevo,
        id_usuario: req.usuario?.id_usuario || null,
        observaciones: `Ajuste manual de stock: ${diferencia > 0 ? '+' : ''}${diferencia} unidades`
      }, { transaction: t });
    }
    
    await t.commit();
    res.json(producto);
  } catch (error) {
    console.error(error);
    try { await t.rollback(); } catch (e) { /* ignore */ }
    res.status(500).json({ msg: "Error al actualizar" });
  }
};

export const eliminarProducto = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.params;
    
    // Verificar que el producto existe
    const producto = await Producto.findByPk(id, { transaction: t });
    if (!producto) {
      await t.rollback();
      return res.status(404).json({ msg: "Producto no encontrado" });
    }
    
    // Verificar si el producto tiene ventas asociadas
    const tieneVentas = await DetalleVenta.count({ 
      where: { id_producto: id },
      transaction: t 
    });
    
    if (tieneVentas > 0) {
      await t.rollback();
      return res.status(400).json({ 
        msg: `No se puede eliminar el producto "${producto.nombre}" porque tiene ${tieneVentas} venta(s) asociada(s). Los productos con historial de ventas deben mantenerse por integridad de datos.`,
        detalles: {
          producto: producto.nombre,
          ventas_asociadas: tieneVentas,
          sugerencia: "Puede poner el stock en 0 para que no aparezca en inventario disponible"
        }
      });
    }
    
    // Si no tiene ventas, eliminar registros relacionados primero
    // Eliminar alertas de stock
    await AlertaStock.destroy({ 
      where: { id_producto: id },
      transaction: t 
    });
    
    // Eliminar movimientos de inventario
    await MovimientoInventario.destroy({ 
      where: { id_producto: id },
      transaction: t 
    });
    
    // Finalmente eliminar el producto
    await producto.destroy({ transaction: t });
    
    await t.commit();
    res.json({ 
      msg: `Producto "${producto.nombre}" eliminado correctamente`,
      eliminado: {
        id: producto.id_producto,
        nombre: producto.nombre
      }
    });
  } catch (error) {
    console.error("Error al eliminar producto:", error);
    try { await t.rollback(); } catch (e) { /* ignore */ }
    
    // Detectar errores de foreign key
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).json({ 
        msg: "No se puede eliminar este producto porque tiene registros asociados (ventas, movimientos, etc.)",
        detalle: "Los productos con historial deben mantenerse en el sistema"
      });
    }
    
    res.status(500).json({ 
      msg: "Error al eliminar producto",
      error: error.message 
    });
  }
};
