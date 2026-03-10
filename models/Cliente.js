import pkg from "sequelize";
const { DataTypes } = pkg;
import sequelize from "../config/db.js";
const Cliente = sequelize.define("clientes", {
  id_cliente: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  nombre: {
    type: DataTypes.STRING,
    allowNull: false
  },
  dni: {
    type: DataTypes.CHAR(8),
    allowNull: false,
    unique: true
  },
  direccion: {
    type: DataTypes.STRING
  },
  telefono: {
    type: DataTypes.STRING
  }
}, {
  timestamps: false
});

export default Cliente;
