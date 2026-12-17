# Suporte Analytics

Dashboard de suporte para ISP. React 18 + TypeScript + Vite.

    npm install
    npm run dev

- `src/data/mock.ts`: dados fictícios; substitua por chamadas à sua API.
- `src/lib/diagnostics.ts`: regra de sinal alterado (diferença >= 5 dB ou Rx ONU <= -26 dBm).
- Rotas: `/` (lista, busca em `/?q=nome`) e `/client/nome-do-cliente` (detalhe).
- Tema escuro (padrão) e claro, salvo em localStorage.
