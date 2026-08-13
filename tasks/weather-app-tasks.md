# Backlog de Tarefas — Weather App

## Visão geral

Este backlog foi revisado para reduzir acoplamento entre camadas e garantir que cada tarefa seja pequena, verificável e executável de forma isolada. Nenhuma tarefa combina UI, domínio e testes em uma mesma unidade; cada item exige no máximo 1–2 arquivos principais relevantes e tem critérios de aceite objetivos.

## Ordem e dependências

A ordem do backlog respeita a arquitetura do produto e a dependência entre camadas:

1. `T-01` define os contratos de domínio usados por toda a aplicação.
2. `T-02`, `T-03` e `T-04` implementam validações e utilitários puramente locais.
3. `T-05`, `T-06` e `T-07` dependem dos tipos e utilitários, e fornecem a integração com a API.
4. `T-08` a `T-11` constroem o estado e o fluxo de busca, consumindo serviços e regras puras.
5. `T-12` a `T-15` implementam a UI que consome o hook e os dados preparados.
6. `T-16` e `T-17` validam a lógica e o comportamento observável do produto final.

Dependência direta por camada:
- Tipos: `T-01`
- Utilitários: `T-02`, `T-03`, `T-04` → dependem de `T-01`
- Serviços: `T-05`, `T-06`, `T-07` → dependem de `T-01` e, quando necessário, de utilitários
- Hook: `T-08` a `T-11` → dependem de serviços e utilitários
- UI: `T-12` a `T-15` → dependem do hook e dos dados finais
- Testes: `T-16` e `T-17` → dependem da base implementada e da UI validada

## Entrega 1 — Contratos e utilitários de domínio

### T-01 — Definir tipos de domínio compartilhados
- Status: Pendente
- Dependências: nenhuma
- Arquivos prováveis: `src/types/weather.ts`, `src/types/api.ts`
- Rastreabilidade: FR-03, FR-04, FR-05, FR-06, FR-08
- Critérios de aceite:
  1. O arquivo exporta `City`, `CurrentWeather`, `ForecastDay`, `WeatherData`, `Unit` e `WeatherError` com tipos explícitos.
  2. `City.latitude` e `City.longitude` são obrigatórios; `countryCode`, `region` e `observedAt` permanecem opcionais.
  3. `WeatherData.forecast` exige `ForecastDay[]` com a estrutura e a semântica de cinco dias.
  4. A revisão do código confirma que os tipos são reaproveitados sem duplicação ou dependência da UI.

### T-02 — Implementar validação de entrada e normalização de texto
- Status: Pendente
- Dependências: T-01
- Arquivos prováveis: `src/lib/validation.ts`
- Rastreabilidade: FR-01, FR-02, FR-06
- Critérios de aceite:
  1. A função rejeita string vazia ou composta somente por espaços.
  2. A entrada normalizada usa `trim()` sem alterar letras ou acentos válidos (conforme edge cases).
  3. Quando a entrada é inválida, o retorno é explícito e não aciona busca.
  4. Um teste unitário isolado cobre entradas vazias, com somente espaços e espaços redundantes.

### T-03 — Implementar conversão Celsius/Fahrenheit
- Status: Pendente
- Dependências: T-01
- Arquivos prováveis: `src/lib/temperature.ts`
- Rastreabilidade: FR-05, FR-11
- Critérios de aceite:
  1. A função converte Celsius para Fahrenheit usando a fórmula `(celsius * 9 / 5) + 32`.
  2. O resultado é arredondado para o inteiro mais próximo, sem casas decimais.
  3. O valor em Celsius armazenado no domínio não é alterado pela conversão.
  4. Um teste unitário confirma ao menos 3 cenários: zero, temperatura positiva e negativa.

### T-04 — Implementar formatação de data, hora e mapeamento WMO
- Status: Pendente
- Dependências: T-01
- Arquivos prováveis: `src/lib/date.ts`, `src/lib/weatherCode.ts`
- Rastreabilidade: FR-03, FR-04, FR-11, NFR-03
- Critérios de aceite:
  1. A função de data formata datas no timezone da cidade em pt-BR.
  2. A função de horário produz strings no formato `HH:mm` no fuso horário da cidade.
  3. O mapeamento WMO converte códigos para texto descritivo e fornece a propriedade `accessibleLabel`.
  4. Códigos WMO desconhecidos retornam fallback para “Condição meteorológica não disponível” sem exibir falha interna.

