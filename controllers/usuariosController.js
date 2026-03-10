import Usuario from "../models/Usuario.js";
import Rol from "../models/Rol.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

export const registrarUsuario = async (req, res) => {
  try {
    const { nombre, usuario, contraseña, id_rol } = req.body;
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(contraseña, salt);
    const nuevo = await Usuario.create({
      nombre,
      usuario,
      contraseña: hash,
      id_rol
    });
    res.status(201).json({ id_usuario: nuevo.id_usuario, nombre: nuevo.nombre, usuario: nuevo.usuario });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Error al registrar usuario" });
  }
};

export const login = async (req, res) => {
  try {
    const { usuario, contraseña } = req.body;
    const user = await Usuario.findOne({ where: { usuario } });
    if (!user) return res.status(404).json({ msg: "Usuario no encontrado" });
    const match = await bcrypt.compare(contraseña, user.contraseña);
    if (!match) return res.status(401).json({ msg: "Contraseña incorrecta" });
    const token = jwt.sign({ id_usuario: user.id_usuario }, process.env.JWT_SECRET, { expiresIn: "8h" });
    res.json({ token, usuario: { id: user.id_usuario, nombre: user.nombre, id_rol: user.id_rol } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Error en login" });
  }
};

export const listarUsuarios = async (req, res) => {
  try {
    const usuarios = await Usuario.findAll({
      attributes: { exclude: ['contraseña'] }, // Nunca devolver contraseñas
      include: [{ model: Rol, attributes: ['nombre_rol'] }]
    });
    res.json(usuarios);
  } catch (error) {
    console.error("Error al listar usuarios:", error);
    res.status(500).json({ msg: "Error al listar usuarios" });
  }
};

export const actualizarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, usuario, contraseña, id_rol, activo } = req.body;
    
    // Buscar si existe el usuario
    const user = await Usuario.findByPk(id);
    if (!user) {
      return res.status(404).json({ msg: "Usuario no encontrado" });
    }

    const unPocoDeData = { nombre, usuario, id_rol };
    if (activo !== undefined) unPocoDeData.activo = activo;

    // Si envían contraseña nueva, actualizarla hasheada
    if (contraseña) {
      const salt = await bcrypt.genSalt(10);
      unPocoDeData.contraseña = await bcrypt.hash(contraseña, salt);
    }

    await user.update(unPocoDeData);
    
    // Recargar sin contraseña
    const usuarioActualizado = await Usuario.findByPk(id, {
      attributes: { exclude: ['contraseña'] },
      include: [{ model: Rol, attributes: ['nombre_rol'] }]
    });

    res.json(usuarioActualizado);
  } catch (error) {
    console.error("Error al actualizar usuario:", error);
    // Controlar error de usuario duplicado
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ msg: "El nombre de usuario ya está en uso" });
    }
    res.status(500).json({ msg: "Error al actualizar usuario" });
  }
};

export const eliminarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    
    const user = await Usuario.findByPk(id);
    if (!user) {
      return res.status(404).json({ msg: "Usuario no encontrado" });
    }
    
    // Solo borrado lógico (recomendado) o cambiar a Inactivo, 
    // pero aquí aplicaremos el destro para no acumular basura de pruebas si no tiene foreign keys
    try {
      await user.destroy();
      res.json({ msg: "Usuario eliminado correctamente" });
    } catch (fkError) {
      // Si el usuario tiene ventas/movimientos relacionados (Foreign Key Constraint)
      if (fkError.name === 'SequelizeForeignKeyConstraintError' || fkError.message.includes('foreign key')) {
        // En lugar de borrar, lo desactivamos si la BD lo soportase o avisamos
        return res.status(400).json({ 
          msg: "No se puede eliminar el usuario porque tiene registros asociados (ej: ventas o movimientos).",
          detalle: "Integridad referencial."
        });
      }
      throw fkError;
    }
  } catch (error) {
    console.error("Error al eliminar usuario:", error);
    res.status(500).json({ msg: "Error al eliminar usuario" });
  }
};
