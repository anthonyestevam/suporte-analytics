# Suporte Analytics

O **Suporte Analytics** é uma plataforma em desenvolvimento voltada ao apoio de equipes de suporte de provedores de internet (ISP).

## Sobre o projeto

O objetivo principal é transformar dados técnicos e operacionais em **análises prontas e compreensíveis**, ajudando a equipe de suporte a tomar decisões com mais rapidez e segurança. Em vez de exigir que o atendente interprete vários indicadores isoladamente, a plataforma busca apresentar o contexto do cliente, possíveis causas e próximos passos de forma clara.

Entre os casos de uso previstos estão:

- identificar quando o nível de sinal está alterado ou fora da faixa esperada;
- observar oscilações e variações de sinal ao longo do tempo;
- destacar possíveis instabilidades de conectividade;
- orientar sobre dificuldades relacionadas à conexão, ONU/OLT e perda de sinal;
- organizar explicações técnicas em linguagem adequada ao suporte;
- sugerir formas de tratar problemas e validar hipóteses;
- centralizar alertas e informações relevantes sobre cada cliente.

As análises não devem substituir o diagnóstico técnico nem a validação presencial ou remota necessária em cada caso. A intenção é **facilitar o entendimento, direcionar a investigação e reduzir o tempo gasto no tratamento de instabilidades**.

## Objetivos da plataforma

- disponibilizar uma visão rápida da situação dos clientes;
- transformar métricas técnicas em sinais e alertas acionáveis;
- apresentar o histórico e o contexto que podem indicar instabilidade;
- oferecer orientações de troubleshooting;
- ajudar a padronizar a triagem e o atendimento;
- preparar a base para integrações futuras com sistemas de gestão e ERPs;
- apoiar a operação de suporte sem depender de consultas técnicas dispersas.

## Exemplos de análise

O projeto já contempla regras e conceitos de diagnóstico, incluindo:

- diferença significativa entre Rx ONU e Rx OLT;
- níveis de Rx ONU considerados alterados;
- indicação de sinal alterado;
- estados da ONU, como ligada, desligada, LOS e Dying Gasp;
- alertas relacionados à PON e ao cliente;
- histórico e variação de sinal;
- dados de conectividade e troubleshooting.

A regra atual considera sinal alterado quando há diferença igual ou superior a 5 dB entre ONU e OLT, ou quando o Rx ONU está em -26 dBm ou pior. Os valores podem evoluir conforme a realidade da operação e os equipamentos utilizados.

## Funcionalidades previstas e disponíveis

Funcionalidades presentes ou em evolução no projeto:

- painel de clientes e indicadores;
- busca e visualização de detalhes;
- análise de sinal e estado da ONU;
- alertas;
- histórico de sinal;
- área de troubleshooting;
- teste de velocidade;
- temas claro e escuro;
- autenticação e administração;
- gestão básica de conta;
- preparação para integrações com backend e sistemas externos.

## Stack utilizada

### Frontend

- **React 18**
- **TypeScript**
- **Vite**
- **React Router**
- **Tailwind CSS**

### Hospedagem

- **Vercel**

### Estado atual

Neste momento, parte dos dados é representada por dados mockados e parte da autenticação utiliza armazenamento no navegador. Essa implementação é adequada para desenvolvimento e validação da interface, mas está prevista a evolução para um backend com persistência, regras de segurança e gerenciamento de sessão mais robustos.

## Próxima evolução de backend

A arquitetura planejada prevê a utilização do **Supabase** para:

- autenticação;
- banco PostgreSQL;
- perfis e permissões;
- políticas de segurança por linha (RLS);
- persistência dos dados operacionais;
- APIs e funções de backend;
- base para integrações futuras.

O backend será usado para evitar que regras sensíveis, credenciais e dados fiquem apenas no navegador e para permitir o crescimento seguro da plataforma.

## Integrações futuras

O projeto está planejado para evoluir com integrações aos sistemas utilizados pelo provedor, incluindo:

- **Elleven ERP**;
- **Archolt ERP**;
- outros sistemas de gestão, CRM, monitoramento e provisionamento.

Essas integrações deverão ser realizadas por meio de adaptadores no backend, com normalização dos dados, controle de permissões, registro de erros e proteção das credenciais dos ERPs.

## Como executar localmente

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

## Estrutura principal

```text
src/
  components/       Componentes da interface
  data/             Dados mockados
  lib/              Regras e funções de diagnóstico
  pages/            Páginas da aplicação
  auth.ts           Fluxo atual de autenticação no navegador
  App.tsx           Rotas e estrutura principal
  styles.css        Estilos da aplicação
```

## Observação sobre dados e diagnóstico

Dados fictícios podem estar presentes para demonstração e validação da interface. Limites, regras e recomendações devem ser ajustados ao ambiente real do ISP, equipamentos, tecnologia de acesso e política operacional. Integrações externas devem passar por validação antes de serem usadas em produção.
