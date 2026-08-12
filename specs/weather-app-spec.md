# Especificação de Produto — Weather App

## Overview

O Weather App é uma aplicação web em pt-BR para consulta rápida das condições
meteorológicas de cidades. O usuário pesquisa uma cidade, seleciona a
localidade correta e visualiza o clima atual e a previsão diária de cinco dias.

O produto tem como objetivos:

- Permitir consultas meteorológicas simples, rápidas e sem autenticação.
- Apresentar informações claras para decisões cotidianas, viagens e atividades
  ao ar livre.
- Oferecer uma experiência acessível e responsiva em telas pequenas, médias e
  grandes.
- Informar o usuário de forma compreensível quando a consulta estiver em
  andamento ou falhar.

## Functional Requirements

### FR-01 — Buscar cidades

O sistema deve permitir que o usuário informe o nome de uma cidade e inicie
uma busca por meio do serviço de geocodificação. A busca deve ser acionada pelo
botão de busca ou pelo envio do formulário via teclado.

Os resultados devem identificar a cidade com país e, quando disponível, estado
ou região. A busca deve apresentar no máximo cinco resultados, ordenados pela
relevância retornada pelo serviço de geocodificação. Quando suportado pela
fonte, nomes com ou sem acentuação devem encontrar a mesma localidade.

### FR-02 — Selecionar uma cidade

O sistema deve permitir que o usuário selecione uma cidade válida entre os
resultados. A seleção deve usar a latitude, a longitude e o fuso horário
retornados para a localidade.

A consulta meteorológica deve usar as coordenadas do resultado selecionado,
nunca o nome textual digitado pelo usuário.

### FR-03 — Exibir condições atuais

Após a seleção de uma cidade válida, o sistema deve exibir as condições atuais
da localidade, incluindo no mínimo:

- Temperatura atual.
- Condição meteorológica em texto compreensível.
- Representação visual da condição com nome acessível.
- Horário da observação no fuso horário da localidade, no formato HH:mm,
  quando fornecido pela fonte de dados.

### FR-04 — Exibir previsão diária

Após a seleção de uma cidade válida, o sistema deve exibir a previsão diária
para hoje e os quatro dias seguintes. A consulta deve solicitar explicitamente
cinco dias. Cada dia deve apresentar:

- Dia da semana e data no locale pt-BR.
- Temperatura mínima e máxima.
- Condição meteorológica em texto compreensível.
- Representação visual da condição com nome acessível.
- Probabilidade máxima diária de precipitação, quando fornecida pela fonte.

“Hoje” corresponde à data no fuso horário da localidade selecionada. As datas
devem respeitar esse fuso horário.

### FR-05 — Alternar unidade de temperatura

O sistema deve permitir alternar a exibição entre Celsius e Fahrenheit. A
unidade ativa deve estar identificada junto aos valores de temperatura e deve
ser aplicada ao clima atual e à previsão.

A unidade inicial deve ser Celsius. A consulta meteorológica deve usar Celsius
como unidade de origem; a conversão para Fahrenheit deve ocorrer na
apresentação. As temperaturas devem ser exibidas arredondadas para o inteiro
mais próximo. A preferência pode permanecer somente durante a sessão no MVP.

### FR-06 — Atualizar os dados após seleção

Ao selecionar outra cidade válida, o sistema deve atualizar o clima atual e a
previsão para a nova localidade. Os dados exibidos devem corresponder à cidade
selecionada e não a uma consulta anterior.

Quando uma nova consulta meteorológica começar, o conteúdo meteorológico
anterior deve ser substituído por um estado de carregamento identificado pela
nova cidade selecionada.

### FR-07 — Informar estados de carregamento

Enquanto uma busca de cidade ou consulta meteorológica estiver em andamento, o
sistema deve apresentar um estado de carregamento perceptível. O sistema não
deve apresentar os novos dados como concluídos antes do término da consulta.

Uma resposta de uma consulta anterior não deve substituir o resultado da busca
mais recente.

### FR-08 — Tratar falhas e permitir nova tentativa

Quando ocorrer falha de rede, timeout, indisponibilidade ou erro da fonte de
dados, o sistema deve exibir uma mensagem clara, sem detalhes técnicos
desnecessários, e oferecer uma ação para tentar novamente.

