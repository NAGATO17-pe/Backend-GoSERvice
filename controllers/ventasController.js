import Venta from "../models/Venta.js";
import DetalleVenta from "../models/DetalleVenta.js";
import Producto from "../models/Productos.js";
import Cliente from "../models/Cliente.js";
import Usuario from "../models/Usuario.js";
import AlertaStock from "../models/AlertaStock.js";
import MovimientoInventario from "../models/MovimientoInventario.js";
import Devolucion from "../models/Devolucion.js";
import DetalleDevolucion from "../models/DetalleDevolucion.js";
import sequelize from "../config/db.js";

export const registrarVenta = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id_cliente, id_usuario, items } = req.body || {};
    if (!id_cliente || !id_usuario || !Array.isArray(items) || items.length === 0) {
      await t.rollback();
      return res.status(400).json({ msg: "Datos de venta incompletos" });
    }

    let total = 0;
    for (const it of items) {
      const cantidad = Number(it.cantidad);
      if (!it.id_producto || !Number.isFinite(cantidad) || cantidad <= 0) {
        await t.rollback();
        return res.status(400).json({ msg: "Detalle de venta inválido" });
      }
      const p = await Producto.findByPk(it.id_producto, { transaction: t });
      if (!p) {
        await t.rollback();
        return res.status(400).json({ msg: `Producto ${it.id_producto} no existe` });
      }
      if (Number(p.stock_actual) < cantidad) {
        await t.rollback();
        return res.status(400).json({ msg: `Stock insuficiente para ${p.nombre}` });
      }
      total += Number(p.precio_venta) * cantidad;
    }

    const venta = await Venta.create({ id_cliente, id_usuario, total }, { transaction: t });

    for (const it of items) {
      const cantidad = Number(it.cantidad);
      const p = await Producto.findByPk(it.id_producto, { transaction: t });
      const precio_unitario = Number(p.precio_venta);
      const subtotal = precio_unitario * cantidad;

      await DetalleVenta.create({
        id_venta: venta.id_venta,
        id_producto: it.id_producto,
        cantidad,
        precio_unitario,
        subtotal
      }, { transaction: t });

      // stock
      const stockAnterior = Number(p.stock_actual);
      p.stock_actual = stockAnterior - cantidad;
      await p.save({ transaction: t });
      
      // Registrar movimiento de inventario (EGRESO por VENTA)
      await MovimientoInventario.create({
        id_producto: p.id_producto,
        tipo_movimiento: 'EGRESO',
        motivo: 'VENTA',
        cantidad: cantidad,
        stock_anterior: stockAnterior,
        stock_nuevo: p.stock_actual,
        id_usuario: id_usuario,
        id_venta: venta.id_venta,
        observaciones: `Venta #${venta.id_venta} - ${cantidad} unidad(es) de ${p.nombre}`
      }, { transaction: t });

      // alerta stock bajo
      if (Number(p.stock_actual) <= Number(p.stock_minimo)) {
        await AlertaStock.create({ id_producto: p.id_producto }, { transaction: t });
      }
    }

    await t.commit();
    return res.status(201).json({ id_venta: venta.id_venta, total });
  } catch (error) {
    console.error("registrarVenta error:", error);
    try { await t.rollback(); } catch (e) { /* ignore */ }
    return res.status(500).json({ msg: "Error al registrar venta" });
  }
};

export const listarVentas = async (req, res) => {
  try {
    const ventas = await Venta.findAll({
      include: [
        { 
          model: Cliente,
          attributes: ['id_cliente', 'nombre', 'dni', 'telefono']
        },
        { 
          model: DetalleVenta, 
          include: [{ model: Producto }]
        }
      ],
      order: [['fecha', 'DESC']]
    });
    res.json(ventas);
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Error al listar ventas" });
  }
};

