import Venta from "../models/Venta.js";
import DetalleVenta from "../models/DetalleVenta.js";
import Producto from "../models/Productos.js";
import MovimientoInventario from "../models/MovimientoInventario.js";
import Devolucion from "../models/Devolucion.js";
import sequelize from "../config/db.js";

/**
 * Obtener estadísticas generales del dashboard
 */
export const obtenerEstadisticasGenerales = async (req, res) => {
  try {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    
    const inicioSemana = new Date(hoy);
    inicioSemana.setDate(hoy.getDate() - hoy.getDay());
    
    const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);

    // 1. Ventas de los últimos 7 días
    const ventasUltimos7Dias = await Venta.findAll({
      where: {
        fecha: {
          [sequelize.Sequelize.Op.gte]: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        }
      },
      attributes: [
        [sequelize.fn('DATE', sequelize.col('fecha')), 'fecha'],
        [sequelize.fn('COUNT', sequelize.col('id_venta')), 'cantidad'],
        [sequelize.fn('SUM', sequelize.col('total')), 'total']
      ],
      group: [sequelize.fn('DATE', sequelize.col('fecha'))],
      order: [[sequelize.fn('DATE', sequelize.col('fecha')), 'ASC']],
      raw: true
    });

    // 2. Productos más vendidos (Top 5)
    const productosTopVentas = await DetalleVenta.findAll({
      attributes: [
        'id_producto',
        [sequelize.fn('SUM', sequelize.col('cantidad')), 'total_vendido']
      ],
      include: [{
        model: Producto,
        attributes: ['nombre', 'categoria']
      }],
      group: ['id_producto', 'producto.id_producto'],
      order: [[sequelize.fn('SUM', sequelize.col('cantidad')), 'DESC']],
      limit: 5,
      raw: true
    });

    // 3. Movimientos de inventario últimos 7 días
    const movimientosUltimos7Dias = await MovimientoInventario.findAll({
      where: {
        fecha: {
          [sequelize.Sequelize.Op.gte]: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        }
      },
      attributes: [
        [sequelize.fn('DATE', sequelize.col('fecha')), 'fecha'],
        'tipo_movimiento',
        [sequelize.fn('COUNT', sequelize.col('id_movimiento')), 'cantidad']
      ],
      group: [sequelize.fn('DATE', sequelize.col('fecha')), 'tipo_movimiento'],
      order: [[sequelize.fn('DATE', sequelize.col('fecha')), 'ASC']],
      raw: true
    });

    // 4. Ingresos de los últimos 7 días
    const ingresosUltimos7Dias = await Venta.findAll({
      where: {
        fecha: {
          [sequelize.Sequelize.Op.gte]: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        }
      },
      attributes: [
        [sequelize.fn('DATE', sequelize.col('fecha')), 'fecha'],
        [sequelize.fn('SUM', sequelize.col('total')), 'total']
      ],
      group: [sequelize.fn('DATE', sequelize.col('fecha'))],
      order: [[sequelize.fn('DATE', sequelize.col('fecha')), 'ASC']],
      raw: true
    });

    // 5. Devoluciones de los últimos 7 días
    const devolucionesUltimos7Dias = await Devolucion.findAll({
      where: {
        fecha_devolucion: {
          [sequelize.Sequelize.Op.gte]: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        }
      },
      attributes: [
        [sequelize.fn('DATE', sequelize.col('fecha_devolucion')), 'fecha'],
        [sequelize.fn('COUNT', sequelize.col('id_devolucion')), 'cantidad'],
        [sequelize.fn('SUM', sequelize.col('total_devuelto')), 'total']
      ],
      group: [sequelize.fn('DATE', sequelize.col('fecha_devolucion'))],
      order: [[sequelize.fn('DATE', sequelize.col('fecha_devolucion')), 'ASC']],
      raw: true
    });

    // 6. Resumen general
    const resumen = {
      // Ventas
      ventasHoy: await Venta.count({
        where: { fecha: { [sequelize.Sequelize.Op.gte]: hoy } }
      }),
      ventasSemana: await Venta.count({
        where: { fecha: { [sequelize.Sequelize.Op.gte]: inicioSemana } }
      }),
      ventasMes: await Venta.count({
        where: { fecha: { [sequelize.Sequelize.Op.gte]: inicioMes } }
      }),
      
      // Ingresos
      ingresosHoy: await Venta.sum('total', {
        where: { fecha: { [sequelize.Sequelize.Op.gte]: hoy } }
      }) || 0,
      ingresosSemana: await Venta.sum('total', {
        where: { fecha: { [sequelize.Sequelize.Op.gte]: inicioSemana } }
      }) || 0,
      ingresosMes: await Venta.sum('total', {
        where: { fecha: { [sequelize.Sequelize.Op.gte]: inicioMes } }
      }) || 0,
      
      // Devoluciones
      devolucionesHoy: await Devolucion.count({
        where: { fecha_devolucion: { [sequelize.Sequelize.Op.gte]: hoy } }
      }),
      devolucionesSemana: await Devolucion.count({
        where: { fecha_devolucion: { [sequelize.Sequelize.Op.gte]: inicioSemana } }
      }),
      devolucionesMes: await Devolucion.count({
        where: { fecha_devolucion: { [sequelize.Sequelize.Op.gte]: inicioMes } }
      }),
      
      // Productos
      totalProductos: await Producto.count(),
      productosStockBajo: await Producto.count({
        where: sequelize.where(
          sequelize.col('stock_actual'),
          '<=',
          sequelize.col('stock_minimo')
        )
      })
    };

    res.json({
      ventasUltimos7Dias,
      productosTopVentas,
      movimientosUltimos7Dias,
      ingresosUltimos7Dias,
      devolucionesUltimos7Dias,
      resumen
    });

  } catch (error) {
    console.error("Error al obtener estadísticas:", error);
    res.status(500).json({ 
      msg: "Error al obtener estadísticas",
      error: error.message 
    });
  }
};

