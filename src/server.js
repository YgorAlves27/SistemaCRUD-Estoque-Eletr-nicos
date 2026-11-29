
require("dotenv").config();

const express = require("express");
const { MongoClient, ObjectId } = require("mongodb");
const swaggerSpec = require("./swagger");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 5000;

let client;
let produtos;
let conexaoPromise;

// ==========================================
// CONEXÃO COM O MONGODB
// ==========================================

async function conectarMongoDB() {
    if (produtos) return produtos;

    if (!conexaoPromise) {
        conexaoPromise = (async () => {
            const uri = process.env.MONGODB_URI;

            if (!uri) {
                throw new Error("MONGODB_URI não configurada.");
            }

            client = new MongoClient(uri);

            await client.connect();

            const database = client.db("SistemaCRUD");
            produtos = database.collection("EstoqueEletrônicos");

            console.log("MongoDB conectado com sucesso!");

            return produtos;
        })().catch(async (error) => {
            conexaoPromise = null;

            if (client) {
                await client.close().catch(() => {});
                client = null;
            }

            throw error;
        });
    }

    return conexaoPromise;
}

// Garantir conexão antes das rotas da API
app.use("/api", async (req, res, next) => {
    try {
        await conectarMongoDB();
        next();
    } catch (error) {
        next(error);
    }
});

// ==========================================
// ROTA INICIAL
// ==========================================

app.get("/", (req, res) => {
    res.status(200).json({
        mensagem: "API do Sistema de Controle de Estoque funcionando!"
    });
});

// ==========================================
// DOCUMENTAÇÃO SWAGGER
// ==========================================

app.get("/docs.json", (req, res) => {
    res.json(swaggerSpec);
});

app.get("/docs", (req, res) => {
    res.send(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Documentação - API de Estoque</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css">
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    SwaggerUIBundle({ url: "/docs.json", dom_id: "#swagger-ui" });
  </script>
</body>
</html>`);
});

// ==========================================
// CREATE - CADASTRAR PRODUTO
// ==========================================

app.post("/api/produtos", async (req, res, next) => {
    try {
        const {
            nome,
            marca,
            categoria,
            quantidade,
            preco,
            descricao
        } = req.body;

        if (
            !nome ||
            !marca ||
            !categoria ||
            quantidade === undefined ||
            preco === undefined
        ) {
            return res.status(400).json({
                erro: "Preencha os campos obrigatórios."
            });
        }

        if (
            !Number.isInteger(quantidade) ||
            quantidade < 0 ||
            typeof preco !== "number" ||
            !Number.isFinite(preco) ||
            preco < 0
        ) {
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

// ==========================================
// READ - LISTAR PRODUTOS
// ==========================================

app.get("/api/produtos", async (req, res, next) => {
    try {
        const lista = await produtos.find({}).toArray();

        res.status(200).json(lista);

    } catch (error) {
        next(error);
    }
});

// ==========================================
// READ - BUSCAR PRODUTO POR ID
// ==========================================

app.get("/api/produtos/:id", async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({
                erro: "ID inválido."
            });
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

// ==========================================
// UPDATE - ATUALIZAR PRODUTO
// ==========================================

app.put("/api/produtos/:id", async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({
                erro: "ID inválido."
            });
        }

        const {
            nome,
            marca,
            categoria,
            quantidade,
            preco,
            descricao
        } = req.body;

        if (
            !nome ||
            !marca ||
            !categoria ||
            quantidade === undefined ||
            preco === undefined
        ) {
            return res.status(400).json({
                erro: "Preencha os campos obrigatórios."
            });
        }

        if (
            !Number.isInteger(quantidade) ||
            quantidade < 0 ||
            typeof preco !== "number" ||
            !Number.isFinite(preco) ||
            preco < 0
        ) {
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

// ==========================================
// DELETE - EXCLUIR PRODUTO
// ==========================================

app.delete("/api/produtos/:id", async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({
                erro: "ID inválido."
            });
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

// ==========================================
// ROTA INEXISTENTE
// ==========================================

app.use((req, res) => {
    res.status(404).json({
        erro: "Rota não encontrada."
    });
});

// ==========================================
// TRATAMENTO DE ERROS
// ==========================================

app.use((error, req, res, next) => {
    console.error(error);

    res.status(500).json({
        erro: "Erro interno do servidor."
    });
});

// ==========================================
// EXPORTAÇÃO PARA O VERCEL
// ==========================================

module.exports = app;

// Execução local pelo Node.js
if (require.main === module) {
    conectarMongoDB()
        .then(() => {
            app.listen(PORT, () => {
                console.log(
                    `Servidor rodando em http://localhost:${PORT}`
                );
            });
        })
        .catch((error) => {
            console.error("Erro ao conectar:", error.message);
            process.exit(1);
        });
}