## Entrega 2 — Integração externa e serviços

### T-05 — Implementar cliente HTTP com timeout e classificação de erro
- Status: Pendente
- Dependências: T-01
- Arquivos prováveis: `src/services/weatherApiClient.ts`
- Rastreabilidade: FR-08, NFR-02, NFR-06, NFR-08
- Critérios de aceite:
  1. A central da API usa timeout rigoroso de 10 segundos, abortando e tratando a falha (NFR-08).
  2. Erros de rede, timeout, rate limit e respostas malformadas são transformados em `WeatherError`.
  3. O erro categoriza corretamente a origem (stage e code) para futura visualização.
  4. Detalhes de infraestrutura da API (como stacktraces) não vazam no retorno.

### T-06 — Implementar serviço de geocodificação
- Status: Pendente
- Dependências: T-01, T-02, T-05
- Arquivos prováveis: `src/services/geocodingService.ts`
- Rastreabilidade: FR-01, FR-02, FR-09
- Critérios de aceite:
  1. Utiliza a URL formatada com os parâmetros requisitados (nome, count=5 e language=pt).
  2. Normaliza um vetor de até 5 `City` mantendo a ordem correta, e preservando acentuações.
  3. `results` vazio (sem localidades) retorna um array vazio (nenhum erro gerado).
  4. Repassa os erros transformados do `weatherApiClient` marcando o evento com stage `geocoding`.

### T-07 — Implementar serviço de previsão meteorológica
- Status: Pendente
- Dependências: T-01, T-03, T-04, T-05
- Arquivos prováveis: `src/services/weatherService.ts`
- Rastreabilidade: FR-03, FR-04, FR-11, NFR-07
- Critérios de aceite:
  1. A requisição utiliza latitude, longitude, `forecast_days=5` e requer dados via unidade primária `celsius`.
  2. Garante a normalização com a criação de `CurrentWeather` e array com `ForecastDay[]` (exatamente 5 elementos).
  3. Campos estritamente ausentes ou não informados não são criados (regra NFR-07 de dados opcionais não inventados).
  4. Lista `< 5` gera recusa tratada localmente ou como erro de serviço.

## Entrega 3 — Estado do fluxo e controles de busca

### T-08 — Implementar estado inicial e transições do hook `useWeather`
- Status: Pendente
- Dependências: T-01, T-02, T-06, T-07
- Arquivos prováveis: `src/hooks/useWeather.ts`
- Rastreabilidade: FR-06, FR-07, FR-08, FR-12
- Critérios de aceite:
  1. O estado se inicializa em `idle` de forma purista (FR-12), sem queries, arrays e dados remanescentes ou automáticos pré-carregados.
  2. Implementa os subestados (`loading`, `success`, `empty`, `error`), definindo garantias contra condições duplas (e.g não ter erro com empty).
  3. Previne que requests abandonadas ou trocadas sobrescrevam um dado fresco (FR-07 contra respostas estagnadas).
  4. Permite manipulação dos estados pelo controle de componentes de interface sem sujar detalhes das requisições.

### T-09 — Implementar busca por cidade e atualização de resultados
- Status: Pendente
- Dependências: T-02, T-06, T-08
- Arquivos prováveis: `src/hooks/useWeather.ts`
- Rastreabilidade: FR-01, FR-02, FR-06, FR-07
- Critérios de aceite:
  1. `searchCity` valida a entrada antes de chamar o serviço de geocodificação.
  2. Quando a busca é válida, o estado entra em `loading` e `cities` é atualizado com os resultados.
  3. Quando a busca é vazia ou apenas espaços, o estado não dispara rede e permanece em `idle` ou `error` de validação apropriado.
  4. A seleção de cidade continua separada do processo de geocodificação, sem acoplar UI ao service.

### T-10 — Implementar seleção de localidade e carregamento do clima
- Status: Pendente
- Dependências: T-06, T-07, T-08, T-09
- Arquivos prováveis: `src/hooks/useWeather.ts`
- Rastreabilidade: FR-02, FR-03, FR-04, FR-06
- Critérios de aceite:
  1. A seleção inicia processamento da latitude e longitude, invocando o weather service (FR-02).
  2. Garante o cancelamento ou apagamento temporário do card visual anterior (volta ao `loading`).
  3. Com retorno, salva o payload para os 5 dias e status base na variável unida da UI.
  4. Bloqueia respostas anteriores se o usuário trocar cidade pela 2ª vez rapidamente.

