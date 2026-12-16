document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('confirmacao-conteudo');
    const bruto = localStorage.getItem('nomeloja_ultimo_pedido');
    const pedido = bruto ? JSON.parse(bruto) : null;

    if (!pedido) {
        container.innerHTML = `
            <h1>Nenhum pedido encontrado</h1>
            <a class="menu-link" href="index.html" class="btn btn-primary">Voltar para a loja</a>`;
        return;
    }

    container.innerHTML = `
        <h1>Pedido confirmado! 🎉</h1>
        <p>Obrigado, ${pedido.nomeCliente}. Número do pedido: <strong>${pedido.id}</strong></p>
        <ul class="resumo-confirmacao">
            ${pedido.itens.map(i => `<li>${i.quantidade}× ${i.nome} — ${formatarPreco(i.preco * i.quantidade)}</li>`).join('')}
        </ul>
        <p>Frete (${pedido.freteNome}): ${pedido.frete === 0 ? 'Grátis' : formatarPreco(pedido.frete)}</p>
        <p>Pagamento: ${pedido.pagamento}</p>
        <p class="carrinho-total">Total: <strong>${formatarPreco(pedido.total)}</strong></p>
        <a class="menu-link" href="index.html" class="btn btn-primary">Continuar comprando</a>`;
});
