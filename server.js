import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import sequelize from "./config/db.js";
// Importar modelos y asociaciones
import "./models/index.js";

import usuarioRoutes from "./routes/usuarios.js";
import productoRoutes from "./routes/productos.js";
import ventaRoutes from "./routes/ventas.js";
import clienteRoutes from "./routes/clientes.js";
import alertaRoutes from "./routes/alertas.js";
import movimientoRoutes from "./routes/movimientos.js";
import tiendaRoutes from "./routes/tiendas.js";
import estadisticasRoutes from "./routes/estadisticas.js";
import shopRoutes from "./routes/shop.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

try {
  await sequelize.authenticate();
  console.log("Conexión establecida con MySQL");
  await sequelize.sync({ alter: false });
  console.log("Modelos sincronizados con la base de datos");
} catch (error) {
  console.error("Error al conectar con la base de datos:", error.message);
}

app.get("/", (req, res) => {
  res.send("Servidor backend activo y funcionando ");
});

app.use("/api/usuarios", usuarioRoutes);
app.use("/api/productos", productoRoutes);
app.use("/api/ventas", ventaRoutes);
app.use("/api/clientes", clienteRoutes);
app.use("/api/alertas", alertaRoutes);
app.use("/api/movimientos", movimientoRoutes);
app.use("/api/tiendas", tiendaRoutes);
app.use("/api/estadisticas", estadisticasRoutes);
app.use("/api/shop", shopRoutes);

app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});

const getRoutes = (app) => {
  const routes = [];
  app._router?.stack.forEach(middleware => {
    if (middleware.route) {
      // Ruta directa
      routes.push(middleware.route.path);
    } else if (middleware.name === 'router' && middleware.handle.stack) {
      // Rutas dentro de un router (como /api/usuarios)
      middleware.handle.stack.forEach(handler => {
        const routePath = handler.route?.path;
        if (routePath) {
          routes.push(`${middleware.regexp.source.replace('^\\','').replace('\\/?(?=\\/|$)','')}${routePath}`);
        }
      });
    }
  });
  return routes;
};

const activeRoutes = getRoutes(app);
console.log("📋 Rutas activas:");
activeRoutes.forEach(r => console.log(`➡️ ${r}`));