### T-11 — Implementar retry e classificação de erro no fluxo principal
- Status: Pendente
- Dependências: T-05, T-06, T-07, T-08, T-09, T-10
- Arquivos prováveis: `src/hooks/useWeather.ts`
- Rastreabilidade: FR-08, NFR-02, NFR-06
- Critérios de aceite:
  1. A ação `retry` reconstrói exatamente a falha reportada para `geocoding` ou para local selecionado `weather`.
  2. Garante recusa explícita técnica (traduzindo network/timeout pra UI limpas).
  3. Previne que o estado caia em fatalismo no caso vazio `empty` (FR-09 já trata como listagem não erro).
  4. Mantém interface desimpedida de re-digitar durante o erro.

## Entrega 4 — Componentes de apresentação

### T-12 — Implementar formulário de busca e lista de cidades
- Status: Pendente
- Dependências: T-08, T-09, T-10
- Arquivos prováveis: `src/components/SearchForm.tsx`, `src/components/LocationResults.tsx`
- Rastreabilidade: FR-01, FR-02, FR-09, FR-12
- Critérios de aceite:
  1. O componente renderiza um campo com `label` associado e aceita envio por botão e `Enter`.
  2. A lista exibe no máximo cinco cidades na ordem recebida pela API.
  3. `SearchForm` e `LocationResults` apresentam feedback visual para `loading`, `empty` e `error` sem depender diretamente da API.
  4. A seleção de cidade chama o callback do hook e não acopla a interface ao serviço externo.

### T-13 — Implementar painel de clima atual e toggle de unidade
- Status: Pendente
- Dependências: T-03, T-08, T-12
- Arquivos prováveis: `src/components/CurrentWeather.tsx`, `src/components/UnitToggle.tsx`
- Rastreabilidade: FR-03, FR-05, FR-11, NFR-03
- Critérios de aceite:
  1. O painel exibe a temperatura atual em Celsius no estado e converte para Fahrenheit só na renderização.
  2. O toggle altera apenas `unit` e não dispara requisição nova, conforme o plano.
  3. `observedAt` e lables acessíveis respeitam o timezone da cidade e o locale pt-BR.
  4. O componente mantém o layout funcional em mobile e desktop sem quebrar a leitura.

### T-14 — Implementar lista de previsão de 5 dias
- Status: Pendente
- Dependências: T-04, T-08, T-12
- Arquivos prováveis: `src/components/ForecastList.tsx`
- Rastreabilidade: FR-03, FR-04, FR-11, NFR-03
- Critérios de aceite:
  1. A lista renderiza hoje + quatro dias seguintes em ordem cronológica.
  2. Cada item apresenta `date`, `minimumCelsius`, `maximumCelsius`, `condition` e precipitação quando disponível.
  3. A UI não renderiza dados incompletos como sucesso; ausência de campo opcional continua ausente ou em texto informativo.
  4. O componente usa textos em pt-BR e labels acessíveis para cada bloco meteorológico.

### T-15 — Implementar estados de carregamento, erro e atribuição da fonte
- Status: Pendente
- Dependências: T-11, T-12, T-13, T-14
- Arquivos prováveis: `src/components/LoadingState.tsx`, `src/components/ErrorState.tsx`, `src/components/Attribution.tsx`, `src/App.tsx`
- Rastreabilidade: FR-07, FR-08, FR-10, FR-12
- Critérios de aceite:
  1. Componentes limpos para anunciar transição para assistivos, usando ARIA roles apropriadas.
  2. Implementa e afixa `Attribution.tsx` estritamente na base de todos os painéis e `App`, resguardando FR-10.
  3. Visualizações do FR-12 acionam estado explícito que convida à digitação.
  4. Valida se o painel de erros aceitou a tentativa de recovery `retry`.

## Entrega 5 — Testes isolados e validação

