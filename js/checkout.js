const FRETE = {
    padrao: { nome: 'Padrão (5 a 8 dias úteis)', valor: 29.9, gratisAcima: 1500 },
    expresso: { nome: 'Expresso (1 a 2 dias úteis)', valor: 59.9, gratisAcima: Infinity }
};
const NOMES_PAGAMENTO = { cartao: 'Cartão de crédito', pix: 'Pix', boleto: 'Boleto bancário' };
const PEDIDO_KEY = 'nomeloja_ultimo_pedido';

document.addEventListener('DOMContentLoaded', () => {
    const itens = Carrinho.itens();
    if (itens.length === 0) {
        window.location.replace('carrinho.html');
        return;
    }

    const subtotal = Carrinho.subtotal();
    const dados = { cliente: {}, entrega: { frete: 'padrao' }, pagamento: {} };
    let etapaAtual = 1;

    const calcularFrete = (tipo) => (subtotal >= FRETE[tipo].gratisAcima ? 0 : FRETE[tipo].valor);
    const textoFrete = (v) => (v === 0 ? 'Grátis' : formatarPreco(v));
    const totalPedido = () => subtotal + calcularFrete(dados.entrega.frete);
    const dadosDoForm = (form) => Object.fromEntries(new FormData(form).entries());

    // ---------- Resumo lateral ----------
    document.getElementById('resumo-itens').innerHTML = itens.map(i =>
        `<li><span>${i.quantidade}× ${i.nome}</span> <span>${formatarPreco(i.preco * i.quantidade)}</span></li>`).join('');
    document.getElementById('resumo-subtotal').textContent = formatarPreco(subtotal);

    ['padrao', 'expresso'].forEach(tipo => {
        document.getElementById(`frete-${tipo}-label`).textContent =
            `${FRETE[tipo].nome} — ${textoFrete(calcularFrete(tipo))}`;
    });

    function atualizarResumo() {
        // O frete só aparece no resumo depois que o usuário passou pela etapa de entrega.
        document.getElementById('resumo-frete').textContent =
            etapaAtual >= 3 ? textoFrete(calcularFrete(dados.entrega.frete)) : '—';
        document.getElementById('resumo-total').textContent =
            formatarPreco(etapaAtual >= 3 ? totalPedido() : subtotal);
    }

    // ---------- Navegação entre etapas ----------
    function irParaEtapa(n) {
        etapaAtual = n;
        document.querySelectorAll('.checkout-etapa').forEach(f => { f.hidden = Number(f.dataset.step) !== n; });
        document.querySelectorAll('#checkout-steps li').forEach(li => {
            const s = Number(li.dataset.step);
            li.classList.toggle('atual', s === n);
            li.classList.toggle('concluida', s < n);
        });
        if (n === 4) montarRevisao();
        atualizarResumo();
        document.getElementById(`etapa-${n}`).querySelector('input, button')?.focus();

    }

    function montarRevisao() {
        const { cliente, entrega, pagamento } = dados;
        document.getElementById('revisao-dados').innerHTML = `
            <h3>Cliente</h3>
            <p>${cliente.nome}<br>${cliente.email}<br>CPF ${cliente.cpf} · ${cliente.telefone}</p>
            <h3>Entrega</h3>
            <p>${entrega.endereco}, ${entrega.numero} — ${entrega.cidade}/${entrega.uf.toUpperCase()}<br>CEP ${entrega.cep}<br>
            ${FRETE[entrega.frete].nome} — ${textoFrete(calcularFrete(entrega.frete))}</p>
            <h3>Pagamento</h3>
            <p>${NOMES_PAGAMENTO[pagamento.tipo]}</p>
            <h3>Total</h3>
            <p><strong>${formatarPreco(totalPedido())}</strong></p>`;
    }

    // ---------- Etapa 1: identificação ----------
    document.getElementById('etapa-1').addEventListener('submit', (e) => {
        e.preventDefault();
        dados.cliente = dadosDoForm(e.target);
        irParaEtapa(2);
    });

    // ---------- Etapa 2: entrega ----------
    document.getElementById('etapa-2').addEventListener('submit', (e) => {
        e.preventDefault();
        dados.entrega = dadosDoForm(e.target);
        irParaEtapa(3);
    });

    // ---------- Etapa 3: pagamento ----------
    const camposCartao = document.getElementById('campos-cartao');
    const inputsCartao = camposCartao.querySelectorAll('input');
    inputsCartao.forEach(i => { i.required = true; });

    document.querySelectorAll('#etapa-3 [name="pagamento"]').forEach(r =>
        r.addEventListener('change', () => {
            const cartao = r.value === 'cartao';
            camposCartao.hidden = !cartao;
            inputsCartao.forEach(i => { i.required = cartao; });
        }));

    document.getElementById('etapa-3').addEventListener('submit', (e) => {
        e.preventDefault();
        const form = dadosDoForm(e.target);
        // Dados de cartão nunca são guardados.
        dados.pagamento = { tipo: form.pagamento };
        irParaEtapa(4);
    });

    // ---------- Etapa 4: confirmação ----------
    document.getElementById('etapa-4').addEventListener('submit', (e) => {
        e.preventDefault();
        const frete = calcularFrete(dados.entrega.frete);
        const pedido = {
            id: `PED-${Date.now()}`,
            data: new Date().toISOString(),
            itens,
            subtotal,
            frete,
            freteNome: FRETE[dados.entrega.frete].nome,
            total: subtotal + frete,
            pagamento: NOMES_PAGAMENTO[dados.pagamento.tipo],
            nomeCliente: dados.cliente.nome
        };
        localStorage.setItem(PEDIDO_KEY, JSON.stringify(pedido));
        Carrinho.limpar();
        window.location.href = 'confirmacao.html';
    });

    // ---------- Botões "Voltar" ----------
    document.querySelectorAll('[data-voltar]').forEach(b =>
        b.addEventListener('click', () => irParaEtapa(etapaAtual - 1)));

    irParaEtapa(1);
});
