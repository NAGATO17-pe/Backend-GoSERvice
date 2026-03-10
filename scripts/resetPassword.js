import Usuario from "../models/Usuario.js";
import bcrypt from "bcrypt";
import sequelize from "../config/db.js";
import "../models/index.js";

async function resetPassword() {
  try {
    await sequelize.authenticate();
    console.log("Conexión establecida con MySQL\n");
    
    const usuario = "admin";
    const nuevaPassword = "admin123";
    
    // Hash de la nueva contraseña
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(nuevaPassword, salt);
    
    // Actualizar la contraseña
    const [updated] = await Usuario.update(
      { contraseña: hash },
      { where: { usuario: usuario } }
    );
    
    if (updated) {
      console.log("✅ Contraseña actualizada exitosamente");
      console.log(`   Usuario: ${usuario}`);
      console.log(`   Nueva contraseña: ${nuevaPassword}`);
    } else {
      console.log(`❌ No se encontró el usuario '${usuario}'`);
    }
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

resetPassword();
