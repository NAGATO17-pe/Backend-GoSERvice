import pkg from "sequelize";
const { DataTypes } = pkg;
import sequelize from "../config/db.js";
const AlertaStock = sequelize.define("alertas_stock", {
  id_alerta: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  id_producto: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  fecha_alerta: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  estado: {
    type: DataTypes.ENUM("pendiente","resuelto"),
    defaultValue: "pendiente"
  }
}, {
  timestamps: false
});

export default AlertaStock;
