import MovimientoInventario from "../models/MovimientoInventario.js";
import Producto from "../models/Productos.js";
import Usuario from "../models/Usuario.js";
import Venta from "../models/Venta.js";
import sequelize from "../config/db.js";

// Listar todos los movimientos con filtros opcionales
export const listarMovimientos = async (req, res) => {
  try {
    const { id_producto, tipo_movimiento, motivo, fecha_desde, fecha_hasta } = req.query;
    
    const where = {};
    if (id_producto) where.id_producto = id_producto;
    if (tipo_movimiento) where.tipo_movimiento = tipo_movimiento;
    if (motivo) where.motivo = motivo;
    if (fecha_desde || fecha_hasta) {
      where.fecha = {};
      if (fecha_desde) where.fecha[sequelize.Op.gte] = new Date(fecha_desde);
      if (fecha_hasta) where.fecha[sequelize.Op.lte] = new Date(fecha_hasta);
    }
    
    const movimientos = await MovimientoInventario.findAll({
      where,
      include: [
        { model: Producto, attributes: ['id_producto', 'nombre', 'categoria'], required: false },
        { model: Usuario, attributes: ['id_usuario', 'nombre'], required: false },
        { model: Venta, attributes: ['id_venta', 'total', 'fecha'], required: false }
      ],
      order: [['fecha', 'DESC']]
    });
    
    // Log para depuración
    console.log(`Total de movimientos encontrados: ${movimientos.length}`);
    if (movimientos.length > 0) {
      console.log('Primer movimiento:', JSON.stringify(movimientos[0], null, 2));
    }
    
    res.json(movimientos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Error al listar movimientos" });
  }
};

// Obtener movimientos de un producto específico
export const movimientosPorProducto = async (req, res) => {
  try {
    const { id } = req.params;
    
    const movimientos = await MovimientoInventario.findAll({
      where: { id_producto: id },
      include: [
        { model: Usuario, attributes: ['id_usuario', 'nombre'] },
        { model: Venta, attributes: ['id_venta', 'total'] }
      ],
      order: [['fecha', 'DESC']],
      limit: 50 // Últimos 50 movimientos
    });
    
    res.json(movimientos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Error al obtener movimientos del producto" });
  }
};

// Registrar movimiento de inventario 
export const registrarMovimientoManual = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id_producto, tipo_movimiento, motivo, cantidad, observaciones } = req.body;
    
    if (!id_producto || !cantidad) {
      await t.rollback();
      return res.status(400).json({ msg: "Datos incompletos" });
    }
    
    const cantidadNum = Number(cantidad);
    if (cantidadNum <= 0) {
      await t.rollback();
      return res.status(400).json({ msg: "La cantidad debe ser mayor a 0" });
    }
    
    // Determinar tipo de movimiento y motivo
    const tipoMov = tipo_movimiento || 'INGRESO';
    const motivoMov = motivo || 'AJUSTE';
    
    // Validaciones de enums
    if (!['INGRESO', 'EGRESO'].includes(tipoMov)) {
      await t.rollback();
      return res.status(400).json({ msg: "Tipo de movimiento inválido" });
    }
    
    if (!['COMPRA', 'AJUSTE', 'TRANSFERENCIA', 'DEVOLUCION', 'MERMA'].includes(motivoMov)) {
      await t.rollback();
      return res.status(400).json({ msg: "Motivo inválido" });
    }
    
    // Buscar producto
    const producto = await Producto.findByPk(id_producto, { transaction: t });
    if (!producto) {
      await t.rollback();
      return res.status(404).json({ msg: "Producto no encontrado" });
    }
    
    // Calcular stock
    const stockAnterior = Number(producto.stock_actual);
    const stockNuevo = tipoMov === 'INGRESO' 
      ? stockAnterior + cantidadNum 
      : stockAnterior - cantidadNum;
    
    if (stockNuevo < 0) {
      await t.rollback();
      return res.status(400).json({ msg: "Stock insuficiente para realizar el egreso" });
    }
    
    // Actualizar stock
    producto.stock_actual = stockNuevo;
    await producto.save({ transaction: t });
    
    // Registrar movimiento
    const movimiento = await MovimientoInventario.create({
      id_producto,
      tipo_movimiento: tipoMov,
      motivo: motivoMov,
      cantidad: cantidadNum,
      stock_anterior: stockAnterior,
      stock_nuevo: stockNuevo,
      id_usuario: req.usuario?.id_usuario || null,
      observaciones: observaciones || null
    }, { transaction: t });
    
    await t.commit();
    res.status(201).json(movimiento);
  } catch (error) {
    console.error(error);
    try { await t.rollback(); } catch (e) { /* ignore */ }
    res.status(500).json({ msg: "Error al registrar movimiento" });
  }
};

