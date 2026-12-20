
let lotes = [];
let loteDaBaixa = null;

const pegar = (id) => document.getElementById(id);

// ---------------------------- Utilidades ----------------------------

// Cria um elemento HTML. Usa textContent para que um nome digitado
// pelo usuário nunca seja interpretado como código HTML.
function criar(tag, classe, texto) {
  const elemento = document.createElement(tag);
  if (classe) elemento.className = classe;
  if (texto) elemento.textContent = texto;
  return elemento;
}

function criarBotao(texto, classe, aoClicar) {
  const botao = criar('button', classe, texto);
  botao.type = 'button';
  botao.addEventListener('click', aoClicar);
  return botao;
}

function formatarReais(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// Troca 2027-01-15 por 15/01/2027
function formatarData(data) {
  return data.split('-').reverse().join('/');
}

function plural(numero, singular, plural) {
  return `${numero} ${numero === 1 ? singular : plural}`;
}

function textoPrazo(dias) {
  if (dias === 0) return 'Vence hoje';
  if (dias === 1) return 'Vence amanhã';
  if (dias === -1) return 'Venceu ontem';
  if (dias < 0) return `Venceu há ${-dias} dias`;
  return `Vence em ${dias} dias`;
}

let tempoAviso;
function mostrarAviso(texto, ehErro = false) {
  const aviso = pegar('aviso');
  aviso.textContent = texto;
  aviso.classList.toggle('aviso-erro', ehErro);
  aviso.hidden = false;
  clearTimeout(tempoAviso);
  tempoAviso = setTimeout(() => { aviso.hidden = true; }, 5000);
}

// Executa uma ação e mostra na tela qualquer erro que acontecer
async function tentar(acao) {
  try {
    await acao();
  } catch (erro) {
    mostrarAviso(erro.message, true);
  }
}

// ------------------------------ Painel ------------------------------

function criarCartaoLote(lote) {
  const cartao = criar('article', 'cartao');
  cartao.append(
    criar('strong', 'prazo', textoPrazo(lote.dias_restantes)),
    criar('h4', '', lote.produto),
    criar('p', '', `${plural(lote.quantidade, 'unidade', 'unidades')} · ${lote.categoria}`),
    criar('p', '', `Validade: ${formatarData(lote.data_validade)}`)
  );

  const acoes = criar('div', 'acoes');
  acoes.append(
    criarBotao('Dar baixa', 'botao', () => abrirBaixa(lote)),
    criarBotao('Excluir', 'botao-simples', () => confirmarExclusaoLote(lote))
  );
  cartao.append(acoes);
  return cartao;
}

function desenharPainel() {
  const busca = pegar('busca').value.trim().toLowerCase();
  const encontrados = lotes.filter((lote) =>
    `${lote.produto} ${lote.categoria}`.toLowerCase().includes(busca));

  for (const situacao of ['vencido', 'a_vencer', 'em_dia']) {
    const daColuna = encontrados.filter((lote) => lote.situacao === situacao);
    const lista = pegar(`lista-${situacao}`);
    lista.replaceChildren(...daColuna.map(criarCartaoLote));
    if (daColuna.length === 0) {
      lista.append(criar('p', 'vazio', 'Nenhum lote aqui.'));
    }
  }
}

async function carregarPainel() {
  const [dados, resumo] = await Promise.all([listarLotes(), obterResumo()]);
  lotes = dados.lotes;
  desenharPainel();

  pegar('total-vencido').textContent = resumo.lotes_vencidos;
  pegar('total-a_vencer').textContent = resumo.lotes_a_vencer;
  pegar('total-em_dia').textContent = resumo.lotes_em_dia;
  pegar('resumo-valores').textContent =
    `${formatarReais(resumo.valor_a_vencer)} em mercadoria perto de vencer e ` +
    `${formatarReais(resumo.valor_vencido)} já vencidos, a preço de custo.`;
}

function abrirBaixa(lote) {
  loteDaBaixa = lote;
  const formulario = pegar('form-baixa');
  formulario.reset();
  formulario.quantidade.max = lote.quantidade;
  pegar('erro-baixa').textContent = '';
  pegar('texto-baixa').textContent =
    `${lote.produto}: ${plural(lote.quantidade, 'unidade', 'unidades')} no lote.`;
  pegar('janela-baixa').showModal();
}

function confirmarExclusaoLote(lote) {
  if (!confirm(`Excluir este lote de ${lote.produto}?`)) return;
  tentar(async () => {
    const resposta = await excluirLote(lote.id);
    await carregarPainel();
    mostrarAviso(resposta.mensagem);
  });
}

// ----------------------------- Produtos -----------------------------

function criarCartaoProduto(produto) {
  const cartao = criar('article', 'cartao');
  cartao.append(
    criar('span', 'etiqueta', produto.categoria),
    criar('h4', '', produto.nome),
    criar('p', '', `${plural(produto.total_unidades, 'unidade', 'unidades')} em ` +
      plural(produto.total_lotes, 'lote', 'lotes')),
    criar('p', '', `Avisa ${plural(produto.dias_aviso, 'dia', 'dias')} antes`)
  );

  const acoes = criar('div', 'acoes');
  acoes.append(
    criarBotao('Ver lotes', 'botao', () => abrirProduto(produto.id)),
    criarBotao('Excluir', 'botao-simples', () => confirmarExclusaoProduto(produto))
  );
  cartao.append(acoes);
  return cartao;
}

async function carregarProdutos() {
  const { produtos } = await listarProdutos();
  const lista = pegar('lista-produtos');
  lista.replaceChildren(...produtos.map(criarCartaoProduto));
  if (produtos.length === 0) {
    lista.append(criar('p', 'vazio', 'Nenhum produto ainda. Comece pela tela Cadastrar.'));
  }
}

function abrirProduto(id) {
  tentar(async () => {
    const produto = await buscarProduto(id);
    pegar('detalhe-nome').textContent = produto.nome;
    pegar('detalhe-info').textContent =
      `${produto.categoria} · ${plural(produto.total_unidades, 'unidade', 'unidades')} no total`;

    const itens = produto.lotes.map((lote) => criar('li', lote.situacao,
      `${formatarData(lote.data_validade)} · ` +
      `${plural(lote.quantidade, 'unidade', 'unidades')} · ` +
      textoPrazo(lote.dias_restantes)));
    if (itens.length === 0) itens.push(criar('li', '', 'Sem lotes cadastrados.'));
    pegar('detalhe-lotes').replaceChildren(...itens);
    pegar('janela-produto').showModal();
  });
}

function confirmarExclusaoProduto(produto) {
  if (!confirm(`Excluir ${produto.nome} e todos os seus lotes?`)) return;
  tentar(async () => {
    const resposta = await excluirProduto(produto.id);
    await carregarProdutos();
    mostrarAviso(resposta.mensagem);
  });
}

// ----------------------------- Cadastro -----------------------------

// Preenche a lista de produtos do formulário de lote
async function carregarCadastro(idSelecionado) {
  const { produtos } = await listarProdutos();
  const opcoes = produtos.map((produto) => new Option(produto.nome, produto.id));
  if (opcoes.length === 0) {
    opcoes.push(new Option('Cadastre um produto primeiro', ''));
  }
  const select = pegar('select-produto');
  select.replaceChildren(...opcoes);
  if (idSelecionado) select.value = idSelecionado;
}

pegar('form-produto').addEventListener('submit', (evento) => {
  evento.preventDefault();
  const formulario = evento.target;
  tentar(async () => {
    const produto = await cadastrarProduto({
      nome: formulario.nome.value,
      categoria: formulario.categoria.value,
      dias_aviso: Number(formulario.dias_aviso.value),
    });
    formulario.reset();
    await carregarCadastro(produto.id);
    mostrarAviso(`${produto.nome} cadastrado. Agora adicione um lote.`);
  });
});

pegar('form-lote').addEventListener('submit', (evento) => {
  evento.preventDefault();
  const formulario = evento.target;
  tentar(async () => {
    const lote = await cadastrarLote({
      produto_id: Number(formulario.produto_id.value),
      quantidade: Number(formulario.quantidade.value),
      preco_custo: Number(formulario.preco_custo.value),
      data_validade: formulario.data_validade.value,
    });
    formulario.reset();
    mostrarAviso(`Lote de ${lote.produto} cadastrado. ${textoPrazo(lote.dias_restantes)}.`);
  });
});

pegar('form-baixa').addEventListener('submit', async (evento) => {
  evento.preventDefault();
  try {
    const resposta = await darBaixaLote({
      id: loteDaBaixa.id,
      quantidade: Number(evento.target.quantidade.value),
    });
    pegar('janela-baixa').close();
    mostrarAviso(resposta.mensagem);
    tentar(carregarPainel);
  } catch (erro) {
    pegar('erro-baixa').textContent = erro.message;
  }
});

// ---------------------------- Navegação -----------------------------

const carregarTela = {
  painel: carregarPainel,
  produtos: carregarProdutos,
  cadastro: () => carregarCadastro(),
};

function abrirTela(nome) {
  document.querySelectorAll('.tela').forEach((tela) => {
    tela.hidden = tela.id !== `tela-${nome}`;
  });
  document.querySelectorAll('.menu-item').forEach((botao) => {
    botao.classList.toggle('ativo', botao.dataset.tela === nome);
  });
  tentar(carregarTela[nome]);
}

document.querySelectorAll('.menu-item').forEach((botao) => {
  botao.addEventListener('click', () => abrirTela(botao.dataset.tela));
});

document.querySelectorAll('[data-fechar]').forEach((botao) => {
  botao.addEventListener('click', () => botao.closest('dialog').close());
});

pegar('busca').addEventListener('input', desenharPainel);

abrirTela('painel');
