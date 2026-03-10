import pkg from "sequelize";
const { DataTypes } = pkg;
import sequelize from "../config/db.js";

const DetalleDevolucion = sequelize.define("detalle_devolucion", {
  id_detalle_devolucion: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  id_devolucion: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'devolucion',
      key: 'id_devolucion'
    }
  },
  id_producto: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'productos',
      key: 'id_producto'
    }
  },
  cantidad: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  precio_unitario: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  subtotal: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  }
}, {
  timestamps: false,
  tableName: 'detalle_devoluciones'
});

export default DetalleDevolucion;
