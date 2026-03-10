import Usuario from "../models/Usuario.js";
import Rol from "../models/Rol.js";
import bcrypt from "bcrypt";
import sequelize from "../config/db.js";
import "../models/index.js";

async function createTestUser() {
  try {
    await sequelize.authenticate();
    console.log("Conexión establecida con MySQL");
    
    // Crear un rol de administrador si no existe
    const [rol] = await Rol.findOrCreate({
      where: { nombre_rol: "Administrador" },
      defaults: { nombre_rol: "Administrador" }
    });
    
    console.log("Rol creado/encontrado:", rol.nombre_rol);
    
    // Hash de la contraseña
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash("admin123", salt);
    
    // Crear usuario de prueba
    const [usuario, created] = await Usuario.findOrCreate({
      where: { usuario: "admin" },
      defaults: {
        nombre: "Administrador",
        usuario: "admin",
        contraseña: hash,
        id_rol: rol.id_rol
      }
    });
    
    if (created) {
      console.log("✅ Usuario de prueba creado:");
      console.log("   Usuario: admin");
      console.log("   Contraseña: admin123");
    } else {
      console.log("⚠️ El usuario 'admin' ya existe");
    }
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

createTestUser();