### T-16 — Escrever testes unitários para utilitários e serviços
- Status: Pendente
- Dependências: T-02, T-03, T-04, T-05, T-06, T-07
- Arquivos prováveis: `tests/unit/*.test.ts`, `tests/unit/*.test.tsx`
- Rastreabilidade: FR-01, FR-03, FR-04, FR-05, FR-08, FR-11, NFR-02
- Critérios de aceite:
  1. Suítes específicas validam arredondamento unitário e fallback de WMO (FR-11).
  2. Sub-testes demonstram blindagem de timeout limit (NFR-08) cortando requisicões pendentes de falsabilidade via MSW ou Spy.
  3. Comprova repasse exato da mensagem pt-BR na normalização de falhas.
  4. Reduz arrays maiores vindos da API truncados no serviço corretamente em 5 elementos.

### T-17 — Escrever testes E2E para o fluxo principal do produto
- Status: Pendente
- Dependências: T-12, T-13, T-14, T-15, T-16
- Arquivos prováveis: `tests/e2e/*.spec.ts`, `playwright.config.ts`
- Rastreabilidade: FR-01, FR-02, FR-05, FR-06, FR-07, FR-08, FR-09, FR-10, FR-12
- Critérios de aceite:
  1. Suítes Playwright englobam todo o percurso (cidade -> select -> forecast) com verificação de carregamento (FR-07).
  2. Garante o edge-case FR-09 validando o retorno de interface p/ cidade nula.
  3. Cópia as ações visuais do FR-12 ao entrar na base crua do app, validando input habilitado.
  4. Executa na API matriz dos dispositivos (mobile) conforme as NFR arquitetônisadas sem truncamento das datas (FR-04).

## Sequência recomendada de execução

1. T-01 → T-02 → T-03 → T-04
2. T-05 → T-06 → T-07
3. T-08 → T-09 → T-10 → T-11
4. T-12 → T-13 → T-14 → T-15
5. T-16 → T-17

## Tabela de rastreabilidade requisito → tarefa(s)

| Requisito funcional | Tarefa(s) que cobrem | Observação |
| --- | --- | --- |
| FR-01 — Buscar cidades | T-02, T-06, T-09, T-12, T-16, T-17 | Validação de entrada, geocodificação e busca na UI. |
| FR-02 — Selecionar uma cidade | T-06, T-09, T-10, T-12, T-17 | Seleção da localidade correta e uso das coordenadas. |
| FR-03 — Exibir condições atuais | T-04, T-07, T-13, T-16, T-17 | Normalização de dados, renderização e testes observáveis. |
| FR-04 — Exibir previsão diária | T-04, T-07, T-14, T-16, T-17 | Cinco dias, datas e precipitação. |
| FR-05 — Alternar unidade de temperatura | T-03, T-13, T-17 | Conversão em apresentação e UI de unidade. |
| FR-06 — Atualizar os dados após seleção | T-08, T-10, T-13, T-17 | Loading e troca de cidade com dados novos. |
| FR-07 — Informar estados de carregamento | T-08, T-10, T-11, T-15, T-17 | Loading, stale response e estado de progresso. |
| FR-08 — Tratar falhas e permitir nova tentativa | T-05, T-11, T-15, T-16, T-17 | Retry, erros de rede/timeout/rate limit. |
| FR-09 — Tratar busca sem resultados | T-02, T-06, T-09, T-12, T-17 | Empty state e nova busca. |
| FR-10 — Exibir atribuição da fonte | T-15, T-17 | Atribuição visual e presença em telas. |
| FR-11 — Mapear condições meteorológicas | T-04, T-07, T-14, T-16, T-17 | Tradução de `weather_code` para texto acessível. |
| FR-12 — Apresentar estado inicial | T-08, T-12, T-15, T-17 | Busca vazia e instrução inicial. |

## Rastreabilidade de NFRs

- NFR-01, NFR-05, NFR-09: T-15, T-17
- NFR-02, NFR-06, NFR-08: T-05, T-11, T-16, T-17
- NFR-03, NFR-04, NFR-07: T-02, T-12, T-15, T-17

## Definition of Ready

Uma tarefa está pronta para implementação quando:
- a dependência imediata estiver concluída;
- houver contrato de entrada e saída bem definido;
- houver critério de aceite verificável e rastreável à spec;
- o conjunto de arquivos prováveis for pequeno e bem delimitado;
- o risco principal de mudança estiver mapeado.

## Definition of Done

A entrega do backlog estará concluída quando todas as tarefas estiverem priorizadas, verificáveis e alinhadas ao plano técnico, e cada item puder ser implementado, testado e validado sem misturar responsabilidades de domínio, UI ou testes.