/**
 * Obtener ventas por categoría
 */
export const obtenerVentasPorCategoria = async (req, res) => {
  try {
    const ventasPorCategoria = await DetalleVenta.findAll({
      attributes: [
        [sequelize.fn('SUM', sequelize.col('cantidad')), 'total_vendido'],
        [sequelize.fn('SUM', sequelize.col('subtotal')), 'total_ingresos']
      ],
      include: [{
        model: Producto,
        attributes: ['categoria']
      }],
      group: ['producto.categoria'],
      raw: true
    });

    res.json(ventasPorCategoria);
  } catch (error) {
    console.error("Error al obtener ventas por categoría:", error);
    res.status(500).json({ msg: "Error al obtener ventas por categoría" });
  }
};

/**
 * Obtener tendencias mensuales (últimos 6 meses)
 */
export const obtenerTendenciasMensuales = async (req, res) => {
  try {
    const hace6Meses = new Date();
    hace6Meses.setMonth(hace6Meses.getMonth() - 6);

    const tendencias = await Venta.findAll({
      where: {
        fecha: {
          [sequelize.Sequelize.Op.gte]: hace6Meses
        }
      },
      attributes: [
        [sequelize.fn('DATE_FORMAT', sequelize.col('fecha'), '%Y-%m'), 'mes'],
        [sequelize.fn('COUNT', sequelize.col('id_venta')), 'cantidad_ventas'],
        [sequelize.fn('SUM', sequelize.col('total')), 'total_ingresos']
      ],
      group: [sequelize.fn('DATE_FORMAT', sequelize.col('fecha'), '%Y-%m')],
      order: [[sequelize.fn('DATE_FORMAT', sequelize.col('fecha'), '%Y-%m'), 'ASC']],
      raw: true
    });

    res.json(tendencias);
  } catch (error) {
    console.error("Error al obtener tendencias:", error);
    res.status(500).json({ msg: "Error al obtener tendencias" });
  }
};
