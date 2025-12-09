 // index.js
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public')); // serve arquivos da pasta public

// CONFIGURE AQUI suas credenciais MySQL
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'Qwertvito.20',
  database: 'enquete_db'
});


// Rota GET: retorna todas as opções e seus votos
app.get('/votes', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, opcao_nome, total_votos FROM tbl_votos ORDER BY id');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao buscar votos' });
  }
});

// Rota POST: registra um voto { "opcao": "JavaScript" }
app.post('/vote', async (req, res) => {
  const { opcao } = req.body;
  if (!opcao) return res.status(400).json({ error: 'Campo "opcao" obrigatório' });

  try {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [result] = await conn.query(
        'UPDATE tbl_votos SET total_votos = total_votos + 1 WHERE opcao_nome = ?',
        [opcao]
      );
      if (result.affectedRows === 0) {
        // opção não existe
        await conn.rollback();
        return res.status(404).json({ error: 'Opção não encontrada' });
      }
      await conn.commit();

      // Retorna os votos atualizados
      const [rows] = await pool.query('SELECT id, opcao_nome, total_votos FROM tbl_votos ORDER BY id');
      res.json(rows);
    } finally {
      conn.release();
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao registrar voto' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});

