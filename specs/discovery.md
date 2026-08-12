# Discovery — Weather App

## Contexto

A empresa solicitou uma aplicação web de previsão do tempo para permitir que usuários consultem condições climáticas de cidades e acompanhem a previsão de curto prazo de forma simples e acessível. O produto deve priorizar leitura rápida, clareza na apresentação dos dados e bom desempenho em dispositivos móveis.

O contexto do projeto indica um aplicativo de consulta imediata de dados meteorológicos, com foco em usabilidade e velocidade. A solução deve funcionar sem autenticação e sem persistência de dados pessoais ou cidades no servidor, sendo orientada para o uso frequente e direto em navegador.

## Personas

As personas abaixo representam os principais contextos de uso da aplicação e
servirão como base para a definição das user stories da especificação.

| Persona | Objetivo principal |
| --- | --- |
| Pessoa que decide a roupa do dia | Consultar rapidamente o clima atual e a previsão da própria cidade para escolher roupas e se preparar para a rotina. |
| Viajante que planeja a semana | Pesquisar uma cidade de destino e verificar a previsão dos próximos cinco dias para organizar passeios, deslocamentos e bagagem. |
| Pessoa que trabalha ou estuda ao ar livre | Conferir as condições meteorológicas e a probabilidade de chuva antes de iniciar atividades externas, repetindo a consulta quando necessário. |

## Requisitos Funcionais

Os requisitos a seguir descrevem comportamentos que o sistema deve prover ao usuário e, portanto, são classificados como funcionais.

- RF-01: O usuário deve poder buscar cidades por nome.
- RF-02: Após a seleção de uma cidade válida, o sistema deve exibir as condições climáticas atuais dessa cidade.
- RF-03: Após a seleção de uma cidade válida, o sistema deve exibir a previsão meteorológica para o dia atual e os quatro dias seguintes.
- RF-04: O usuário deve poder alternar entre Celsius e Fahrenheit.
- RF-05: Ao selecionar uma cidade válida nos resultados da busca, o sistema deve atualizar os dados de clima atual e previsão para a cidade selecionada.
- RF-06: Quando a consulta falhar por indisponibilidade de rede ou erro da API, o sistema deve informar o usuário e permitir uma nova tentativa.
- RF-07: Enquanto uma consulta estiver em andamento, o sistema deve exibir um estado de carregamento e não deve apresentar os novos dados como concluídos até que a consulta seja finalizada.

## Requisitos Não-Funcionais

Os requisitos abaixo definem atributos de qualidade, desempenho e experiência, e não descrevem uma funcionalidade específica do produto.

- RNF-01: A interface deve ser responsiva e adaptar-se a telas pequenas, médias e grandes.
- RNF-02: Em condições normais de conexão e disponibilidade da API, a aplicação deve apresentar o resultado da consulta em até 5 segundos após o início da busca.
- RNF-03: A experiência deve ser acessível, com contraste adequado, textos legíveis e navegação clara.
- RNF-04: A aplicação deve apresentar disponibilidade compatível com o ambiente de hospedagem utilizado, excluindo indisponibilidades do provedor externo.
- RNF-05: As mensagens de erro devem ser claras, compreensíveis e não expor detalhes técnicos desnecessários.
- RNF-06: A interface deve manter consistência visual e previsibilidade durante a interação do usuário.

## Riscos

| Risco | Probabilidade | Impacto | Mitigação |
| --- | --- | --- | --- |
| Rate limiting ou bloqueio temporário da API | Média | Alto | Controlar a frequência de requisições, evitar buscas automáticas durante a digitação, tratar respostas de limite excedido com mensagem amigável e orientar nova tentativa. |
| Dados de localização incorretos ou cidade ambígua | Média | Alto | Exibir país, estado ou região nos resultados; validar latitude e longitude retornadas antes de consultar a previsão e permitir que o usuário escolha a localidade correta. |
| Inconsistência visual e de interação entre dispositivos | Média | Médio | Usar layout responsivo, componentes e tokens visuais consistentes; validar a interface em telas pequenas, médias e grandes, com navegação por teclado. |
| Falha de rede ou indisponibilidade da API | Alta | Alto | Definir timeout, preservar os dados anteriores durante a nova consulta, exibir erro compreensível e disponibilizar uma ação de nova tentativa. |
| Latência elevada nas consultas | Média | Alto | Aplicar timeout configurável, exibir estado de carregamento imediatamente, limitar resultados da busca e monitorar o tempo de resposta para manter a meta de até 5 segundos. |
| Interpretação incorreta da unidade de temperatura | Média | Médio | Exibir claramente a unidade selecionada ao lado dos valores e manter a unidade selecionada durante a interação. |

## Perguntas em Aberto (Open Questions)

As perguntas abaixo representam decisões ainda pendentes. Cada uma registra o
impacto de permanecer sem definição e uma recomendação para orientar a próxima
etapa.

