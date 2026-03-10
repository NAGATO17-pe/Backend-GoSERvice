import MovimientoInventario from "../models/MovimientoInventario.js";
import Producto from "../models/Productos.js";
import sequelize from "../config/db.js";
import "../models/index.js";

async function createIngresoMovimientos() {
  try {
    await sequelize.authenticate();
    console.log("Conexión establecida con MySQL\n");
    
    // Obtener algunos productos
    const productos = await Producto.findAll({ limit: 3 });
    
    if (productos.length === 0) {
      console.log("❌ No hay productos en la base de datos");
      process.exit(1);
    }
    
    console.log(`📦 Creando movimientos de INGRESO para ${productos.length} productos...\n`);
    
    for (const prod of productos) {
      const cantidad = Math.floor(Math.random() * 50) + 10; // Entre 10 y 60 unidades
      const stockAnterior = prod.stock || 0; // Si es null, usar 0
      const stockNuevo = stockAnterior + cantidad;
      
      const movimiento = await MovimientoInventario.create({
        id_producto: prod.id_producto,
        tipo_movimiento: 'INGRESO',
        motivo: 'COMPRA',
        cantidad: cantidad,
        stock_anterior: stockAnterior,
        stock_nuevo: stockNuevo,
        observaciones: `Compra de stock inicial - ${new Date().toLocaleDateString()}`
      });
      
      // Actualizar el stock del producto
      await Producto.update(
        { stock: stockNuevo },
        { where: { id_producto: prod.id_producto } }
      );
      
      console.log(`✅ Ingreso creado para: ${prod.nombre}`);
      console.log(`   Cantidad: +${cantidad}`);
      console.log(`   Stock anterior: ${stockAnterior}`);
      console.log(`   Stock nuevo: ${stockNuevo}\n`);
    }
    
    console.log("✅ Movimientos de ingreso creados exitosamente");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

createIngresoMovimientos();
