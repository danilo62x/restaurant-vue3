# Restaurante / Vue 3

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

App de restaurante em Vue 3 + Tailwind: cardápio com categorias e adicionais, carrinho, checkout (entrega/retirada), acompanhamento de pedido, e painel admin/cozinha (KDS) com dashboard, gestão de cardápio e pedidos por status. i18n pt-BR/en/es, PWA, dark mode.

## Destaques

- Cardápio com categorias, opções/adicionais e busca
- Carrinho + checkout (entrega/retirada), cupom e taxa
- Acompanhamento de pedido com timeline de status
- Painel cozinha (KDS) + dashboard com gráficos
- i18n pt-BR/en/es, PWA, dark mode

## Telas em destaque

- Cardápio: Categorias, itens e adicionais
- Carrinho & Checkout: Entrega/retirada, cupom
- Pedido: Timeline de status
- Cozinha (KDS): Pedidos por status

## Stack

- Vue 3
- TypeScript
- Vite 6
- Tailwind CSS v4
- Pinia
- Vue Router 4
- ApexCharts
- VeeValidate

## Requisitos

- Node.js 20 ou mais novo, com npm

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento mostra a URL local para abrir.

Conta de demonstração:

- `admin@restaurante.com` / `demo123`

## Build de produção

```bash
npm run build
```

Gera o pacote de produção em `dist/`; para conferir localmente, `npm run preview`. Qualquer hospedagem estática serve; para as rotas no cliente, redirecione caminhos desconhecidos para `index.html`.

## Estrutura do projeto

```
src/
├── assets/  styles
├── components/  app, layout, restaurant, ui
├── composables/
├── data/
├── i18n/  locales
├── lib/
├── router/
├── stores/
├── views/  app, public
```

## Outras tecnologias

Este template também existe em outras 4 tecnologias, com as mesmas telas e a mesma identidade visual. Todas são gratuitas:

- React 19: https://github.com/danilo62x/restaurant-react
- Angular 19: https://github.com/danilo62x/restaurant-angular
- Laravel 11: https://github.com/danilo62x/restaurant-laravel
- HTML estático: https://github.com/danilo62x/restaurant-html

Mais templates gratuitos (painéis admin, sistemas por segmento e apps Flutter): https://github.com/danilo62x?tab=repositories

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
