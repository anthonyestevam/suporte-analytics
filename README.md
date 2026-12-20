# Suporte Analytics

Dashboard de suporte para ISP. React 18 + TypeScript + Vite.

    npm install
    npm run dev

- `src/data/mock.ts`: dados fictícios; substitua por chamadas à sua API.
- `src/lib/diagnostics.ts`: regra de sinal alterado (diferença >= 5 dB ou Rx ONU <= -26 dBm).
- Rotas: `/` (lista, busca em `/?q=nome`) e `/client/nome-do-cliente` (detalhe).
- Tema escuro (padrão) e claro, salvo em localStorage.

## Agente local de TESTE PING

O navegador não pode executar ICMP. Para usar o teste na consulta do cliente, execute o agente PowerShell no computador do analista; Node.js/npm não são necessários:

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\ping-agent\ping-agent.ps1
```

O agente aceita somente conexões em `127.0.0.1:17831`, executa 20 testes ICMP ao IP IPv4/IPv6 extraído do `equipmentUrl` e exige o token local `suporte-analytics-local`. As origens permitidas incluem `https://suporte-analytics.vercel.app` e acessos localhost.

Para alterar porta ou token no PowerShell:

```powershell
$env:PING_AGENT_ALLOWED_ORIGINS="https://suporte-analytics.vercel.app"
$env:PING_AGENT_PORT="17831"
$env:PING_AGENT_TOKEN="um-token-secreto"
powershell -ExecutionPolicy Bypass -File .\tools\ping-agent\ping-agent.ps1
```

No frontend, use as variáveis Vite `VITE_PING_AGENT_URL` e `VITE_PING_AGENT_TOKEN` com os mesmos valores da execução local. Não publique o agente ou seu token em servidor público; ele foi criado para uso somente no computador local do analista.
