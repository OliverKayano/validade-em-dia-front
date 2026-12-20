// Comunicação com a API. Cada função chama uma rota do back-end.

const URL_API = 'http://127.0.0.1:5000';

// Faz a requisição e devolve o JSON. Se der errado, lança um erro
// com uma mensagem que pode ser mostrada ao usuário.
async function chamarApi(metodo, rota, dados) {
  const opcoes = { method: metodo };
  if (dados) {
    opcoes.headers = { 'Content-Type': 'application/json' };
    opcoes.body = JSON.stringify(dados);
  }

  let resposta;
  try {
    resposta = await fetch(URL_API + rota, opcoes);
  } catch (erro) {
    throw new Error('Não foi possível acessar a API. Verifique se ela está em execução.');
  }

  if (resposta.status === 422) {
    throw new Error('Confira os campos: algum valor não é válido.');
  }
  const json = await resposta.json();
  if (!resposta.ok) {
    throw new Error(json.mensagem);
  }
  return json;
}

const cadastrarProduto = (produto) => chamarApi('POST', '/produto', produto);
const listarProdutos = () => chamarApi('GET', '/produtos');
const buscarProduto = (id) => chamarApi('GET', `/produto?id=${id}`);
const excluirProduto = (id) => chamarApi('DELETE', `/produto?id=${id}`);

const cadastrarLote = (lote) => chamarApi('POST', '/lote', lote);
const listarLotes = () => chamarApi('GET', '/lotes');
const darBaixaLote = (baixa) => chamarApi('PUT', '/lote', baixa);
const excluirLote = (id) => chamarApi('DELETE', `/lote?id=${id}`);

const obterResumo = () => chamarApi('GET', '/resumo');