| Pergunta | Impacto se permanecer sem resposta | Recomendação |
| --- | --- | --- |
| Qual é o escopo exato da busca: apenas cidades principais, ou também regiões, países e localidades específicas? | Pode gerar resultados ambíguos e retrabalho no fluxo de seleção. | Definir busca por cidade com país/região nos resultados e tratar nomes duplicados explicitamente. |
| Quais são os limites de requisição, as condições de uso e a disponibilidade esperada da Open-Meteo? | Pode causar bloqueios, comportamento instável ou custos inesperados em produção. | Validar limites e termos do serviço antes da implementação e aplicar timeout, tratamento de erro e eventual controle de requisições. |
| A aplicação deve suportar geolocalização automática com base na localização do usuário? | Afeta o fluxo inicial, permissões do navegador, privacidade e experiência mobile. | Manter a busca manual como fluxo principal e decidir geolocalização como funcionalidade opcional. |
| A interface deve permitir salvar cidades favoritas ou lembrar a última cidade pesquisada? | Impacta o escopo, o armazenamento local e os fluxos de retorno ao aplicativo. | Excluir favoritos da primeira versão; avaliar apenas após validar o uso da busca principal. |
| O produto deve exibir dados adicionais como vento, umidade, índice UV e sensação térmica? | Pode aumentar a complexidade visual e exigir novos campos da API. | Definir um conjunto mínimo de dados para o MVP: temperatura, condição climática e previsão diária. |
| Quais browsers, sistemas operacionais e tamanhos de tela precisam ser suportados oficialmente? | Impede definir uma matriz de testes e pode causar falhas de compatibilidade. | Priorizar versões atuais de Chrome, Edge e Safari em desktop e mobile, confirmando a matriz com stakeholders. |
| A unidade selecionada pelo usuário deve ser mantida apenas durante a sessão ou lembrada pelo navegador? | Define o comportamento de retorno e se será necessário usar armazenamento local. | Começar com preferência apenas durante a sessão; persistência no navegador deve ser uma decisão explícita de UX. |
| O resultado de uma consulta deve ser exibido por dia ou em intervalos horários? | Muda o modelo de dados, o layout e o significado da previsão de 5 dias. | Usar previsão diária no MVP, salvo necessidade de intervalos horários identificada pelos stakeholders. |
| Qual fuso horário deve ser usado para exibir datas e horários? | Pode exibir previsão no dia errado para usuários e localidades diferentes. | Usar o fuso horário da cidade consultada, conforme retornado pela fonte de dados. |
| A aplicação deve funcionar offline ou exibir a última consulta em cache? | Influencia arquitetura, validade dos dados e mensagens de desatualização. | Não oferecer suporte offline no MVP; considerar cache somente como evolução futura. |
| Qual deve ser o comportamento para cidade não encontrada, consulta vazia, timeout ou API indisponível? | Pode deixar o usuário sem orientação e gerar implementações inconsistentes. | Definir estados distintos para entrada inválida, ausência de resultados, carregamento, timeout e erro com retry. |
| O que deve acontecer quando uma nova busca começar enquanto já existe um resultado na tela? | Pode causar perda inesperada do resultado anterior ou deixar o usuário sem contexto durante o carregamento. | Definir em UX se o resultado anterior permanece visível, é substituído por skeleton ou é limpo; em caso de erro, definir se ele será restaurado. |
| Qual meta de disponibilidade deve ser adotada após definir o ambiente de hospedagem? | O RNF-04 não pode ser validado objetivamente sem uma métrica e um período. | Definir uma meta mensal de disponibilidade junto com a escolha de hospedagem, excluindo a indisponibilidade da API externa. |
| A aplicação terá analytics, cookies ou qualquer coleta de dados? | Pode criar requisitos de consentimento, privacidade e documentação. | Não coletar dados pessoais no MVP; registrar qualquer exceção antes da implementação. |
| Como a busca deve funcionar: durante a digitação, após envio, com autocomplete e com quantos resultados? | Pode gerar experiências inconsistentes e dificultar testes do fluxo principal. | Definir busca acionada por envio, resultados limitados e identificados por cidade e país/região; avaliar autocomplete depois. |
| Quais dados mínimos compõem o clima atual? | Pode resultar em uma tela incompleta ou em excesso de informação. | Considerar temperatura, condição climática, ícone e horário da observação como conjunto inicial; validar com produto. |
| Quais dados mínimos compõem cada dia da previsão? | Afeta o contrato da API, o modelo de dados e o layout. | Considerar temperatura mínima, máxima, condição climática, ícone e probabilidade de chuva como conjunto inicial; validar com produto. |
| Como os códigos meteorológicos da API serão apresentados ao usuário? | Códigos técnicos prejudicam compreensão, acessibilidade e localização da interface. | Criar um mapeamento de códigos para texto e ícones em pt-BR, com nomes acessíveis. |
| Qual deve ser o estado inicial ao abrir a aplicação? | Define o primeiro contato do usuário e pode exigir cidade padrão, geolocalização ou dados prévios. | Exibir busca vazia com instrução para pesquisar uma cidade; não solicitar geolocalização automaticamente no MVP. |
| Como o carregamento deve ser apresentado e depois de quanto tempo ocorre timeout? | Loading indefinido reduz confiança e deixa o comportamento de erro inconsistente. | Usar estado de carregamento explícito e timeout configurável; manter retry disponível após falha. |
| Qual padrão de acessibilidade será adotado? | Sem um padrão, a avaliação de acessibilidade fica subjetiva. | Avaliar e aprovar formalmente a adoção das diretrizes WCAG 2.2 nível AA. |
| Quais versões mínimas de browsers, sistemas operacionais e telas serão suportadas? | A recomendação genérica não cria uma matriz objetiva de desenvolvimento e QA. | Registrar uma matriz oficial de suporte antes dos testes E2E, incluindo Chrome, Edge, Safari, Firefox, Android, iOS e tablets conforme decisão dos stakeholders. |
| A disponibilidade da aplicação e a capacidade de entregar dados meteorológicos devem ser medidas separadamente? | Um servidor disponível ainda pode não conseguir entregar dados se a API externa falhar. | Medir disponibilidade da aplicação separadamente e definir comportamento de degradação para indisponibilidade da API. |
| Quais regras de privacidade, LGPD, cookies, logs, IP e retenção se aplicam? | Analytics, geolocalização e armazenamento local podem exigir consentimento e documentação. | Confirmar com o responsável legal/produto se haverá coleta; manter o MVP sem analytics e sem dados pessoais por padrão. |