Se a falha ocorrer na busca de localidades, a nova tentativa deve repetir a
busca pelo nome informado. Se a falha ocorrer na consulta meteorológica, a nova
tentativa deve repetir a consulta usando as coordenadas da cidade selecionada.

### FR-09 — Tratar busca sem resultados

Quando a busca não retornar localidades, o sistema deve informar que nenhuma
cidade foi encontrada e permitir que o usuário altere e envie uma nova
consulta.

### FR-10 — Exibir atribuição da fonte

O produto deve apresentar a atribuição exigida pela fonte de dados utilizada,
em local acessível da interface, conforme os termos de licença aplicáveis.

### FR-11 — Mapear condições meteorológicas

O frontend não deve exibir códigos meteorológicos técnicos. Cada código
recebido deve ser convertido para uma descrição em pt-BR e para um nome
acessível correspondente à representação visual.

Caso o código não possua mapeamento conhecido, o sistema deve exibir
“Condição meteorológica não disponível” e não deve exibir o código técnico.

### FR-12 — Apresentar estado inicial

Ao abrir a aplicação, o sistema deve exibir o campo de busca vazio com uma
instrução clara para pesquisar uma cidade. Nenhuma consulta deve ser iniciada
automaticamente e nenhum dado meteorológico deve ser pré-carregado.

### Critérios de aceite dos requisitos funcionais

#### FR-01 — Buscar cidades

- **Dado** que o usuário informou um nome de cidade válido, **quando** envia o
  formulário pelo botão ou pela tecla Enter, **então** o sistema exibe no
  máximo cinco resultados ordenados pela relevância da geocodificação.
- **Dado** que o campo de busca está vazio ou contém somente espaços,
  **quando** o usuário tenta enviar a consulta, **então** o sistema não inicia
  a busca e exibe uma orientação para informar o nome de uma cidade.

#### FR-02 — Selecionar uma cidade

- **Dado** que existem resultados de localidades, **quando** o usuário
  seleciona uma cidade, **então** o sistema usa a latitude, a longitude e o
  fuso horário desse resultado para a consulta meteorológica.

#### FR-03 — Exibir condições atuais

- **Dado** que uma cidade válida foi selecionada e a consulta foi concluída,
  **quando** os dados atuais são recebidos, **então** o sistema exibe a
  temperatura, a condição meteorológica e a unidade ativa.

#### FR-04 — Exibir previsão diária

- **Dado** que uma cidade válida foi selecionada, **quando** a consulta
  meteorológica termina, **então** o sistema exibe cinco dias, correspondentes
  a hoje e aos quatro dias seguintes no fuso horário da cidade.

#### FR-05 — Alternar unidade de temperatura

- **Dado** que os dados meteorológicos estão visíveis, **quando** o usuário
  alterna de Celsius para Fahrenheit, **então** o clima atual e a previsão são
  exibidos em Fahrenheit, com a unidade identificada e valores arredondados.

#### FR-06 — Atualizar os dados após seleção

- **Dado** que os dados de uma cidade estão visíveis, **quando** o usuário
  seleciona outra cidade válida, **então** o sistema substitui o conteúdo por
  um carregamento e, ao concluir, exibe somente os dados da nova cidade.

#### FR-07 — Informar estados de carregamento

- **Dado** que uma busca ou consulta meteorológica foi iniciada, **quando** a
  resposta ainda não foi concluída, **então** o sistema exibe um estado de
  carregamento e não apresenta os novos dados como concluídos.

#### FR-08 — Tratar falhas e permitir nova tentativa

- **Dado** que uma etapa da consulta falhou, **quando** o sistema apresenta o
  erro, **então** exibe uma mensagem compreensível e uma ação de nova tentativa
  que repete a etapa que falhou.

#### FR-09 — Tratar busca sem resultados

- **Dado** que o serviço de geocodificação não encontrou localidades, **quando**
  a busca termina, **então** o sistema informa que nenhuma cidade foi encontrada
  e permite uma nova consulta.

#### FR-10 — Exibir atribuição da fonte

- **Dado** que o usuário acessa a interface, **quando** qualquer tela da
  aplicação é carregada, **então** a atribuição exigida pela fonte está visível
  em um local acessível, independentemente de haver dados meteorológicos exibidos.

