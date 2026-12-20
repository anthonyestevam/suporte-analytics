const sections = [
  {
    title: 'Recomendação principal',
    items: [
      'Para avaliar a velocidade da conexão com mais precisão, o teste deve ser realizado preferencialmente em um dispositivo conectado por cabo Ethernet.',
      'O cabo utilizado precisa ser compatível com a velocidade contratada e a porta LAN do dispositivo e do equipamento de rede também precisam suportar essa velocidade.',
      'Por exemplo, para um plano de até 1000 Mbps, é recomendado o uso de cabo Cat5e ou superior em estado adequado e portas que negociem 1000 Mbps.',
    ],
  },
  {
    title: 'Por que o teste cabeado é recomendado?',
    items: [
      'A conexão cabeada permite reduzir influências externas sobre o resultado, como interferências no sinal Wi-Fi, distância entre o dispositivo e o roteador, barreiras físicas, quantidade de dispositivos conectados ao Wi-Fi, concorrência pelo mesmo canal ou banda e limitações da placa de rede ou do adaptador Wi-Fi.',
    ],
  },
  {
    title: 'Testes realizados via Wi-Fi',
    items: [
      'A velocidade obtida por Wi-Fi pode ser menor que a velocidade contratada.',
      'Isso ocorre porque o desempenho sem fio depende de diversos fatores, incluindo intensidade do sinal, distância, interferências de redes próximas, obstáculos físicos, número de dispositivos conectados, padrão Wi-Fi suportado pelo equipamento e banda utilizada.',
      'Por esses motivos, o resultado via Wi-Fi pode não representar a velocidade disponível na entrada da conexão.',
      'Em dispositivos móveis, alguns conseguem alcançar a velocidade contratada de acordo com o suporte da placa de rede do celular.',
    ],
  },
  {
    title: 'Antes de realizar o teste',
    items: [
      'Confirme a velocidade contratada.',
      'Utilize um dispositivo conectado por cabo Ethernet, quando possível.',
      'Utilize cabo Cat5e ou superior e em bom estado.',
      'Confirme que a placa de rede do dispositivo suporta a velocidade contratada.',
      'Confirme que a porta utilizada no equipamento de rede também suporta essa velocidade.',
      'Feche aplicativos e interrupções que possam consumir internet durante o teste.',
      'Caso possível, realize o teste em mais de um horário para comparar os resultados.',
    ],
  },
  {
    title: 'Se o teste for realizado pelo Wi-Fi',
    items: [
      'Aproxime o dispositivo do roteador ou ponto de acesso.',
      'Observe o sinal apresentado pelo dispositivo.',
      'Identifique se a rede utilizada é 2.4 GHz ou 5 GHz.',
      'Interferências e obstáculos podem reduzir a velocidade.',
      'Compare os resultados com um teste cabeado, quando possível, para identificar se a diferença está relacionada ao Wi-Fi.',
    ],
  },
]

export default function SpeedTest() {
  return (
    <div className="troubleshooting stack">
      <div className="page-heading">
        <div>
          <h1>Teste de Velocidade</h1>
          <p className="muted">Informações sobre a melhor forma de realizar e interpretar testes de velocidade.</p>
        </div>
      </div>

      <div className="speed-test-grid">
        {sections.map((section) => (
          <section className="reference-card" key={section.title}>
            <h2>{section.title}</h2>
            <ul className="speed-test-list">
              {section.items.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </section>
        ))}
      </div>

      <div className="info-note">
        <b>Observação:</b> o cabo, a placa de rede, as portas e o equipamento precisam estar compatíveis entre si e com a velocidade contratada. Configurações e capacidade real podem variar conforme modelo e tecnologia utilizados.
      </div>
    </div>
  )
}
