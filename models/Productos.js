import pkg from "sequelize";
const { DataTypes } = pkg;
import sequelize from "../config/db.js";
const Producto = sequelize.define("productos", {
  id_producto: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  nombre: {
    type: DataTypes.STRING,
    allowNull: false
  },
  categoria: {
    type: DataTypes.STRING
  },
  precio_compra: {
    type: DataTypes.DECIMAL(10,2),
    allowNull: false
  },
  precio_venta: {
    type: DataTypes.DECIMAL(10,2),
    allowNull: false
  },
  stock_actual: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  stock_minimo: {
    type: DataTypes.INTEGER,
    defaultValue: 5
  }
}, {
  timestamps: false
});

export default Producto;
