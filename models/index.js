import db from "../config/db.js";
import Usuario from "./Usuario.js";
import Rol from "./Rol.js";
import Producto from "./Productos.js";
import Cliente from "./Cliente.js";
import Venta from "./Venta.js";
import DetalleVenta from "./DetalleVenta.js";
import AlertaStock from "./AlertaStock.js";
import MovimientoInventario from "./MovimientoInventario.js";
import Tienda from "./Tienda.js";
import Devolucion from "./Devolucion.js";
import DetalleDevolucion from "./DetalleDevolucion.js";
import Pedido from "./Pedido.js";

// relaciones
Rol.hasMany(Usuario, { foreignKey: "id_rol" });
Usuario.belongsTo(Rol, { foreignKey: "id_rol" });

Usuario.hasMany(Venta, { foreignKey: "id_usuario" });
Venta.belongsTo(Usuario, { foreignKey: "id_usuario" });

Cliente.hasMany(Venta, { foreignKey: "id_cliente" });
Venta.belongsTo(Cliente, { foreignKey: "id_cliente" });

Venta.hasMany(DetalleVenta, { foreignKey: "id_venta" });
DetalleVenta.belongsTo(Venta, { foreignKey: "id_venta" });

Producto.hasMany(DetalleVenta, { foreignKey: "id_producto" });
DetalleVenta.belongsTo(Producto, { foreignKey: "id_producto" });

Producto.hasMany(AlertaStock, { foreignKey: "id_producto" });
AlertaStock.belongsTo(Producto, { foreignKey: "id_producto" });

Producto.hasMany(MovimientoInventario, { foreignKey: "id_producto" });
MovimientoInventario.belongsTo(Producto, { foreignKey: "id_producto" });

Usuario.hasMany(MovimientoInventario, { foreignKey: "id_usuario" });
MovimientoInventario.belongsTo(Usuario, { foreignKey: "id_usuario" });

Venta.hasMany(MovimientoInventario, { foreignKey: "id_venta" });
MovimientoInventario.belongsTo(Venta, { foreignKey: "id_venta" });

// Asociaciones de devoluciones
Venta.hasMany(Devolucion, { foreignKey: "id_venta" });
Devolucion.belongsTo(Venta, { foreignKey: "id_venta" });

Usuario.hasMany(Devolucion, { foreignKey: "id_usuario" });
Devolucion.belongsTo(Usuario, { foreignKey: "id_usuario" });

Devolucion.hasMany(DetalleDevolucion, { foreignKey: "id_devolucion" });
DetalleDevolucion.belongsTo(Devolucion, { foreignKey: "id_devolucion" });

Producto.hasMany(DetalleDevolucion, { foreignKey: "id_producto" });
DetalleDevolucion.belongsTo(Producto, { foreignKey: "id_producto" });

// Asociaciones con tiendas comentadas porque las columnas no existen en la BD
// Tienda.hasMany(MovimientoInventario, { foreignKey: "id_tienda_origen", as: "movimientos_origen" });
// Tienda.hasMany(MovimientoInventario, { foreignKey: "id_tienda_destino", as: "movimientos_destino" });
// MovimientoInventario.belongsTo(Tienda, { foreignKey: "id_tienda_origen", as: "tienda_origen" });
// MovimientoInventario.belongsTo(Tienda, { foreignKey: "id_tienda_destino", as: "tienda_destino" });

export {
  db,
  Usuario,
  Rol,
  Producto,
  Cliente,
  Venta,
  DetalleVenta,
  AlertaStock,
  MovimientoInventario,
  Tienda,
  Devolucion,
  DetalleDevolucion,
  Pedido
};
