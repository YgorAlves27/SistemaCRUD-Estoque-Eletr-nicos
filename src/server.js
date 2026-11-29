
require("dotenv").config();

const express = require("express");
const { MongoClient, ObjectId } = require("mongodb");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const client = new MongoClient(process.env.MONGODB_URI);

let produtos;

// Conexão com o MongoDB
async function iniciarServidor() {
    try {
        await client.connect();

        const database = client.db("SistemaCRUD");
        produtos = database.collection("EstoqueEletrônicos");

        console.log("MongoDB conectado com sucesso!");

        app.listen(PORT, () => {
            console.log(`Servidor rodando em http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("Erro ao conectar:", error.message);
        process.exit(1);
    }
}

// Rota inicial
app.get("/", (req, res) => {
    res.status(200).json({
        mensagem: "API do Sistema de Controle de Estoque funcionando!"
    });
});

// CREATE - Cadastrar produto
app.post("/api/produtos", async (req, res, next) => {
    try {
        const { nome, marca, categoria, quantidade, preco, descricao } = req.body;

        if (!nome || !marca || !categoria ||
            quantidade === undefined || preco === undefined) {
            return res.status(400).json({
                erro: "Preencha os campos obrigatórios."
            });
        }

        if (!Number.isInteger(quantidade) || quantidade < 0 ||
            typeof preco !== "number" || !Number.isFinite(preco) || preco < 0) {
            return res.status(400).json({
                erro: "Quantidade e preço devem ser valores válidos."
            });
        }

        const novoProduto = {
            nome,
            marca,
            categoria,
            quantidade,
            preco,
            descricao: descricao || ""
        };

        const resultado = await produtos.insertOne(novoProduto);

        res.status(201).json({
            mensagem: "Produto cadastrado com sucesso!",
            produto: {
                _id: resultado.insertedId,
                ...novoProduto
            }
        });

    } catch (error) {
        next(error);
    }
});

// READ - Listar produtos
app.get("/api/produtos", async (req, res, next) => {
    try {
        const lista = await produtos.find({}).toArray();
        res.status(200).json(lista);
    } catch (error) {
        next(error);
    }
});

// READ - Buscar produto por ID
app.get("/api/produtos/:id", async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({ erro: "ID inválido." });
        }

        const produto = await produtos.findOne({
            _id: new ObjectId(id)
        });

        if (!produto) {
            return res.status(404).json({
                erro: "Produto não encontrado."
            });
        }

        res.status(200).json(produto);

    } catch (error) {
        next(error);
    }
});

// UPDATE - Atualizar produto
app.put("/api/produtos/:id", async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({ erro: "ID inválido." });
        }

        const { nome, marca, categoria, quantidade, preco, descricao } = req.body;

        if (!nome || !marca || !categoria ||
            quantidade === undefined || preco === undefined) {
            return res.status(400).json({
                erro: "Preencha os campos obrigatórios."
            });
        }

        if (!Number.isInteger(quantidade) || quantidade < 0 ||
            typeof preco !== "number" || !Number.isFinite(preco) || preco < 0) {
            return res.status(400).json({
                erro: "Quantidade e preço devem ser valores válidos."
            });
        }

        const dadosAtualizados = {
            nome,
            marca,
            categoria,
            quantidade,
            preco,
            descricao: descricao || ""
        };

        const resultado = await produtos.updateOne(
            { _id: new ObjectId(id) },
            { $set: dadosAtualizados }
        );

        if (resultado.matchedCount === 0) {
            return res.status(404).json({
                erro: "Produto não encontrado."
            });
        }

        const produtoAtualizado = await produtos.findOne({
            _id: new ObjectId(id)
        });

        res.status(200).json({
            mensagem: "Produto atualizado com sucesso!",
            produto: produtoAtualizado
        });

    } catch (error) {
        next(error);
    }
});

// DELETE - Excluir produto
app.delete("/api/produtos/:id", async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({ erro: "ID inválido." });
        }

        const resultado = await produtos.deleteOne({
            _id: new ObjectId(id)
        });

        if (resultado.deletedCount === 0) {
            return res.status(404).json({
                erro: "Produto não encontrado."
            });
        }

        res.status(200).json({
            mensagem: "Produto excluído com sucesso!"
        });

    } catch (error) {
        next(error);
    }
});

// Rota inexistente
app.use((req, res) => {
    res.status(404).json({
        erro: "Rota não encontrada."
    });
});

// Tratamento de erros
app.use((error, req, res, next) => {
    console.error(error);

    res.status(500).json({
        erro: "Erro interno do servidor."
    });
});

iniciarServidor();