// Alias para transferencias (simplificado sin tiendas)
export const registrarTransferencia = (req, res) => {
  req.body.motivo = 'TRANSFERENCIA';
  req.body.tipo_movimiento = 'EGRESO';
  return registrarMovimientoManual(req, res);
};

// Eliminar movimiento (solo movimientos manuales)
export const eliminarMovimiento = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.params;
    
    const movimiento = await MovimientoInventario.findByPk(id, { 
      include: [{ model: Producto }],
      transaction: t 
    });
    
    if (!movimiento) {
      await t.rollback();
      return res.status(404).json({ msg: "Movimiento no encontrado" });
    }
    
    // No permitir eliminar movimientos de venta o devolución
    if (movimiento.id_venta) {
      await t.rollback();
      return res.status(400).json({ 
        msg: "No se pueden eliminar movimientos asociados a ventas. Debe procesar una devolución." 
      });
    }
    
    if (movimiento.motivo === 'VENTA' || movimiento.motivo === 'DEVOLUCION') {
      await t.rollback();
      return res.status(400).json({ 
        msg: "No se pueden eliminar movimientos de venta o devolución directamente" 
      });
    }
    
    // Revertir el stock
    const producto = movimiento.producto;
    if (!producto) {
      await t.rollback();
      return res.status(404).json({ msg: "Producto asociado no encontrado" });
    }
    
    // Si era INGRESO, restar; si era EGRESO, sumar
    if (movimiento.tipo_movimiento === 'INGRESO') {
      producto.stock_actual = Number(producto.stock_actual) - Number(movimiento.cantidad);
    } else {
      producto.stock_actual = Number(producto.stock_actual) + Number(movimiento.cantidad);
    }
    
    if (producto.stock_actual < 0) {
      await t.rollback();
      return res.status(400).json({ 
        msg: "No se puede eliminar este movimiento porque dejaría el stock en negativo" 
      });
    }
    
    await producto.save({ transaction: t });
    await movimiento.destroy({ transaction: t });
    
    await t.commit();
    res.json({ msg: "Movimiento eliminado y stock actualizado correctamente" });
  } catch (error) {
    console.error(error);
    try { await t.rollback(); } catch (e) { /* ignore */ }
    res.status(500).json({ msg: "Error al eliminar movimiento" });
  }
};

// Estadísticas de movimientos
export const estadisticasMovimientos = async (req, res) => {
  try {
    const { fecha_desde, fecha_hasta } = req.query;
    
    const where = {};
    if (fecha_desde || fecha_hasta) {
      where.fecha = {};
      if (fecha_desde) where.fecha[sequelize.Op.gte] = new Date(fecha_desde);
      if (fecha_hasta) where.fecha[sequelize.Op.lte] = new Date(fecha_hasta);
    }
    
    // Total de ingresos y egresos
    const ingresos = await MovimientoInventario.sum('cantidad', {
      where: { ...where, tipo_movimiento: 'INGRESO' }
    }) || 0;
    
    const egresos = await MovimientoInventario.sum('cantidad', {
      where: { ...where, tipo_movimiento: 'EGRESO' }
    }) || 0;
    
    // Movimientos por motivo
    const porMotivo = await MovimientoInventario.findAll({
      where,
      attributes: [
        'motivo',
        'tipo_movimiento',
        [sequelize.fn('COUNT', sequelize.col('id_movimiento')), 'total_movimientos'],
        [sequelize.fn('SUM', sequelize.col('cantidad')), 'total_cantidad']
      ],
      group: ['motivo', 'tipo_movimiento']
    });
    
    res.json({
      total_ingresos: ingresos,
      total_egresos: egresos,
      diferencia: ingresos - egresos,
      por_motivo: porMotivo
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Error al obtener estadísticas" });
  }
};