// Obtener detalle de una venta específica (para la boleta)
export const obtenerVenta = async (req, res) => {
  try {
    const { id } = req.params;
    const venta = await Venta.findByPk(id, {
      include: [
        { 
          model: Cliente,
          attributes: ['id_cliente', 'nombre', 'dni', 'telefono', 'direccion']
        },
        { 
          model: Usuario,
          attributes: ['id_usuario', 'nombre']
        },
        { 
          model: DetalleVenta, 
          include: [{ model: Producto, attributes: ['id_producto', 'nombre', 'categoria', 'precio_venta'] }]
        }
      ]
    });
    
    if (!venta) {
      return res.status(404).json({ msg: "Venta no encontrada" });
    }
    
    res.json(venta);
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Error al obtener venta" });
  }
};

// Procesar devolución de productos (NUEVO SISTEMA)
export const procesarDevolucion = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.params;
    const { productos_devolver, motivo } = req.body; // productos_devolver: array de id_producto
    
    if (!Array.isArray(productos_devolver) || productos_devolver.length === 0) {
      await t.rollback();
      return res.status(400).json({ msg: "Debe seleccionar al menos un producto para devolver" });
    }
    
    if (!motivo || motivo.trim() === '') {
      await t.rollback();
      return res.status(400).json({ msg: "Debe especificar un motivo para la devolución" });
    }
    
    // Verificar que la venta existe
    const venta = await Venta.findByPk(id, { 
      include: [
        { model: Cliente },
        { model: DetalleVenta, include: [Producto] }
      ],
      transaction: t 
    });
    
    if (!venta) {
      await t.rollback();
      return res.status(404).json({ msg: "Venta no encontrada" });
    }
    
    let totalDevolucion = 0;
    const detallesDevolucion = [];
    
    // Procesar cada producto seleccionado para devolver (COMPLETO)
    for (const id_producto of productos_devolver) {
      // Buscar el detalle de venta correspondiente
      const detalle = venta.detalle_venta.find(d => d.id_producto === Number(id_producto));
      if (!detalle) {
        await t.rollback();
        return res.status(400).json({ msg: `Producto ${id_producto} no está en esta venta` });
      }
      
      // Verificar si ya fue devuelto completamente
      const yaDevuelto = Number(detalle.cantidad_devuelta) || 0;
      const cantidadDisponible = detalle.cantidad - yaDevuelto;
      
      if (cantidadDisponible === 0) {
        await t.rollback();
        return res.status(400).json({ 
          msg: `El producto "${detalle.producto?.nombre || 'ID: ' + id_producto}" ya fue devuelto completamente` 
        });
      }
      
      // Se devuelve la cantidad COMPLETA disponible
      const cantidadADevolver = cantidadDisponible;
      
      // Obtener el producto
      const producto = await Producto.findByPk(id_producto, { transaction: t });
      if (!producto) {
        await t.rollback();
        return res.status(400).json({ msg: `Producto ${id_producto} no encontrado` });
      }
      
      // Calcular el monto de la devolución
      const montoDevolucion = Number(detalle.precio_unitario) * cantidadADevolver;
      totalDevolucion += montoDevolucion;
      
      // Restaurar el stock
      const stockAnterior = Number(producto.stock_actual);
      const stockNuevo = stockAnterior + cantidadADevolver;
      await producto.update({ stock_actual: stockNuevo }, { transaction: t });
      
      // Registrar movimiento de inventario (INGRESO por DEVOLUCIÓN)
      await MovimientoInventario.create({
        id_producto: producto.id_producto,
        tipo_movimiento: 'INGRESO',
        motivo: 'DEVOLUCION',
        cantidad: cantidadADevolver,
        stock_anterior: stockAnterior,
        stock_nuevo: stockNuevo,
        id_usuario: req.usuario?.id_usuario || null,
        id_venta: venta.id_venta,
        observaciones: `Devolución de venta #${venta.id_venta} - ${cantidadADevolver} unidad(es) de ${producto.nombre}. Motivo: ${motivo}`
      }, { transaction: t });
      
      // Actualizar cantidad devuelta en el detalle de venta
      const nuevaCantidadDevuelta = yaDevuelto + cantidadADevolver;
      await detalle.update({ cantidad_devuelta: nuevaCantidadDevuelta }, { transaction: t });
      
      // Guardar para el registro de devolución
      detallesDevolucion.push({
        id_producto: producto.id_producto,
        cantidad: cantidadADevolver,
        precio_unitario: Number(detalle.precio_unitario),
        subtotal: montoDevolucion
      });
    }
    
    // Crear registro de devolución
    const devolucion = await Devolucion.create({
      id_venta: venta.id_venta,
      id_usuario: req.usuario?.id_usuario || null,
      fecha_devolucion: new Date(),
      motivo: motivo,
      total_devuelto: totalDevolucion,
      observaciones: `Devolución de ${detallesDevolucion.length} producto(s) de la venta #${venta.id_venta}`
    }, { transaction: t });
    
    // Crear detalles de la devolución
    for (const detalle of detallesDevolucion) {
      await DetalleDevolucion.create({
        id_devolucion: devolucion.id_devolucion,
        ...detalle
      }, { transaction: t });
    }
    
    await t.commit();
    res.json({ 
      msg: "Devolución procesada exitosamente",
      id_devolucion: devolucion.id_devolucion,
      total_devuelto: totalDevolucion,
      productos_devueltos: detallesDevolucion.length
    });
  } catch (error) {
    console.error("procesarDevolucion error:", error);
    try { await t.rollback(); } catch (e) { /* ignore */ }
    res.status(500).json({ msg: "Error al procesar devolución", error: error.message });
  }
};

