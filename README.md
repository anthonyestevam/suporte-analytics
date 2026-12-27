# 🚀 Suporte Analytics

O **Suporte Analytics** é uma plataforma voltada ao apoio de equipes de suporte de provedores de internet (ISP), criada para transformar dados técnicos e operacionais em análises claras e acionáveis.

O projeto oferece uma visão organizada do ambiente dos clientes, facilita a identificação de alterações e oscilações de sinal e reúne orientações para investigação de instabilidades e dificuldades de conectividade.

## 🎬 Demonstração

[![Assistir à demonstração completa no YouTube](https://img.youtube.com/vi/83u5-VeMsLQ/maxresdefault.jpg)](https://youtu.be/83u5-VeMsLQ)

[▶️ Assistir à demonstração no YouTube](https://youtu.be/83u5-VeMsLQ)

## 🎯 Objetivo

Centralizar indicadores e informações relevantes para ajudar a equipe de suporte a:

- entender rapidamente a situação do cliente;
- identificar níveis de sinal alterados ou fora da faixa esperada;
- analisar oscilações e variações de sinal ao longo do tempo;
- detectar possíveis instabilidades de conectividade;
- investigar problemas relacionados à ONU/OLT, perda de sinal e sessão;
- apresentar explicações técnicas de forma compreensível;
- direcionar o próximo passo do atendimento;
- padronizar a triagem e o troubleshooting.

A plataforma tem como finalidade reduzir o tempo gasto na interpretação de dados dispersos e apoiar decisões mais rápidas e consistentes.

> As análises auxiliam a investigação e não substituem validações técnicas presenciais ou remotas necessárias em cada atendimento.

> ℹ️ **Dados fictícios:** os dados de clientes, sinais, indicadores e demais registros utilizados nesta demonstração são fictícios e servem exclusivamente para apresentação e validação da interface.

## 📊 Capacidades da plataforma

- painel de clientes e indicadores operacionais;
- busca e visualização dos dados e detalhes do cliente;
- análise de sinal e estado da ONU;
- identificação de sinal alterado e possíveis oscilações;
- alertas relacionados ao cliente e à PON;
- histórico de sinal;
- orientações de troubleshooting;
- área de diagnóstico de conectividade;
- teste de velocidade;
- temas claro e escuro;
- autenticação e gestão de contas;
- administração de usuários e permissões;
- base preparada para persistência e integrações com sistemas externos.

## 📡 Exemplos de análise

O projeto contempla regras e conceitos de diagnóstico, incluindo:

- diferença significativa entre Rx ONU e Rx OLT;
- níveis de Rx ONU considerados alterados;
- indicação de sinal alterado;
- estados da ONU: ligada, desligada, LOS e Dying Gasp;
- alertas relacionados à PON e ao cliente;
- histórico e variação de sinal;
- dados de conectividade e troubleshooting.

A regra atual considera sinal alterado quando há diferença igual ou superior a **5 dB** entre ONU e OLT, ou quando o Rx ONU está em **-26 dBm ou pior**. Esses limites podem ser ajustados conforme os equipamentos, a tecnologia de acesso e a política operacional de cada ISP.

## 🛠️ Stack utilizada

### Frontend

- ⚛️ React 18
- 🔷 TypeScript
- ⚡ Vite
- 🧭 React Router
- 🎨 Tailwind CSS

### Backend e infraestrutura

- 🗄️ Supabase
- 🐘 PostgreSQL
- 🔐 Supabase Auth
- 🛡️ Políticas de segurança por linha (RLS)
- ⚙️ Edge Functions
- ▲ Vercel
- 🐙 GitHub

## 🔐 Backend

O backend utiliza o Supabase para:

- autenticação de usuários;
- gerenciamento de sessões;
- armazenamento de perfis;
- controle de permissões;
- persistência de dados;
- políticas de acesso por linha;
- execução de operações administrativas por Edge Functions;
- expansão para integrações com sistemas externos.

Regras sensíveis e credenciais administrativas ficam no backend e não devem ser mantidas ou processadas somente no navegador.

## 🔌 Integrações com ERPs

O Suporte Analytics conta com uma arquitetura preparada para integrações futuras com sistemas utilizados pelo provedor, incluindo:

- **Elleven ERP**
- **Archolt**
- sistemas de CRM, monitoramento, provisionamento e gestão

Estas integrações podem ser implementadas por adaptadores no backend, com:

- autenticação específica de cada sistema;
- normalização dos dados;
- controle de permissões;
- proteção das credenciais;
- sincronização periódica ou sob demanda;
- registro de erros e tratamento de falhas;
- mecanismos de idempotência e auditoria.

A ausência de uma integração ativa nesta cópia não impede a implementação futura: os adaptadores podem ser habilitados conforme os endpoints, métodos de autenticação e contratos disponibilizados pelos ERPs.

## 🌐 Troubleshooting e referências técnicas

A área de troubleshooting reúne orientações sobre:

- energia e alimentação;
- fibra e sinal óptico;
- provisionamento e OLT;
- PPPoE, IP WAN e autenticação;
- gateway, DNS e roteamento;
- LAN, Wi-Fi e dispositivos;
- MTU e SNTP;
- canais e largura de banda em redes 2.4 GHz e 5 GHz;
- DNS público IPv4 e IPv6 do Google e Cloudflare.

## ▶️ Como executar localmente

Pré-requisitos:

- Node.js;
- npm.

Instalação e execução:

```bash
npm install
npm run dev
```

Para gerar a versão de produção:

```bash
npm run build
npm run preview
```

## 🔧 Configuração do ambiente

Crie um arquivo local baseado em `.env.example` e configure:

```text
VITE_SUPABASE_URL=<URL do projeto Supabase>
VITE_SUPABASE_PUBLISHABLE_KEY=<chave pública/publishable>
```

Os valores correspondentes ao ambiente publicado devem ser configurados nas variáveis de ambiente da Vercel.

> Não exponha `service_role key`, secret keys ou credenciais administrativas em variáveis `VITE_*`, arquivos públicos ou no repositório.

## 📁 Estrutura principal

```text
src/
  components/       Componentes da interface
  data/             Dados de demonstração
  lib/              Regras e funções de diagnóstico
  pages/            Páginas da aplicação
  auth.ts           Integração de autenticação com Supabase
  App.tsx           Rotas e estrutura principal
  styles.css        Estilos da aplicação

supabase/
  functions/        Edge Functions
  migrations/       Migrações do banco e políticas
```

## ℹ️ Observações

Dados de demonstração podem permanecer disponíveis para apresentação e validação da interface. Limites, regras e recomendações devem ser ajustados à realidade do ISP, aos equipamentos utilizados e à política operacional.

Integrações externas devem ser validadas antes da utilização em ambiente de produção.
