import Usuario from "../models/Usuario.js";
import Rol from "../models/Rol.js";
import sequelize from "../config/db.js";
import "../models/index.js";

async function listUsers() {
  try {
    await sequelize.authenticate();
    console.log("Conexión establecida con MySQL\n");
    
    const usuarios = await Usuario.findAll({
      include: [{ model: Rol, attributes: ['nombre_rol'] }]
    });
    
    if (usuarios.length === 0) {
      console.log("❌ No hay usuarios en la base de datos");
    } else {
      console.log("✅ Usuarios en la base de datos:");
      console.log("=".repeat(50));
      usuarios.forEach(u => {
        console.log(`ID: ${u.id_usuario}`);
        console.log(`Nombre: ${u.nombre}`);
        console.log(`Usuario: ${u.usuario}`);
        console.log(`Rol: ${u.Rol?.nombre_rol || 'N/A'}`);
        console.log("-".repeat(50));
      });
    }
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

listUsers();