// Listar devoluciones
export const listarDevoluciones = async (req, res) => {
  try {
    const devoluciones = await Devolucion.findAll({
      include: [
        { 
          model: Venta, 
          include: [{ model: Cliente, attributes: ['nombre', 'dni'] }]
        },
        { model: Usuario, attributes: ['nombre'] },
        {
          model: DetalleDevolucion,
          include: [{ model: Producto, attributes: ['nombre', 'categoria'] }]
        }
      ],
      order: [['fecha_devolucion', 'DESC']]
    });
    res.json(devoluciones);
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Error al listar devoluciones" });
  }
};

// Obtener estadísticas de devoluciones
export const obtenerEstadisticasDevoluciones = async (req, res) => {
  try {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    
    const inicioSemana = new Date(hoy);
    inicioSemana.setDate(hoy.getDate() - hoy.getDay());
    
    const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    
    // Devoluciones de hoy
    const devolucionesHoy = await Devolucion.findAll({
      where: {
        fecha_devolucion: {
          [sequelize.Sequelize.Op.gte]: hoy
        }
      },
      include: [{ model: DetalleDevolucion }]
    });
    
    // Devoluciones de la semana
    const devolucionesSemana = await Devolucion.findAll({
      where: {
        fecha_devolucion: {
          [sequelize.Sequelize.Op.gte]: inicioSemana
        }
      },
      include: [{ model: DetalleDevolucion }]
    });
    
    // Devoluciones del mes
    const devolucionesMes = await Devolucion.findAll({
      where: {
        fecha_devolucion: {
          [sequelize.Sequelize.Op.gte]: inicioMes
        }
      },
      include: [{ model: DetalleDevolucion }]
    });
    
    // Calcular totales
    const calcularStats = (devoluciones) => {
      const totalProductos = devoluciones.reduce((sum, d) => 
        sum + d.detalle_devolucions.reduce((s, det) => s + det.cantidad, 0), 0
      );
      const totalMonto = devoluciones.reduce((sum, d) => sum + Number(d.total_devuelto), 0);
      return {
        cantidad_devoluciones: devoluciones.length,
        total_productos: totalProductos,
        total_monto: totalMonto
      };
    };
    
    res.json({
      hoy: calcularStats(devolucionesHoy),
      semana: calcularStats(devolucionesSemana),
      mes: calcularStats(devolucionesMes)
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Error al obtener estadísticas de devoluciones" });
  }
};
