const express = require('express');
const cors = require('cors');
require('dotenv').config();
const supabase = require('./config/db');

const app = express();
const PORT = process.env.PORT || 4000;

// Middlewares
app.use(cors());
app.use(express.json());

// Helper: Mapear nombres de la BD a nombres del frontend
function mapRow(row) {
  return {
    id: row.identificacion || row.id,
    nombre: row.nombre,
    carnet: row.carnet,
    email: row['correo electr'] || row.email,
    carrera: row.carrera,
    semestre: row.semestre,
    estado: row.estado
  };
}

// ==================== RUTAS API ====================

// GET /api/estudiantes - Obtener todos (con paginación y búsqueda)
app.get('/api/estudiantes', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const search = req.query.search || '';
    const offset = (page - 1) * limit;

    let query = supabase
      .from('estudiantes')
      .select('*', { count: 'exact' });

    if (search.trim()) {
      query = query.or(
        `nombre.ilike.%${search.trim()}%,carnet.ilike.%${search.trim()}%,correo electr.ilike.%${search.trim()}%`
      );
    }

    query = query
      .order('identificacion', { ascending: true })
      .range(offset, offset + limit - 1);

    const { data, error, count } = await query;

    if (error) {
      console.error('Error Supabase GET:', error);
      return res.status(500).json({ error: 'Error al obtener los estudiantes' });
    }

    res.json({
      data: (data || []).map(mapRow),
      total: count || 0,
      page,
      limit
    });
  } catch (error) {
    console.error('Error al obtener estudiantes:', error);
    res.status(500).json({ error: 'Error al obtener los estudiantes' });
  }
});

// GET /api/estudiantes/:id - Obtener un estudiante por ID
app.get('/api/estudiantes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('estudiantes')
      .select('*')
      .eq('identificacion', id)
      .single();

    if (error || !data) {
      return res.status(404).json({ error: 'Estudiante no encontrado' });
    }

    res.json(mapRow(data));
  } catch (error) {
    console.error('Error al obtener estudiante:', error);
    res.status(500).json({ error: 'Error al obtener el estudiante' });
  }
});

// POST /api/estudiantes - Crear un nuevo estudiante
app.post('/api/estudiantes', async (req, res) => {
  try {
    const { nombre, carnet, email, carrera, semestre, estado } = req.body;

    // Validaciones
    if (!nombre || nombre.length < 3) {
      return res.status(400).json({ error: 'El nombre es requerido y debe tener al menos 3 caracteres' });
    }
    if (!carnet) {
      return res.status(400).json({ error: 'El carné es requerido' });
    }
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'El email es requerido y debe ser válido' });
    }
    if (!carrera) {
      return res.status(400).json({ error: 'La carrera es requerida' });
    }
    if (!semestre || semestre < 1 || semestre > 12) {
      return res.status(400).json({ error: 'El semestre debe estar entre 1 y 12' });
    }

    const { data, error } = await supabase
      .from('estudiantes')
      .insert({
        nombre,
        carnet,
        'correo electr': email,
        carrera,
        semestre,
        estado: estado || 'Activo'
      })
      .select()
      .single();

    if (error) {
      console.error('Error Supabase INSERT:', error);
      if (error.code === '23505') {
        return res.status(400).json({ error: 'Ya existe un estudiante con ese carné' });
      }
      return res.status(500).json({ error: 'Error al crear el estudiante' });
    }

    res.status(201).json(mapRow(data));
  } catch (error) {
    console.error('Error al crear estudiante:', error);
    res.status(500).json({ error: 'Error al crear el estudiante' });
  }
});

// PUT /api/estudiantes/:id - Actualizar un estudiante
app.put('/api/estudiantes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, carnet, email, carrera, semestre, estado } = req.body;

    // Validaciones
    if (!nombre || nombre.length < 3) {
      return res.status(400).json({ error: 'El nombre es requerido y debe tener al menos 3 caracteres' });
    }
    if (!carnet) {
      return res.status(400).json({ error: 'El carné es requerido' });
    }
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'El email es requerido y debe ser válido' });
    }
    if (!carrera) {
      return res.status(400).json({ error: 'La carrera es requerida' });
    }
    if (!semestre || semestre < 1 || semestre > 12) {
      return res.status(400).json({ error: 'El semestre debe estar entre 1 y 12' });
    }

    const { data, error } = await supabase
      .from('estudiantes')
      .update({
        nombre,
        carnet,
        'correo electr': email,
        carrera,
        semestre,
        estado
      })
      .eq('identificacion', id)
      .select()
      .single();

    if (error) {
      console.error('Error Supabase UPDATE:', error);
      if (error.code === '23505') {
        return res.status(400).json({ error: 'Ya existe un estudiante con ese carné' });
      }
      return res.status(500).json({ error: 'Error al actualizar el estudiante' });
    }

    if (!data) {
      return res.status(404).json({ error: 'Estudiante no encontrado' });
    }

    res.json(mapRow(data));
  } catch (error) {
    console.error('Error al actualizar estudiante:', error);
    res.status(500).json({ error: 'Error al actualizar el estudiante' });
  }
});

// DELETE /api/estudiantes/:id - Eliminar un estudiante
app.delete('/api/estudiantes/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('estudiantes')
      .delete()
      .eq('identificacion', id)
      .select();

    if (error) {
      console.error('Error Supabase DELETE:', error);
      return res.status(500).json({ error: 'Error al eliminar el estudiante' });
    }

    if (!data || data.length === 0) {
      return res.status(404).json({ error: 'Estudiante no encontrado' });
    }

    res.json({ message: 'Estudiante eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar estudiante:', error);
    res.status(500).json({ error: 'Error al eliminar el estudiante' });
  }
});

// ==================== INICIAR SERVIDOR ====================
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
  console.log(`API disponible en http://localhost:${PORT}/api/estudiantes`);
});
