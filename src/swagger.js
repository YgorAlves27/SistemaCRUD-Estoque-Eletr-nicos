const exemploEntrada = {
  nome: "Notebook Dell Inspiron 15",
  marca: "Dell",
  categoria: "Notebooks",
  quantidade: 10,
  preco: 3499.9,
  descricao: "Intel Core i5, 16GB RAM, SSD 512GB"
};

const exemploProduto = {
  _id: "665f1c2e8a1b2c3d4e5f6a7b",
  ...exemploEntrada
};

const erro = (descricao, mensagem) => ({
  description: descricao,
  content: {
    "application/json": {
      schema: { $ref: "#/components/schemas/Erro" },
      example: { erro: mensagem }
    }
  }
});

const erroIdInvalido = erro("ID inválido", "ID inválido.");
const erroNaoEncontrado = erro("Produto não encontrado", "Produto não encontrado.");
const erroCampos = erro(
  "Dados inválidos ou campos obrigatórios ausentes",
  "Preencha os campos obrigatórios."
);
const erroServidor = erro("Erro interno do servidor", "Erro interno do servidor.");

const corpoProduto = {
  required: true,
  content: {
    "application/json": {
      schema: { $ref: "#/components/schemas/ProdutoEntrada" },
      example: exemploEntrada
    }
  }
};

module.exports = {
  openapi: "3.0.3",
  info: {
    title: "API - Controle de Estoque de Eletrônicos",
    version: "1.0.0",
    description:
      "API REST para cadastro, consulta, atualização e exclusão de produtos eletrônicos do estoque. Banco de dados: MongoDB Atlas (SistemaCRUD)."
  },
  servers: [{ url: "/", description: "Servidor atual" }],
  tags: [{ name: "Produtos", description: "Operações de CRUD do estoque" }],
  paths: {
    "/api/produtos": {
      post: {
        tags: ["Produtos"],
        summary: "Cadastrar produto (Create)",
        requestBody: corpoProduto,
        responses: {
          201: {
            description: "Produto cadastrado com sucesso",
            content: {
              "application/json": {
                example: {
                  mensagem: "Produto cadastrado com sucesso!",
                  produto: exemploProduto
                }
              }
            }
          },
          400: erroCampos,
          500: erroServidor
        }
      },
      get: {
        tags: ["Produtos"],
        summary: "Listar todos os produtos (Read)",
        responses: {
          200: {
            description: "Lista de produtos (vazia se não houver nenhum)",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Produto" }
                },
                example: [exemploProduto]
              }
            }
          },
          500: erroServidor
        }
      }
    },
    "/api/produtos/{id}": {
      get: {
        tags: ["Produtos"],
        summary: "Buscar produto por ID (Read)",
        parameters: [{ $ref: "#/components/parameters/IdProduto" }],
        responses: {
          200: {
            description: "Produto encontrado",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Produto" },
                example: exemploProduto
              }
            }
          },
          400: erroIdInvalido,
          404: erroNaoEncontrado,
          500: erroServidor
        }
      },
      put: {
        tags: ["Produtos"],
        summary: "Atualizar produto (Update)",
        description:
          "Substitui os dados do produto. Todos os campos obrigatórios devem ser enviados.",
        parameters: [{ $ref: "#/components/parameters/IdProduto" }],
        requestBody: corpoProduto,
        responses: {
          200: {
            description: "Produto atualizado com sucesso",
            content: {
              "application/json": {
                example: {
                  mensagem: "Produto atualizado com sucesso!",
                  produto: { ...exemploProduto, quantidade: 8 }
                }
              }
            }
          },
          400: erroCampos,
          404: erroNaoEncontrado,
          500: erroServidor
        }
      },
      delete: {
        tags: ["Produtos"],
        summary: "Excluir produto (Delete)",
        parameters: [{ $ref: "#/components/parameters/IdProduto" }],
        responses: {
          200: {
            description: "Produto excluído com sucesso",
            content: {
              "application/json": {
                example: { mensagem: "Produto excluído com sucesso!" }
              }
            }
          },
          400: erroIdInvalido,
          404: erroNaoEncontrado,
          500: erroServidor
        }
      }
    }
  },
  components: {
    parameters: {
      IdProduto: {
        name: "id",
        in: "path",
        required: true,
        description: "ID do produto (ObjectId do MongoDB)",
        schema: { type: "string" },
        example: "665f1c2e8a1b2c3d4e5f6a7b"
      }
    },
    schemas: {
      ProdutoEntrada: {
        type: "object",
        required: ["nome", "marca", "categoria", "quantidade", "preco"],
        properties: {
          nome: { type: "string", example: "Notebook Dell Inspiron 15" },
          marca: { type: "string", example: "Dell" },
          categoria: { type: "string", example: "Notebooks" },
          quantidade: { type: "integer", minimum: 0, example: 10 },
          preco: { type: "number", minimum: 0, example: 3499.9 },
          descricao: {
            type: "string",
            description: "Opcional",
            example: "Intel Core i5, 16GB RAM, SSD 512GB"
          }
        }
      },
      Produto: {
        allOf: [
          {
            type: "object",
            properties: {
              _id: { type: "string", example: "665f1c2e8a1b2c3d4e5f6a7b" }
            }
          },
          { $ref: "#/components/schemas/ProdutoEntrada" }
        ]
      },
      Erro: {
        type: "object",
        properties: { erro: { type: "string" } }
      }
    }
  }
};