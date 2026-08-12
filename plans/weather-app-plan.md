# Plano Técnico — Weather App

## 1. Visão geral da arquitetura

A aplicação será uma SPA React + TypeScript, organizada em camadas simples:

```text
UI React
  -> estado do fluxo de busca
    -> serviços de aplicação
      -> backend ou camada equivalente de integração
        -> Open-Meteo Geocoding API
        -> Open-Meteo Weather API
```

O navegador não acessará a fonte externa diretamente em produção. A camada de
integração protegerá credenciais, controlará limites, aplicará timeout e
normalizará respostas. A UI receberá dados de domínio já preparados para
apresentação, sem depender de códigos ou formatos específicos da Open-Meteo.

O fluxo principal será:

1. Usuário informa uma cidade e envia o formulário.
2. A aplicação valida a entrada e consulta a geocodificação.
3. A UI exibe no máximo cinco localidades na ordem retornada pela relevância.
4. Usuário seleciona uma localidade.
5. A aplicação consulta o clima usando latitude, longitude e timezone
   selecionados.
6. A UI exibe condições atuais e cinco dias de previsão.
7. O usuário pode alternar a unidade sem nova consulta externa.

Requisitos relacionados: FR-01, FR-02, FR-03, FR-04, FR-05, FR-06, FR-07,
FR-08, FR-09, FR-10, FR-11, FR-12, NFR-01, NFR-03 e NFR-05.

## 2. Stack e justificativas

| Camada | Tecnologia | Justificativa |
| --- | --- | --- |
| Frontend | React + TypeScript strict | Componentização, tipagem dos contratos e compatibilidade com o repositório. |
| Build | Vite | Desenvolvimento rápido e build de SPA já previsto no projeto. |
| Estilos | Tailwind CSS | Responsividade e consistência visual conforme a stack definida. |
| Integração | Serviço HTTP no backend ou camada equivalente | Proteção de credenciais, controle de limites e isolamento da Open-Meteo. |
| Dados meteorológicos | Open-Meteo | Fonte decidida para geocodificação e previsão; uso comercial deve usar plano compatível. |
| Testes unitários | Vitest + Testing Library | Testes rápidos de funções, componentes e estados observáveis. |
| Testes E2E | Playwright | Validação dos fluxos de busca, seleção, loading, erro, retry e responsividade. |
| Lint e formatação | Biome | Ferramenta definida pelo projeto para qualidade e consistência. |
| Pacotes | pnpm | Gerenciador definido pelo projeto. |

O plano não introduz biblioteca adicional de gerenciamento global de estado.
O estado é pequeno e pertence ao fluxo principal da aplicação.

## 3. Estrutura do projeto

```text
src/
  components/
    SearchForm.tsx
    LocationResults.tsx
    CurrentWeather.tsx
    ForecastList.tsx
    UnitToggle.tsx
    LoadingState.tsx
    ErrorState.tsx
    Attribution.tsx
  hooks/
    useWeatherSearch.ts
  services/
    geocodingService.ts
    weatherService.ts
    weatherApiClient.ts
  types/
    location.ts
    weather.ts
    api.ts
  utils/
    weatherCode.ts
    temperature.ts
    date.ts
  App.tsx
  main.tsx

tests/
  unit/
  components/
  e2e/
```

Responsabilidades:

- `components/`: apresentação e interação acessível; um componente por arquivo.
- `hooks/`: coordenação do fluxo de busca e consulta, sem renderização direta.
- `services/`: acesso a dados, timeout, normalização e tratamento de respostas.
- `types/`: contratos compartilhados entre UI, serviços e testes.
- `utils/`: funções puras para conversão, datas e mapeamento meteorológico.
- `tests/`: testes unitários, de componentes e E2E derivados dos critérios.

## 4. Modelo de dados

### Localidade

```ts
type Location = {
  id: number;
  name: string;
  country: string;
  region?: string;
  latitude: number;
  longitude: number;
  timezone: string;
};
```

### Condição atual

```ts
type CurrentWeather = {
  temperatureCelsius: number;
  weatherCode: number;
  description: string;
  accessibleLabel: string;
  observedAt?: string;
};
```

`observedAt`, quando existente, deve ser apresentado no timezone da localidade
e no formato `HH:mm`.

### Previsão diária

```ts
type DailyForecast = {
  date: string;
  minimumCelsius: number;
  maximumCelsius: number;
  weatherCode: number;
  description: string;
  accessibleLabel: string;
  precipitationProbability?: number;
};
```

### Resposta de clima

```ts
type WeatherReport = {
  location: Location;
  current: CurrentWeather;
  daily: DailyForecast[];
  fetchedAt: string;
};
```

`daily` deve conter exatamente cinco itens após a normalização bem-sucedida.
Campos opcionais ausentes permanecem ausentes ou são apresentados como “Não
disponível”; nunca recebem valor inventado.