## Decisões

As decisões abaixo estão fechadas para orientar a elaboração da especificação.
As validações operacionais da fonte de dados e as demais questões de evolução
continuam registradas nas perguntas em aberto quando aplicável.

| Tema | Status | Decisão | Justificativa |
| --- | --- | --- | --- |
| Fonte de dados | Decidida | Usar Open-Meteo, sem API key. | Reduz a complexidade de configuração e permite consultas meteorológicas sem exigir cadastro ou gerenciamento de credenciais no MVP. |
| Janela da previsão | Decidida | Interpretar “5 dias” como hoje + quatro dias seguintes. | Define um período objetivo para o contrato da API, o layout e os critérios de aceite. |
| Unidade padrão | Decidida | Usar Celsius. | É a unidade mais adequada ao público esperado em pt-BR e mantém o comportamento inicial previsível. |
| Autenticação | Decidida | Não exigir autenticação. | O produto deve permitir consultas rápidas e diretas, sem cadastro ou barreira de entrada. |
| Persistência no servidor | Decidida | Não persistir dados pessoais ou cidades no servidor. | Mantém o escopo simples e reduz responsabilidades de privacidade e armazenamento no MVP. |
| Idioma da UI | Decidida | Disponibilizar a interface em pt-BR. | Alinha textos, mensagens de erro e apresentação dos dados ao público-alvo definido. |
| Favoritos e última cidade | Proposta | Fora do MVP inicial; reavaliar após validar a busca principal. |
| Geolocalização automática | Pendente | Não será iniciada automaticamente até decisão de produto e privacidade. |
| Offline/cache | Proposta | Fora do MVP inicial; considerar como evolução futura. |
| Persistência da unidade | Pendente | Definir se dura apenas a sessão ou se será armazenada no navegador. |
| Granularidade | Proposta | Previsão diária no MVP, sem intervalos horários. |
| Dados do clima atual | Proposta | Temperatura, condição climática, ícone e horário da observação; validar com produto. |
| Dados da previsão diária | Proposta | Temperatura mínima, máxima, condição climática, ícone e probabilidade de chuva; validar com produto. |
| Analytics e cookies | Pendente | Confirmar necessidade e requisitos de privacidade antes de implementar. |

## Suposições (Assumptions)

- A aplicação será uma web app sem autenticação.
- A fonte de dados será Open-Meteo, sem API key; seus limites, atribuição e condições de uso aplicáveis ao produto ainda devem ser validados.
- A unidade padrão será Celsius.
- A previsão de 5 dias será interpretada como hoje + 4 dias seguintes.
- A interface será disponibilizada em pt-BR.
- O sistema não terá persistência de dados pessoais ou cidades no servidor; os dados meteorológicos serão consultados em tempo real.
- O uso principal ocorrerá em consultas rápidas e recorrentes de clima local ou por cidade.
- O produto será focado em experiência simples e direta, sem necessidade de cadastro ou painéis complexos.

## Resumo da classificação

O briefing descreve principalmente funcionalidades de busca, visualização do clima atual e previsão de curto prazo, além da troca de unidade de temperatura. Os requisitos não-funcionais mais relevantes para o projeto são responsividade, performance, acessibilidade e robustez em cenários de falha de rede ou indisponibilidade da API.
