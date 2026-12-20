# Validade em Dia - Front-end

Interface do **Validade em Dia**, um sistema simples para pequenos comércios controlarem a validade dos produtos e evitarem perdas.

A página mostra os lotes separados em três colunas (**vencidos**, **vencem em breve** e **em dia**), para o comerciante saber o que precisa vender primeiro.

É uma SPA (Single Page Application) feita só com **HTML, CSS e JavaScript**, sem frameworks.

## Instalação

1. Clone este repositório. Não é preciso instalar nenhuma dependência.
2. Instale e execute a API, que fica em um repositório separado: `validade-em-dia-api`. As instruções estão no README dela.

## Como executar

Com a API em execução em `http://127.0.0.1:5000`, abra o arquivo `index.html` no navegador com dois cliques.

## O que dá para fazer

- **Painel:** ver os lotes por situação, buscar, dar baixa e excluir lotes
- **Produtos:** ver os produtos em cards, consultar os lotes de cada um e excluir
- **Cadastrar:** adicionar produtos e lotes

## Quando cada rota da API é chamada

| Ação na tela | Rota |
|---|---|
| Abrir o Painel | `GET /lotes` e `GET /resumo` |
| Dar baixa em um lote | `PUT /lote` |
| Excluir um lote | `DELETE /lote` |
| Abrir Produtos ou Cadastrar | `GET /produtos` |
| Clicar em "Ver lotes" | `GET /produto` |
| Excluir um produto | `DELETE /produto` |
| Cadastrar um produto | `POST /produto` |
| Cadastrar um lote | `POST /lote` |
| Clicar em "Documentação da API" | `GET /` |

## Estrutura do projeto

```
index.html    estrutura das telas
styles.css    estilos
api.js        chamadas às rotas da API
scripts.js    comportamento da página
```
