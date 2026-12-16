document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('carrinho-conteudo');

    function render() {
        const itens = Carrinho.itens();

        if (itens.length === 0) {
            container.innerHTML = `
                <p>Seu carrinho está vazio.</p>
                <a class="menu-link" href="index.html" class="btn btn-primary">Continuar comprando</a>`;
            return;
        }

        container.innerHTML = `
            <table class="tabela-carrinho">
                <caption class="sr-only">Itens do carrinho</caption>
                <thead><tr><th>Produto</th><th>Preço</th><th>Qtd.</th><th>Total</th><th></th></tr></thead>
                <tbody>
                    ${itens.map(i => `
                        <tr data-slug="${i.slug}">
                            <td><a href="produto.html?id=${i.slug}">${i.nome}</a></td>
                            <td>${formatarPreco(i.preco)}</td>
                            <td><input type="number" min="1" max="99" value="${i.quantidade}" aria-label="Quantidade de ${i.nome}" data-qtd></td>
                            <td>${formatarPreco(i.preco * i.quantidade)}</td>
                            <td><button type="button" class="btn-link" data-remover>Remover</button></td>
                        </tr>`).join('')}
                </tbody>
            </table>
            <p class="carrinho-total">Subtotal: <strong>${formatarPreco(Carrinho.subtotal())}</strong></p>
            <p class="aviso">Frete calculado na próxima etapa.</p>
            <a href="checkout.html" class="btn btn-primary" id="btn-ir-checkout">Finalizar compra</a>
            <a class="menu-link" href="index.html" class="btn-link">Continuar comprando</a>`;
    }

    container.addEventListener('click', (e) => {
        if (!e.target.matches('[data-remover]')) return;
        Carrinho.remover(e.target.closest('tr').dataset.slug);
        render();
    });

    container.addEventListener('change', (e) => {
        if (!e.target.matches('[data-qtd]')) return;
        const nova = Math.max(1, parseInt(e.target.value, 10) || 1);
        Carrinho.definirQuantidade(e.target.closest('tr').dataset.slug, nova);
        render();
    });

    render();
});