#### FR-11 — Mapear condições meteorológicas

- **Dado** que a fonte retorna um código meteorológico conhecido, **quando** o
  resultado é apresentado, **então** o sistema exibe a descrição em pt-BR e o
  nome acessível correspondente, sem exibir o código técnico.
- **Dado** que a fonte retorna um código desconhecido, **quando** o resultado é
  apresentado, **então** o sistema exibe “Condição meteorológica não
  disponível” sem exibir o código técnico.

#### FR-12 — Apresentar estado inicial

- **Dado** que o usuário abre a aplicação sem consulta prévia, **quando** a
  interface é carregada, **então** o campo de busca está vazio, uma instrução
  para pesquisar uma cidade é exibida e nenhuma consulta é iniciada
  automaticamente.

## Technical and Data Contract

### Fluxo de dados

O produto deve usar dois tipos de consulta:

1. **Geocoding:** nome textual → localidades, latitude, longitude e timezone.
2. **Weather:** latitude e longitude da localidade selecionada → clima atual e
   previsão diária.

O produto não exige que a aplicação chame a Open-Meteo diretamente do
navegador. A escolha entre cliente e backend é uma decisão de arquitetura e
não altera os contratos funcionais desta especificação.

### Fonte e campos

A fonte preferencial é Open-Meteo. A implementação deve usar:

- Geocodificação: nome da cidade, nome da localidade, país, estado ou região,
  latitude, longitude e timezone.
- Condições atuais: temperatura atual e `weather_code`.
- Previsão diária: data, `temperature_2m_min`, `temperature_2m_max`,
  `weather_code` e `precipitation_probability_max`.

A consulta meteorológica deve solicitar timezone local e cinco dias de
previsão. Dados opcionais não fornecidos pela fonte não devem ser inventados,
estimados ou substituídos por valores enganosos; o campo deve ser omitido ou
exibido como “Não disponível”.

### Mapeamento meteorológico

O frontend deve usar o seguinte mapeamento de códigos WMO para descrição em
pt-BR e nome acessível da representação visual:

| `weather_code` | Descrição pt-BR | Nome acessível |
| --- | --- | --- |
| 0 | Céu limpo | Ícone de céu limpo |
| 1 | Principalmente limpo | Ícone de céu principalmente limpo |
| 2 | Parcialmente nublado | Ícone de céu parcialmente nublado |
| 3 | Nublado | Ícone de céu nublado |
| 45, 48 | Neblina | Ícone de neblina |
| 51, 53, 55 | Chuvisco | Ícone de chuvisco |
| 56, 57 | Chuvisco congelante | Ícone de chuvisco congelante |
| 61, 63, 65 | Chuva | Ícone de chuva |
| 66, 67 | Chuva congelante | Ícone de chuva congelante |
| 71, 73, 75, 77 | Neve | Ícone de neve |
| 80, 81, 82 | Pancadas de chuva | Ícone de pancadas de chuva |
| 85, 86 | Pancadas de neve | Ícone de pancadas de neve |
| 95 | Trovoada | Ícone de trovoada |
| 96, 99 | Trovoada com granizo | Ícone de trovoada com granizo |

Códigos não reconhecidos usam o fallback “Condição meteorológica não
disponível” e não devem ser exibidos ao usuário.

### Licença e uso da fonte

O uso da Open-Meteo sem API key depende de o produto se enquadrar nos termos da
API gratuita. Caso o produto seja comercial, deve ser utilizado um plano ou
endpoint compatível com esse uso. A atribuição exigida pela fonte deve ser
apresentada no produto antes da disponibilização.

## User Stories

### US-01 — Consultar o clima da própria cidade

Como pessoa que decide a roupa do dia, quero buscar minha cidade e visualizar
o clima atual, para escolher roupas e me preparar para a rotina.

### US-02 — Planejar uma viagem

Como viajante que planeja a semana, quero pesquisar uma cidade de destino e
consultar a previsão dos próximos cinco dias, para organizar passeios,
deslocamentos e bagagem.

### US-03 — Planejar uma atividade externa

