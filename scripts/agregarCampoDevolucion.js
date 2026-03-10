import sequelize from "../config/db.js";
import { QueryTypes } from "sequelize";

async function agregarCampoDevolucion() {
  try {
    console.log("Verificando si la columna cantidad_devuelta existe...");
    
    // Verificar si la columna ya existe
    const [columns] = await sequelize.query(
      `SHOW COLUMNS FROM detalle_venta LIKE 'cantidad_devuelta'`,
      { type: QueryTypes.SELECT }
    );
    
    if (columns) {
      console.log("✅ La columna cantidad_devuelta ya existe.");
      return;
    }
    
    console.log("Agregando columna cantidad_devuelta a detalle_venta...");
    
    await sequelize.query(`
      ALTER TABLE detalle_venta 
      ADD COLUMN cantidad_devuelta INT NOT NULL DEFAULT 0 
      COMMENT 'Cantidad devuelta de este producto' 
      AFTER cantidad
    `);
    
    console.log("✅ Columna cantidad_devuelta agregada exitosamente.");
    console.log("✅ Todas las devoluciones anteriores quedarán con cantidad_devuelta = 0");
    
  } catch (error) {
    console.error("❌ Error al agregar columna:", error.message);
  } finally {
    await sequelize.close();
  }
}

agregarCampoDevolucion();