### Unidade e estado do fluxo

```ts
type TemperatureUnit = 'celsius' | 'fahrenheit';

type RequestStatus = 'idle' | 'loading' | 'success' | 'empty' | 'error';

type WeatherErrorStage = 'geocoding' | 'weather';
```

O estado da tela deve manter, no mínimo, termo de busca, resultados, localidade
selecionada, relatório meteorológico, unidade ativa, status e etapa do erro.

## 5. Contrato externo e fluxo de dados

### Geocodificação

Entrada: nome textual normalizado após validação de vazio.

Saída necessária: nome, país, região quando disponível, latitude, longitude e
timezone. O serviço deve limitar a resposta de domínio a cinco localidades,
preservando a ordem de relevância recebida.

### Weather

Entrada: latitude, longitude, timezone da localidade selecionada e janela de
cinco dias.

Campos externos usados:

- Condições atuais: temperatura e `weather_code`.
- Diário: data, `temperature_2m_min`, `temperature_2m_max`, `weather_code` e
  `precipitation_probability_max`.

A integração deve solicitar Celsius como unidade de origem, timezone local e
cinco dias explícitos. A conversão para Fahrenheit ocorre na camada de
apresentação.

### Normalização

Os serviços devem converter as respostas externas para os tipos de domínio.
Componentes não devem conhecer nomes de campos da Open-Meteo nem códigos WMO.
Respostas inválidas ou incompatíveis devem resultar em erro compreensível.

## 6. Gerenciamento de estado

O estado ficará no componente raiz ou em `useWeatherSearch`, com atualizações
explícitas por evento:

| Evento | Transição esperada |
| --- | --- |
| Aplicação aberta | `idle`, termo vazio, sem relatório e instrução inicial. |
| Busca enviada | validação; depois `loading` de geocodificação. |
| Geocodificação sem resultados | `empty`, resultados vazios e nova busca disponível. |
| Localidade selecionada | `loading` de weather, relatório anterior removido. |
| Weather concluído | `success`, relatório com cinco dias. |
| Falha | `error`, mensagem amigável, etapa identificada e retry. |
| Troca de unidade | mesma consulta, apenas mudança de apresentação. |

Cada busca deve possuir um identificador de requisição ou mecanismo equivalente
para descartar respostas obsoletas. Somente a resposta da busca mais recente
pode alterar o estado.

## 7. Estados de UI e tratamento de erros

### Estado inicial

Exibir campo vazio, instrução de busca e atribuição da fonte. Não disparar
geolocalização ou consulta automática.

### Validação

Entrada vazia ou composta apenas por espaços não dispara rede. A mensagem deve
orientar o usuário a informar uma cidade e manter o foco no campo quando
apropriado.

### Carregamento

O loading deve ser visível e anunciado adequadamente para tecnologia assistiva.
Ao trocar de cidade, o conteúdo anterior é substituído pelo loading identificado
com a nova localidade.

### Sem resultados

Exibir mensagem específica para lista vazia de geocodificação, manter o campo
editável e permitir nova submissão.

### Erros

- Geocoding: erro de rede, timeout, rate limiting ou resposta inválida; retry
  repete o termo textual.
- Weather: erro de rede, timeout, rate limiting ou resposta parcial inválida;
  retry repete a consulta pelas coordenadas selecionadas.
- Timeout: 10 segundos por etapa externa.
- Mensagens: pt-BR, sem detalhes técnicos desnecessários.

Respostas parciais podem renderizar dados válidos apenas quando os campos
obrigatórios estão presentes. Campos opcionais ausentes são omitidos ou exibidos
como “Não disponível”.

## 8. Acessibilidade e apresentação

- Usar `label` associado ao campo de busca.
- Permitir envio por botão e Enter.
- Garantir foco visível e operação por teclado em todos os controles.
- Usar regiões de anúncio para loading, erro e atualização dos resultados sem
  mover o foco de forma inesperada.
- Marcar ícones decorativos como não informativos para leitores de tela.
- Fornecer nome acessível para ícones meteorológicos informativos.
- Exibir temperatura arredondada e unidade em cada contexto necessário.
- Formatar datas no locale pt-BR e horários como `HH:mm` no timezone local.
- Exibir atribuição em todas as telas, inclusive estado inicial e erro.

## 9. Estratégia de testes

### Testes unitários

Cobrir funções puras e serviços:

- Conversão Celsius/Fahrenheit e arredondamento.
- Mapeamento de todos os agrupamentos WMO e fallback desconhecido.
- Formatação de datas e horários por timezone.
- Validação de string vazia e caracteres suportados.
- Normalização de localidades e respostas meteorológicas.
- Limite de cinco resultados e exigência de cinco dias.
- Timeout e classificação da etapa que falhou.
- Descarte de resposta obsoleta.

### Testes de componentes

