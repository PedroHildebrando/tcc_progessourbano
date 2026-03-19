const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const app = express();
const porta = 3000;

// Importante: Certifique-se que o arquivo db.js existe e exporta o pool
const pool = require('./db.js');

app.use(cors());
app.use(express.json());

// ROTA DE CADASTRO (POST)
app.post('/cadastrarusuarios', async (req, res) => {
    try {
        const { nome_usuario, email_usuario, telefone_usuario, cep_usuario, senha_usuario, confirmar_senha } = req.body;
        
        const [resultado] = await pool.query(
            `INSERT INTO cadastro (nome_usuario, email_usuario, telefone_usuario, cep_usuario, senha_usuario, confirmar_senha) VALUES (?,?,?,?,?,?)`,
            [nome_usuario, email_usuario, telefone_usuario, cep_usuario, senha_usuario, confirmar_senha]
        );
        res.status(201).json({ mensagem: "Usuário cadastrado!", id: resultado.insertId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ erro: "Erro ao salvar no banco de dados" });
    }
});

// ROTA DE LOGIN (POST - Mais seguro que GET para senhas)
app.post('/login', async (req, res) => {
    try {
        const { email, senha } = req.body;
        const [usuarios] = await pool.query(
            `SELECT * FROM cadastro WHERE email_usuario = ? AND senha_usuario = ?`,
            [email, senha]
        );

        if (usuarios.length > 0) {
            res.json({ status: "sucesso", usuario: usuarios[0] });
        } else {
            res.status(401).json({ status: "erro", mensagem: "E-mail ou senha incorretos" });
        }
    } catch (error) {
        res.status(500).json({ erro: "Erro no servidor" });
    }
});

app.listen(porta, () => {
    console.log(`🚀 Servidor rodando em http://localhost:${porta}`);
});