import MovimientoInventario from "../models/MovimientoInventario.js";
import Producto from "../models/Productos.js";
import sequelize from "../config/db.js";
import "../models/index.js";

async function checkMovimientos() {
  try {
    await sequelize.authenticate();
    console.log("Conexión establecida con MySQL\n");
    
    const movimientos = await MovimientoInventario.findAll({
      include: [
        { model: Producto, attributes: ['nombre'], required: false }
      ],
      order: [['fecha', 'DESC']]
    });
    
    console.log(`Total de movimientos: ${movimientos.length}\n`);
    
    // Agrupar por tipo
    const porTipo = {
      INGRESO: [],
      EGRESO: []
    };
    
    movimientos.forEach(m => {
      porTipo[m.tipo_movimiento].push(m);
    });
    
    console.log(`✅ INGRESOS: ${porTipo.INGRESO.length}`);
    porTipo.INGRESO.forEach(m => {
      console.log(`   - ${m.producto?.nombre || 'N/A'} | Cantidad: ${m.cantidad} | Motivo: ${m.motivo} | Fecha: ${m.fecha}`);
    });
    
    console.log(`\n❌ EGRESOS: ${porTipo.EGRESO.length}`);
    porTipo.EGRESO.forEach(m => {
      console.log(`   - ${m.producto?.nombre || 'N/A'} | Cantidad: ${m.cantidad} | Motivo: ${m.motivo} | Fecha: ${m.fecha}`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

checkMovimientos();
