import { useMemo, useState } from 'react'

type Guide = { title: string; description?: string; items: string[]; nested?: Record<string, string[]> }
type DisplayGuide = Guide & { guideCategory: string }

const guides: Record<string, Guide[]> = {
  'Diagnóstico': [
    { title: 'Ferramentas para diagnóstico de conexão', items: ['Ping', 'Traceroute'] },
  ],
  'Conectividade': [
    {
      title: 'Melhorar lentidão ou instabilidade',
      items: [
        'Desativar WPS.',
        'Verificar se há atualização disponível no equipamento.',
        'Analisar e alterar o canal para um com menor interferência.',
        'Analisar e alterar a largura de banda.',
        'Aplicar DNS do Google (8.8.8.8 e 8.8.4.4) no DHCP Server e no Servidor DNS Estático, se disponível.',
        'Corrigir o SNTP.',
        'Verificar se há 2 conexões WAN; caso haja, apagar uma.',
        'Verificar se a conexão WAN está com IPv4 e IPv6 habilitados.',
        'Alterar o tamanho da MTU de 1500 para 1492.',
        'Executar Limpeza de Topologia.',
        'Limpar o MAC Address.',
        'Alterar a rota via Pool de IP.',
        'Reiniciar o equipamento.',
      ],
    },
    {
      title: 'ONU ON com sinal no ArchOLT, mas offline no Elleven / roteador não subiu',
      items: [
        'Reprovisionar o equipamento.',
        'Em ONTs, colocar o Login PPPoE do cliente pela configuração WAN no ArchOLT.',
        'Verificar o status em Conexão-Listagem; caso esteja Inativo, alterar para Ativo.',
        'Limpar o MAC Address.',
      ],
    },
  ],
  'Wi-Fi': [
    {
      title: 'Dispositivos não reconhecem mais o Wi-Fi',
      items: [
        'Verificar o modo configurado na WLAN e manter o modo misto para compatibilidade:',
        '2.4 GHz: b/g/n.',
        '5 GHz: a/n/ac.',
        '5 GHz Wi-Fi 6: a/n/ac/ax.',
        'Resetar as configurações de rede da TV ou reiniciar o dispositivo.',
      ],
    },
    {
      title: 'Câmeras IP com instabilidade',
      items: [
        'Colocar as câmeras em um IP fixo dentro do equipamento.',
        'Configurar a largura de banda da rede 2.4 GHz para 20 MHz.',
        'Configurar um canal específico para a rede 2.4 GHz.',
      ],
    },
  ],
  'Cabeada': [
    {
      title: 'Conexão cabeada com baixa velocidade',
      items: [
        'Verificar quantos Mbps estão indicados no estado da LAN conectada: Rede Local > LAN > Estado.',
        'Se estiver abaixo de 1000 Mbps, solicitar que o cabo seja inserido em outra porta do equipamento.',
        'Analisar se o cabo utilizado é Cat5e ou superior e se está em bom estado e funcional.',
      ],
    },
    {
      title: 'Equipamento não conecta via cabo LAN',
      items: [
        'Verificar o Controle de Porta DHCP em Controle para acessos e receber IP LAN/WLAN.',
        'Exemplo: ao conectar um dispositivo pela LAN e não receber IP, verificar a porta e alterar o controle para LOCAL.',
      ],
    },
  ],
  'Configuração': [
    {
      title: 'Mudar IP dinâmico para estático',
      items: [
        'Acessar Conexão-Listagem.',
        'Em Tipo IP, selecionar IP Fixo.',
        'Em Número de IP, selecionar um IP disponível.',
        'Salvar a configuração.',
      ],
    },
  ],
  'Dicas': [
    {
      title: 'Extras sobre equipamentos',
      items: [
        'Reserva de IP para um dispositivo específico: DHCP Binding.',
        'Na rede 2.4 GHz, os canais que não se sobrepõem são 1, 6 e 11.',
        'Na rede 2.4 GHz, 40 MHz transmite mais dados que 20 MHz, mas causa mais interferências quando há muitos equipamentos próximos operando em canais sobrepostos.',
        'Quanto maior a largura de banda, menor tende a ser o raio de alcance do sinal e maiores são as chances de interferência.',
      ],
    },
  ],
}

export default function Troubleshooting() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Diagnóstico')
  const filteredGuides = useMemo<DisplayGuide[]>(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return (guides[category] ?? []).map((guide) => ({ ...guide, guideCategory: category }))
    return Object.entries(guides).flatMap(([guideCategory, categoryGuides]) =>
      categoryGuides
        .filter((guide) => `${guideCategory} ${guide.title} ${guide.description ?? ''} ${guide.items.join(' ')}`.toLowerCase().includes(needle))
        .map((guide) => ({ ...guide, guideCategory })),
    )
  }, [category, query])

  return (
    <div className="troubleshooting stack">
      <div className="page-heading">
        <div>
          <h1>Central de Troubleshooting</h1>
          <p className="muted">Dicas e procedimentos para ONTs, ONUs e redes Wi-Fi/cabeadas.</p>
        </div>
      </div>

      <div className="troubleshooting-search">
        <input className="input" type="search" value={query} onChange={(event) => setQuery(event.target.value)}
          placeholder="Pesquisar procedimento, equipamento ou sintoma" aria-label="Pesquisar troubleshooting" />
        {query && <button className="clear-search" type="button" onClick={() => setQuery('')} aria-label="Limpar pesquisa">×</button>}
      </div>

      {!query && (
        <div className="troubleshooting-tabs" aria-label="Categorias">
          {Object.keys(guides).map((name) => (
            <button key={name} type="button" className={`tab ${category === name ? 'active' : ''}`} onClick={() => setCategory(name)}>{name}</button>
          ))}
        </div>
      )}

      {query && <p className="results-count">{filteredGuides.length} {filteredGuides.length === 1 ? 'procedimento encontrado' : 'procedimentos encontrados'}</p>}

      <div className="guide-grid">
        {filteredGuides.map((guide) => (
          <section className="guide-card" key={`${guide.guideCategory}-${guide.title}`}>
            <span className="guide-category">{guide.guideCategory}</span>
            <h2>{guide.title}</h2>
            {guide.description && <p className="muted">{guide.description}</p>}
            <ol className="procedure-list">
              {guide.items.map((item, index) => <li key={`${guide.title}-${index}`}>{item}</li>)}
            </ol>
          </section>
        ))}
        {filteredGuides.length === 0 && (
          <div className="empty-state">
            <b>Nenhum procedimento encontrado</b>
            <p className="muted">Tente pesquisar por Wi-Fi, ONU, cabo, DHCP ou IP.</p>
          </div>
        )}
      </div>
    </div>
  )
}