Como pessoa que trabalha ou estuda ao ar livre, quero consultar a condição
meteorológica e a probabilidade de precipitação, para decidir se e como realizar
uma atividade externa.

### US-04 — Escolher uma localidade entre resultados semelhantes

Como viajante que planeja a semana, quero ver país e região nos resultados de
cidades com o mesmo nome, para selecionar corretamente o destino da viagem.

### US-05 — Escolher a unidade de temperatura

Como pessoa que decide a roupa do dia, quero alternar entre Celsius e
Fahrenheit, para interpretar a temperatura na unidade mais conveniente para
planejar minha rotina.

### US-06 — Recuperar uma consulta com erro

Como pessoa que trabalha ou estuda ao ar livre, quero receber uma mensagem
compreensível e uma opção de nova tentativa quando a consulta falhar, para
continuar planejando minha atividade externa.

### US-07 — Corrigir uma busca sem resultados

Como viajante que planeja a semana, quero receber uma orientação clara quando
nenhuma cidade for encontrada e poder alterar a consulta, para localizar meu
destino sem interromper o planejamento da viagem.

## Acceptance Criteria

### US-01

- Dado que o usuário informa um nome de cidade válido, quando envia a busca,
  então o sistema apresenta no máximo cinco resultados correspondentes.
- Dado que o usuário seleciona sua cidade, quando a consulta é concluída,
  então o clima atual da cidade é exibido com temperatura, condição e unidade.
- Dado que a consulta está em andamento, então um estado de carregamento é
  exibido e os novos dados não são apresentados como concluídos.

### US-02

- Dado que o viajante seleciona uma cidade válida, quando a consulta termina,
  então o sistema exibe hoje e os quatro dias seguintes.
- Cada dia da previsão exibe dia da semana, data, temperaturas mínima e máxima
  e condição meteorológica.
- As datas exibidas correspondem ao fuso horário da cidade selecionada.
- Quando fornecida pela fonte, a probabilidade máxima diária de precipitação é
  exibida para cada dia correspondente.

### US-03

- Dado que a previsão da cidade foi carregada, então a condição meteorológica
  de cada dia é apresentada em pt-BR.
- Quando a fonte fornecer probabilidade de precipitação, esse dado é exibido
  para cada dia correspondente.

### US-04

- Dado que existem cidades com o mesmo nome, então os resultados exibem país e,
  quando disponível, estado ou região.
- Quando o usuário seleciona um resultado, então os dados meteorológicos
  exibidos correspondem às coordenadas da localidade selecionada.

### US-05

- Ao abrir a aplicação, Celsius é a unidade selecionada por padrão.
- Quando o usuário alterna para Fahrenheit, os valores atuais e da previsão
  passam a ser exibidos em Fahrenheit.
- A unidade ativa fica visível junto aos valores de temperatura.
- As temperaturas exibidas são arredondadas para o inteiro mais próximo.

### US-06

- Dado que a rede ou a fonte de dados falha, então o sistema exibe uma mensagem
  clara informando que a consulta não foi concluída.
- A mensagem de erro oferece uma ação de nova tentativa.
- Se a geocodificação falhar, a nova tentativa repete a busca textual.
- Se a consulta meteorológica falhar, a nova tentativa usa as coordenadas da
  cidade selecionada.
- Ao executar nova tentativa com sucesso, o sistema substitui o estado de erro
  pelos dados atualizados.

### US-07

- Dado que a busca não retorna localidades, então o sistema informa que
  nenhuma cidade foi encontrada.
- A mensagem de ausência de resultados permite que o usuário altere o nome e
  envie uma nova busca.

## Non-Functional Requirements

### NFR-01 — Responsividade

A interface deve adaptar seu layout, espaçamento, legibilidade e controles a
telas pequenas, médias e grandes, sem perda das informações essenciais.

### NFR-02 — Desempenho

Em condições normais de rede e disponibilidade da fonte de dados, pelo menos
95% das consultas devem apresentar os dados meteorológicos em até 5 segundos
após o envio da busca pelo usuário. A métrica inclui geocodificação, consulta
meteorológica e apresentação do resultado.

### NFR-03 — Acessibilidade

