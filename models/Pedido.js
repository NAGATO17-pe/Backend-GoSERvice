import pkg from "sequelize";
const { DataTypes } = pkg;
import sequelize from "../config/db.js";

const Pedido = sequelize.define("pedidos", {
  id_pedido: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  // Datos del cliente (sin necesidad de cuenta)
  nombre_cliente: {
    type: DataTypes.STRING(150),
    allowNull: false
  },
  telefono_cliente: {
    type: DataTypes.STRING(20),
    allowNull: false
  },
  direccion_cliente: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  // Lista de productos como JSON [{id_producto, nombre, cantidad, precio_unitario}]
  items: {
    type: DataTypes.JSON,
    allowNull: false
  },
  total: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0
  },
  // Estado: pendiente -> confirmado -> entregado / cancelado
  estado: {
    type: DataTypes.ENUM("pendiente", "confirmado", "entregado", "cancelado"),
    defaultValue: "pendiente"
  },
  notas: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  fecha: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  timestamps: false
});

export default Pedido;
