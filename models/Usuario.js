import pkg from "sequelize";
const { DataTypes } = pkg;
import sequelize from "../config/db.js";

const Usuario = sequelize.define("usuario",{
    id_usuario:{
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey:true
    },
    nombre:{
        type: DataTypes.STRING,
        allowNull: false
    },
    usuario:{
        type: DataTypes.STRING,
        allowNull:false,
        unique:true
    },
    contraseña:{
        type: DataTypes.STRING,
        allowNull:false
    },
    id_rol:{
        type: DataTypes.INTEGER,
        allowNull: true
    }
},{

    timestamps:false
});

export default Usuario;