- Estado inicial com busca vazia e atribuição.
- Resultados com país e região.
- Seleção de localidade e loading.
- Clima atual e previsão com cinco dias.
- Troca de Celsius para Fahrenheit.
- Sem resultados, erro, timeout e retry.
- Resposta parcial sem valores inventados.
- Foco, labels, roles e anúncios acessíveis.

### Testes E2E

Usar respostas mockadas da camada de integração para tornar os cenários
determinísticos:

1. Busca, seleção e exibição do clima.
2. Busca com Enter.
3. Consulta vazia.
4. Cidade sem resultados.
5. Seleção entre localidades ambíguas.
6. Previsão de hoje + quatro dias.
7. Alternância de unidade.
8. Falha de geocoding com retry.
9. Falha de weather com retry.
10. Timeout e rate limiting.
11. Duas buscas concorrentes e resposta obsoleta.
12. Viewports desktop e mobile.

Executar a matriz oficial de browsers definida em NFR-09, além de verificações
de teclado e acessibilidade nos fluxos principais.

## 10. Segurança, privacidade e operação

- Não exigir autenticação nem persistir cidades ou dados pessoais no servidor.
- Não expor credenciais da Open-Meteo no navegador.
- Aplicar limites e observabilidade na camada de integração.
- Não coletar analytics, cookies não essenciais ou dados pessoais no MVP.
- Monitorar disponibilidade da aplicação separadamente da disponibilidade da
  fonte externa.
- Registrar métricas de latência total, latência por etapa, erros, timeouts e
  rate limiting sem registrar dados pessoais desnecessários.
- Configurar alertas para degradação da meta de 99,5% e da meta de 95% das
  consultas em até 5 segundos.

## 11. Rastreabilidade

| Requisito | Elementos do plano |
| --- | --- |
| FR-01, FR-02, FR-09, FR-12 | SearchForm, LocationResults, serviço de geocoding, estados inicial/empty, testes de busca. |
| FR-03, FR-04, FR-11 | CurrentWeather, ForecastList, weatherCode, normalização, testes de dados e WMO. |
| FR-05 | UnitToggle, conversão de temperatura, testes unitários e E2E. |
| FR-06, FR-07 | Hook de estado, request id, loading e testes de concorrência. |
| FR-08 | ErrorState, timeout, classificação de etapa e testes de retry. |
| FR-10 | Attribution em layout compartilhado e testes de presença. |
| NFR-01, NFR-05, NFR-09 | Tailwind, Playwright em viewports e matriz de browsers. |
| NFR-02, NFR-06, NFR-08 | Timeout, métricas, alertas e testes de desempenho/integração. |
| NFR-03, NFR-04, NFR-07 | Componentes acessíveis, mensagens e normalização de dados opcionais. |

## 12. Fases de implementação

1. Definir tipos de domínio e funções puras de conversão, datas e códigos WMO.
2. Implementar clientes e serviços de geocodificação e weather com timeout,
   normalização e erros tipados.
3. Implementar o hook de estado, validação, retry e proteção contra respostas
   obsoletas.
4. Construir busca, resultados, clima atual, previsão, unidade, loading, erro e
   atribuição.
5. Aplicar responsividade, acessibilidade e mensagens pt-BR.
6. Adicionar testes unitários, componentes e E2E com mocks.
7. Validar lint, build, testes e matriz de browsers antes da publicação.

## 13. Riscos e trade-offs

| Decisão | Benefício | Trade-off |
| --- | --- | --- |
| Backend ou camada equivalente | Protege credenciais e controla limites. | Exige uma camada operacional adicional. |
| Celsius como origem e conversão na UI | Consistência e menor dependência do contrato externo. | A apresentação precisa testar conversão e arredondamento. |
| Cinco resultados sem paginação | Fluxo simples e leitura rápida. | Pode ocultar localidades além do limite definido. |
| Remover dados anteriores durante loading | Estado fácil de entender e testar. | O usuário perde temporariamente o contexto anterior. |
| Estado local em vez de store global | Menor complexidade para um único fluxo. | Uma futura expansão com favoritos exigirá rever a fronteira de estado. |
| Mock nos testes E2E | Cenários determinísticos e rápidos. | Não substitui um smoke test contra o ambiente real de integração. |

## 14. Definition of Done técnico

O plano será considerado implementado quando:

- FR-01 a FR-12 tiverem código e critérios de aceite cobertos.
- Os contratos de domínio e os campos externos estiverem normalizados.
- Loading, empty, error, timeout, retry e stale response estiverem testados.
- A atribuição da fonte estiver presente em todas as telas.
- Acessibilidade básica e responsividade forem verificadas.
- A matriz de browsers e viewports definida estiver validada.
- `pnpm lint`, `pnpm build` e `pnpm test` forem executados com sucesso.
- O uso comercial, plano da fonte e configuração de produção estiverem
  confirmados antes do deploy.