A experiência deve seguir como referência as diretrizes WCAG 2.2 nível AA,
incluindo contraste adequado, textos legíveis, nomes acessíveis para
representações visuais, navegação clara e suporte à navegação por teclado.

Além disso:

- Todos os controles devem ser operáveis por teclado e ter foco visível.
- O campo de busca deve possuir label associado.
- Mensagens de erro devem ser associadas ao campo quando aplicável.
- Estados de carregamento e atualização dos resultados devem ser comunicados
  adequadamente a tecnologias assistivas, sem roubar o foco do usuário.
- Ícones decorativos não devem gerar ruído para leitores de tela; ícones
  informativos devem possuir nome acessível.

### NFR-04 — Clareza de mensagens

Mensagens de carregamento, ausência de resultados e erro devem ser claras,
compreensíveis e não devem expor detalhes técnicos desnecessários.

### NFR-05 — Consistência

Os mesmos dados, estados e controles devem apresentar comportamento previsível
em diferentes tamanhos de tela e durante a troca de cidade ou unidade.

### NFR-06 — Disponibilidade

A disponibilidade da aplicação deve ser compatível com o ambiente de
hospedagem escolhido. Indisponibilidades da fonte externa devem ser tratadas
como falhas de consulta e não como dados meteorológicos válidos.

Para produção, a meta de disponibilidade da aplicação é de 99,5% por mês,
excluindo indisponibilidades comprovadas da fonte externa.

### NFR-08 — Timeout

Cada etapa de comunicação com a fonte externa deve ser encerrada após 10
segundos sem resposta. O usuário deve receber a mensagem de timeout e uma ação
de nova tentativa.

### NFR-09 — Compatibilidade de browsers

A produção deve suportar as duas versões mais recentes de Chrome, Edge,
Firefox e Safari em desktop, além das versões atuais de Chrome para Android e
Safari para iOS.

### NFR-07 — Dados opcionais

Dados opcionais que não forem fornecidos pela fonte não devem ser inventados,
estimados ou substituídos por valores enganosos. O campo deve ser omitido ou
exibido como “Não disponível”, conforme definido para o componente.

## Edge Cases

- **String vazia:** quando o campo de busca estiver vazio ou contiver somente
  espaços, não iniciar a consulta e orientar o usuário a informar uma cidade.
- **Cidade inexistente:** quando o usuário informar um nome que não corresponde
  a uma cidade conhecida, informar que a cidade não foi encontrada e manter o
  campo disponível para nova tentativa.
- **Caracteres especiais:** aceitar nomes com acentos, hífens, apóstrofos e
  espaços quando suportados pela fonte; rejeitar ou tratar com mensagem clara
  caracteres que não formem uma consulta válida, sem quebrar a interface.
- **Sem resultados de geocoding:** quando a busca retornar uma lista vazia,
  informar que nenhuma localidade foi encontrada e permitir editar e reenviar a
  consulta.
- **Resultados ambíguos:** mostrar país e região para que o usuário escolha a
  localidade correta.
- **Busca em andamento:** exibir carregamento e impedir que o estado anterior
  seja confundido com o resultado novo.
- **Nova busca durante consulta ativa:** a resposta anterior não pode substituir
  o resultado da busca mais recente.
- **Falha de API ou de rede:** exibir erro amigável, sem detalhes técnicos,
  identificar que a consulta não foi concluída e disponibilizar retry para a
  etapa que falhou.
- **Timeout:** encerrar a espera após o limite definido, exibir uma mensagem
  de tempo excedido e oferecer nova tentativa.
- **Rate limiting:** informar que a consulta está temporariamente indisponível
  e orientar o usuário a tentar novamente depois.
- **Resposta parcial:** apresentar os dados válidos recebidos, sinalizar os
  campos opcionais ausentes como “Não disponível” ou omiti-los conforme o
  componente, e não inventar valores.
- **Código meteorológico desconhecido:** exibir “Condição meteorológica não
  disponível” e não exibir o código técnico.
- **Troca de unidade durante carregamento:** aplicar a unidade escolhida aos
  dados assim que a consulta for concluída.
- **Fuso horário da cidade:** solicitar o fuso da localidade e evitar afirmar
  horários de observação que não possam ser determinados.

## Production Decisions

As decisões abaixo encerram as pendências necessárias para a disponibilização
em produção.

