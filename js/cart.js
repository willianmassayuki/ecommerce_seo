// Carrinho persistido em localStorage (sobrevive à navegação entre páginas).
const CART_KEY = 'nomeloja_carrinho';

function formatarPreco(valor) {
    return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

const Carrinho = {
    itens() {
        try {
            return JSON.parse(localStorage.getItem(CART_KEY)) || [];
        } catch {
            return [];
        }
    },

    salvar(itens) {
        localStorage.setItem(CART_KEY, JSON.stringify(itens));
        atualizarBadgeCarrinho();
    },

    adicionar(produto, quantidade = 1) {
        const itens = this.itens();
        const existente = itens.find(i => i.slug === produto.slug);
        if (existente) {
            existente.quantidade += quantidade;
        } else {
            itens.push({
                slug: produto.slug,
                nome: produto.nome,
                preco: produto.preco,
                categoria: produto.categoria,
                imagem: produto.imagem,
                quantidade
            });
        }
        this.salvar(itens);
    },

    definirQuantidade(slug, quantidade) {
        const itens = this.itens();
        const item = itens.find(i => i.slug === slug);
        if (!item) return;
        item.quantidade = quantidade;
        this.salvar(itens);
    },

    remover(slug) {
        this.salvar(this.itens().filter(i => i.slug !== slug));
    },

    limpar() {
        this.salvar([]);
    },

    quantidadeTotal() {
        return this.itens().reduce((soma, i) => soma + i.quantidade, 0);
    },

    subtotal() {
        return this.itens().reduce((soma, i) => soma + i.preco * i.quantidade, 0);
    }
};

function atualizarBadgeCarrinho() {
    document.querySelectorAll('[data-cart-count]').forEach(el => {
        el.textContent = Carrinho.quantidadeTotal();
    });
}

document.addEventListener('DOMContentLoaded', atualizarBadgeCarrinho);
