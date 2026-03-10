import pkg from "sequelize";
const { DataTypes } = pkg;
import sequelize from "../config/db.js";
const Rol = sequelize.define("roles",{
    id_rol:{
        type:DataTypes.INTEGER,
        autoIncrement:true,
        primaryKey:true
    },
    nombre_rol:{
        type: DataTypes.STRING,
        allowNull: false
    }
},
{
        timestamps:false
    
});

export default Rol;