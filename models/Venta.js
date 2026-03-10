import pkg from "sequelize";
const { DataTypes } = pkg;
import sequelize from "../config/db.js";
const Venta = sequelize.define("ventas", {
  id_venta: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  id_cliente: {
    type: DataTypes.INTEGER
  },
  id_usuario: {
    type: DataTypes.INTEGER
  },
  fecha: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  total: {
    type: DataTypes.DECIMAL(10,2),
    defaultValue: 0
  }
}, {
  timestamps: false
});

export default Venta;
