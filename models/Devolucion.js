import pkg from "sequelize";
const { DataTypes } = pkg;
import sequelize from "../config/db.js";

const Devolucion = sequelize.define("devolucion", {
  id_devolucion: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  id_venta: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'ventas',
      key: 'id_venta'
    }
  },
  id_usuario: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'usuarios',
      key: 'id_usuario'
    },
    comment: 'Usuario que procesó la devolución'
  },
  fecha_devolucion: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  motivo: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  total_devuelto: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0
  },
  observaciones: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  estado: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: "DEVUELTO"
  }
}, {
  timestamps: false,
  tableName: 'devolucion'
});

export default Devolucion;