- O produto será tratado como comercial para fins de uso da Open-Meteo; será
  contratado um plano ou endpoint compatível antes da publicação.
- Credenciais e limites da fonte serão gerenciados no backend ou em camada
  equivalente, sem expor credenciais ao navegador.
- A atribuição da Open-Meteo será exibida em todas as telas, inclusive no
  estado inicial e nas mensagens de erro.
- O timeout de cada etapa externa será de 10 segundos.
- A meta mensal de disponibilidade da aplicação será 99,5%, excluindo falhas
  da fonte externa.
- O suporte oficial seguirá as duas versões mais recentes de Chrome, Edge,
  Firefox e Safari em desktop e as versões atuais de Chrome para Android e
  Safari para iOS.
- A preferência de unidade será mantida somente durante a sessão.
- O MVP não terá analytics, cookies não essenciais ou coleta de dados pessoais.

## Assumptions

- A fonte de dados do MVP será Open-Meteo, usando um plano ou endpoint
  compatível com uso comercial.
- A atribuição exigida pela fonte será apresentada no produto.
- Os limites e as condições de uso da Open-Meteo serão validados antes da
  disponibilização e monitorados em produção.
- “Cinco dias” significa hoje e os quatro dias seguintes, calculados no fuso
  horário da localidade selecionada.
- Celsius será a unidade padrão; Fahrenheit estará disponível como alternativa.
- A interface será disponibilizada em pt-BR.
- O produto não exigirá autenticação.
- O produto não persistirá dados pessoais ou cidades no servidor.
- A preferência de unidade será mantida somente durante a sessão.
- A busca será manual, acionada pelo botão ou pelo envio do formulário.
- A previsão será diária, sem intervalos horários no MVP.
- O uso principal ocorrerá em consultas rápidas e recorrentes em navegador.

## Risks

| Risco | Probabilidade | Impacto | Mitigação |
| --- | --- | --- | --- |
| Rate limiting ou bloqueio temporário da API | Média | Alto | Controlar a frequência de requisições, evitar buscas automáticas durante a digitação, tratar o limite excedido com mensagem amigável e permitir nova tentativa posterior. |
| Dados de localização incorretos ou cidade ambígua | Média | Alto | Exibir país e região nos resultados, usar coordenadas da localidade selecionada e permitir escolha explícita entre resultados semelhantes. |
| Inconsistência visual ou de interação entre dispositivos | Média | Médio | Validar a experiência em diferentes tamanhos de tela, manter padrões visuais consistentes e assegurar navegação por teclado. |
| Falha de rede ou indisponibilidade da API | Alta | Alto | Aplicar timeout, exibir erro compreensível, preservar o contexto da consulta e oferecer retry específico para a etapa que falhou. |
| Latência elevada | Média | Alto | Exibir carregamento imediatamente, limitar resultados, monitorar o tempo total e manter a meta de 5 segundos para pelo menos 95% das consultas normais. |
| Interpretação incorreta da unidade | Média | Médio | Exibir a unidade junto a cada valor, converter na apresentação e aplicar arredondamento definido. |
| Uso incompatível com os termos da fonte | Média | Alto | Validar antes da publicação se o uso é comercial, adotar plano compatível quando necessário e exibir a atribuição exigida. |

## Out of Scope

Não fazem parte do MVP:

- Autenticação, cadastro ou perfis de usuário.
- Persistência de cidades, dados pessoais ou histórico no servidor.
- Favoritos e lembrança automática da última cidade.
- Geolocalização automática.
- Funcionamento offline ou exibição de dados em cache.
- Previsão em intervalos horários.
- Dados adicionais não definidos no conjunto mínimo, como vento, umidade,
  índice UV e sensação térmica.
- Analytics, cookies não essenciais ou coleta de dados pessoais, até que
  requisitos de privacidade sejam definidos.
- Acesso direto à fonte externa pelo navegador; a produção usará backend ou
  camada equivalente para proteger credenciais e controlar limites.

## Open Questions

Não há perguntas abertas que bloqueiem o desenvolvimento ou a publicação do
MVP. Decisões futuras, como favoritos, cache e persistência da unidade, podem
ser tratadas em uma nova versão do produto.