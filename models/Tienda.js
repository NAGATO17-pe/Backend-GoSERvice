import { DataTypes } from "sequelize";
import db from "../config/db.js";

const Tienda = db.define("tienda", {
  id_tienda: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  direccion: {
    type: DataTypes.STRING,
    allowNull: true
  },
  telefono: {
    type: DataTypes.STRING,
    allowNull: true
  },
  es_principal: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Indica si es la tienda/almacén principal'
  },
  estado: {
    type: DataTypes.ENUM('activa', 'inactiva'),
    defaultValue: 'activa'
  }
}, {
  tableName: "tiendas",
  timestamps: false
});

export default Tienda;
