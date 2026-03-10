import { DataTypes } from "sequelize";
import db from "../config/db.js";

const MovimientoInventario = db.define("movimiento_inventario", {
  id_movimiento: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  id_producto: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'productos',
      key: 'id_producto'
    }
  },
  tipo_movimiento: {
    type: DataTypes.ENUM('INGRESO', 'EGRESO'),
    allowNull: false,
    comment: 'INGRESO: compra/ajuste positivo, EGRESO: venta/transferencia/ajuste negativo'
  },
  motivo: {
    type: DataTypes.ENUM('COMPRA', 'VENTA', 'AJUSTE', 'TRANSFERENCIA', 'DEVOLUCION', 'MERMA'),
    allowNull: false
  },
  cantidad: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1
    }
  },
  stock_anterior: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'Stock antes del movimiento'
  },
  stock_nuevo: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'Stock después del movimiento'
  },
  id_usuario: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'usuarios',
      key: 'id_usuario'
    },
    comment: 'Usuario que realizó el movimiento'
  },
  id_venta: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'ventas',
      key: 'id_venta'
    },
    comment: 'Referencia a venta si el movimiento es por venta'
  },
  // Columnas de tiendas comentadas porque no existen en la BD
  // id_tienda_origen: {
  //   type: DataTypes.INTEGER,
  //   allowNull: true,
  //   references: {
  //     model: 'tiendas',
  //     key: 'id_tienda'
  //   },
  //   comment: 'Tienda de origen en caso de transferencia'
  // },
  // id_tienda_destino: {
  //   type: DataTypes.INTEGER,
  //   allowNull: true,
  //   references: {
  //     model: 'tiendas',
  //     key: 'id_tienda'
  //   },
  //   comment: 'Tienda de destino en caso de transferencia'
  // },
  observaciones: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  fecha: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: "movimientos_inventario",
  timestamps: false
});

export default MovimientoInventario;
