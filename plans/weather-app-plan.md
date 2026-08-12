# Plano Técnico — Weather App

## Architecture

A aplicação será uma SPA React + TypeScript, organizada em camadas com fluxo
unidirecional de dependências:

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

### Separação de responsabilidades

- **Apresentação (`components/`)**: renderiza dados e estados, captura eventos
  de usuário e garante acessibilidade. Não conhece URLs nem campos da API.
- **Estado e orquestração (`hooks/`)**: coordena validação, busca,
  seleção, loading, erro, retry e descarte de respostas obsoletas. Não deve
  conter markup de apresentação.
- **Acesso a dados (`services/`)**: chama a camada de integração da
  Open-Meteo, aplica timeout, classifica erros e normaliza respostas para os
  tipos de domínio. Não deve atualizar diretamente o estado React.
- **Funções puras (`lib/`)**: concentra conversão de unidades, formatação de
  datas, mapeamento WMO e validações determinísticas. Não acessa rede nem
  depende de componentes.
- **Contratos (`types/`)**: define os tipos compartilhados entre serviços,
  hooks, componentes e testes. Não contém efeitos colaterais.
- **Composição (`App.tsx`)**: conecta o hook aos componentes, define a
  composição da tela e mantém a atribuição global da fonte.

As dependências devem apontar para dentro: componentes dependem de hooks e
tipos; hooks dependem de services, lib e tipos; services dependem de lib e
tipos; lib depende apenas de tipos e APIs padrão. Essa separação permite testar
regras meteorológicas sem rede e trocar a fonte ou a camada de integração sem
reescrever a UI.

Requisitos relacionados: FR-01, FR-02, FR-03, FR-04, FR-05, FR-06, FR-07,
FR-08, FR-09, FR-10, FR-11, FR-12, NFR-01, NFR-03 e NFR-05.

## Stack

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

## Project Structure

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
    useWeather.ts
  services/
    geocodingService.ts
    weatherService.ts
    weatherApiClient.ts
  lib/
    weatherCode.ts
    temperature.ts
    date.ts
    validation.ts
  types/
    weather.ts
    api.ts
  App.tsx
  main.tsx

tests/
  unit/
  components/
  e2e/
```

`components/`, `hooks/`, `services/`, `lib/` e `types/` formam as fronteiras
principais do frontend. `tests/` acompanha essas fronteiras para manter os
testes próximos dos contratos observáveis sem misturar lógica de apresentação
com acesso à API. O backend ou proxy de produção é uma camada operacional
separada e não deve ser criado dentro de `src/`.

## Data Model

Os tipos abaixo são os contratos de domínio compartilhados entre serviços,
hooks, componentes e testes. Os serviços devem converter os campos externos da
Open-Meteo para estes nomes antes de entregá-los à UI.

### City

Representa o resultado selecionado da geocodificação.

```ts
interface City {
  id: number;
  name: string;
  country: string;
  countryCode?: string;
  region?: string;
  latitude: number;
  longitude: number;
  timezone: string;
}
```

`latitude` e `longitude` são obrigatórios para a consulta meteorológica.
`region`, `countryCode` e outros metadados de localização são opcionais na
resposta da fonte.

### CurrentWeather

Representa as condições meteorológicas atuais. Temperatura em Celsius.

```ts
interface CurrentWeather {
  temperatureCelsius: number;
  condition: string;
  weatherCode: number;
  observedAt?: string;
  accessibleLabel: string;
}
```

`observedAt`, quando disponível, deve usar o timezone da cidade e o formato
`HH:mm`. Um campo opcional ausente não pode ser substituído por zero ou outro
valor inventado.

### ForecastDay

Representa um dia da previsão. A lista normalizada deve conter exatamente cinco
itens: hoje e os quatro dias seguintes.

```ts
interface ForecastDay {
  date: string;
  minimumCelsius: number;
  maximumCelsius: number;
  condition: string;
  weatherCode: number;
  precipitationProbabilityPercent?: number;
  precipitationMm?: number;
  accessibleLabel: string;
}
```

`date` deve ser uma data ISO no timezone da cidade. A probabilidade representa
a probabilidade máxima diária de precipitação, em percentual.

### WeatherData

Agrega a cidade selecionada, as condições atuais e a previsão.

```ts
interface WeatherData {
  city: City;
  current: CurrentWeather;
  forecast: ForecastDay[];
  fetchedAt: string;
}
```

`forecast` só pode ser considerado sucesso quando contiver cinco dias. Dados
opcionais ausentes permanecem ausentes ou são apresentados como “Não
disponível”; nunca recebem valores inventados.

### Unit

```ts
type Unit = 'celsius' | 'fahrenheit';

```

Os dados são armazenados em Celsius. A conversão para Fahrenheit ocorre apenas
na camada de apresentação, com arredondamento para o inteiro mais próximo.

## External APIs

Em produção, estas chamadas devem ser feitas pela camada de backend ou proxy
definida na arquitetura. As URLs abaixo documentam o contrato com a Open-Meteo;
credenciais, quando exigidas pelo plano contratado, não podem ser expostas no
navegador.

### Geocoding API

URL:

```text
https://geocoding-api.open-meteo.com/v1/search?name={cidade}&count=5&language=pt
```

Parâmetros:

| Parâmetro | Obrigatório | Descrição |
| --- | --- | --- |
| `name` | Sim | Nome da cidade informado pelo usuário, com URL encoding. |
| `count` | Sim | Limite de resultados: `5`. |
| `language` | Sim | Idioma das descrições: `pt`. |

Exemplo de resposta:

```json
{
  "results": [
    {
      "id": 3448439,
      "name": "São Paulo",
      "latitude": -23.5475,
      "longitude": -46.6361,
      "country": "Brasil",
      "country_code": "BR",
      "admin1": "São Paulo",
      "timezone": "America/Sao_Paulo"
    }
  ],
  "generationtime_ms": 0.42
}
```

Quando nenhuma localidade for encontrada, a API pode retornar `results` vazio
ou ausente. A camada de integração deve normalizar ambos os casos para o
estado `empty`.

### Forecast API

URL:

```text
https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m,weather_code&daily=temperature_2m_min,temperature_2m_max,weather_code,precipitation_probability_max,precipitation_sum&timezone=auto&forecast_days=5&temperature_unit=celsius
```

Parâmetros:

| Parâmetro | Obrigatório | Descrição |
| --- | --- | --- |
| `latitude` | Sim | Latitude da `City` selecionada. |
| `longitude` | Sim | Longitude da `City` selecionada. |
| `current` | Sim | `temperature_2m` e `weather_code`. |
| `daily` | Sim | `temperature_2m_min`, `temperature_2m_max`, `weather_code`, `precipitation_probability_max` e `precipitation_sum`. |
| `timezone` | Sim | `auto`, para retornar datas e horários no fuso da localidade. |
| `forecast_days` | Sim | `5`, correspondente a hoje + quatro dias. |
| `temperature_unit` | Sim | `celsius`, unidade de origem definida pelo produto. |

Exemplo de resposta:

```json
{
  "latitude": -23.55,
  "longitude": -46.63,
  "timezone": "America/Sao_Paulo",
  "current": {
    "time": "2026-08-12T10:00",
    "temperature_2m": 21.4,
    "weather_code": 2
  },
  "daily": {
    "time": ["2026-08-12", "2026-08-13", "2026-08-14", "2026-08-15", "2026-08-16"],
    "temperature_2m_min": [16.1, 15.8, 17.0, 18.2, 19.0],
    "temperature_2m_max": [24.0, 23.5, 25.1, 26.0, 27.2],
    "weather_code": [2, 61, 3, 80, 1],
    "precipitation_probability_max": [20, 70, 10, 60, 5],
    "precipitation_sum": [0.0, 4.2, 0.0, 2.1, 0.0]
  }
}
```

Os nomes e unidades da resposta externa devem ser convertidos para `City`,
`CurrentWeather`, `ForecastDay` e `WeatherData`. Cada chamada deve respeitar o
timeout de 10 segundos e transformar erros HTTP, rede, rate limiting ou
respostas incompatíveis em erros de domínio.

## Data Flow

```mermaid
flowchart LR
  A[Usuário envia busca] --> B[SearchForm]
  B --> C[useWeather]
  C --> D[geocodingService]
  D --> E[Geocoding API]
  E --> D
  D --> C
  C --> F{Há cidades?}
  F -->|Não| G[Estado empty]
  G --> H[UI: mensagem e nova busca]
  F -->|Sim| I[Usuário seleciona City]
  I --> J[weatherService]
  J --> K[Forecast API]
  K --> J
  J --> C
  C --> L{Consulta concluída?}
  L -->|Erro| M[Estado error]
  M --> N[UI: mensagem e retry]
  N --> C
  L -->|Sucesso| O[Estado success: WeatherData]
  O --> P[UI: clima atual e previsão]
  C --> Q[Derivação Unit C/F na renderização]
  Q --> P
```

O fluxo mantém a orquestração no hook, o acesso externo nos services e a
apresentação nos componentes. A troca de unidade deriva valores no caminho
para a UI e não retorna aos services.

### Contrato externo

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

## State Management

O estado da aplicação viverá no hook `useWeather`, chamado uma única vez no
topo da árvore, em `App.tsx`. `App.tsx` passa dados e callbacks por props para
os componentes de apresentação. Os componentes não acessam serviços nem
mantêm cópias próprias do relatório meteorológico.

O hook será responsável por validar o termo, chamar geocoding e weather,
controlar a cidade selecionada, proteger contra respostas obsoletas e expor
ações como `searchCity`, `selectCity`, `retry` e `setUnit`.

O estado mínimo será:

```ts
type WeatherStatus = 'idle' | 'loading' | 'success' | 'error' | 'empty';

type WeatherState = {
  status: WeatherStatus;
  query: string;
  cities: City[];
  selectedCity?: City;
  data?: WeatherData;
  unit: Unit;
  error?: WeatherError;
};
```

As transições são explícitas e não devem misturar estados incompatíveis:

| Evento | Transição esperada |
| --- | --- |
| Aplicação aberta | `idle`, termo vazio, sem relatório e instrução inicial. |
| Busca enviada | validação; depois `loading` de geocodificação. |
| Geocodificação sem resultados | `empty`, resultados vazios e nova busca disponível. |
| Localidade selecionada | `loading` de weather, relatório anterior removido. |
| Weather concluído | `success`, relatório com cinco dias. |
| Falha | `error`, mensagem amigável, etapa identificada e retry. |
| Troca de unidade | mesmo `data`, apenas mudança de apresentação. Nenhum request externo. |

Cada busca deve possuir um identificador de requisição ou mecanismo equivalente
para descartar respostas obsoletas. Somente a resposta da busca mais recente
pode alterar o estado.

### Derivação da unidade na renderização

`WeatherData` permanece armazenado em Celsius. Quando `unit` for `celsius`, os
componentes recebem os valores Celsius arredondados. Quando `unit` for
`fahrenheit`, os componentes recebem valores derivados pela fórmula
`(celsius * 9 / 5) + 32`, arredondados para o inteiro mais próximo.

O toggle chama apenas `setUnit`; não reinicia `loading`, não altera `data` e
não chama `geocodingService` ou `weatherService`. Assim, a troca de unidade é
imediata e não depende da rede.

### Props para baixo

`App.tsx` passa o contrato mínimo necessário:

- `SearchForm`: `query`, `status`, `onQueryChange`, `onSubmit`.
- `LocationResults`: `cities`, `status`, `onSelect`.
- `CurrentWeather` e `ForecastList`: dados derivados pela `unit` ativa.
- `UnitToggle`: `unit`, `onUnitChange`.
- `LoadingState`, `ErrorState` e `Attribution`: estado e callbacks específicos.

## Error Handling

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

### Classificação e retry

- `geocoding`: erro de rede, timeout, rate limiting ou resposta inválida; o
  retry repete o termo textual armazenado em `query`.
- `weather`: erro de rede, timeout, rate limiting ou resposta incompatível; o
  retry repete a consulta usando as coordenadas de `selectedCity`.
- `timeout`: cada etapa externa termina após 10 segundos e oferece retry.
- `rate_limit`: informar indisponibilidade temporária e orientar nova tentativa
  posterior, sem expor detalhes técnicos.
- `invalid_response`: tratar como erro de serviço e não renderizar dados
  incompletos como sucesso.

O erro deve usar um contrato estável:

```ts
type WeatherError = {
  stage: 'geocoding' | 'weather';
  code: 'network' | 'timeout' | 'rate_limit' | 'invalid_response' | 'unknown';
  message: string;
  retryable: boolean;
};
```

As mensagens são sempre em pt-BR e não exibem URLs, stack traces ou detalhes
internos. O estado `error` mantém o campo de busca editável e a ação de retry.
O estado `empty` não é erro: representa uma resposta válida sem localidades e
oferece nova busca sem botão de retry técnico.

Respostas parciais podem renderizar dados válidos apenas quando os campos
obrigatórios estão presentes. Campos opcionais ausentes são omitidos ou exibidos
como “Não disponível”.

## Acessibilidade e apresentação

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

## Testing Strategy

### Vitest

Vitest será usado para testes rápidos e determinísticos dentro do processo de
desenvolvimento:

#### Funções puras

Cobrir `lib/` sem rede ou efeitos colaterais:

- Conversão Celsius/Fahrenheit e arredondamento.
- Mapeamento de todos os agrupamentos WMO e fallback desconhecido.
- Formatação de datas e horários por timezone.
- Validação de string vazia, espaços e caracteres suportados.
- Derivação de valores para a unidade ativa sem alterar o dado em Celsius.

#### Services com mock

Mockar `fetch` ou o cliente HTTP para verificar:

- Construção dos parâmetros dos endpoints de geocoding e forecast.
- Normalização de localidades e respostas meteorológicas.
- Limite de cinco resultados e exigência de cinco dias.
- Conversão de campos externos para `City`, `CurrentWeather`, `ForecastDay`
  e `WeatherData`.
- Timeout, erros HTTP, rede, rate limiting e resposta incompatível.
- Classificação da etapa que falhou e comportamento de retry.

Os testes de services não devem depender da disponibilidade real da
Open-Meteo.

#### Componentes e hook

Com Testing Library, cobrir o comportamento observável de `useWeather` e dos
componentes:

- Estado inicial com busca vazia e atribuição.
- Resultados com país e região e seleção de cidade.
- Estados `idle`, `loading`, `success`, `empty` e `error`.
- Clima atual e previsão com cinco dias.
- Troca de Celsius para Fahrenheit sem novo request.
- Sem resultados, erro, timeout, retry e resposta parcial.
- Foco, labels, roles e anúncios acessíveis.

### Playwright

Playwright será usado para fluxos E2E, com respostas mockadas da camada de
integração para manter os cenários determinísticos:

1. Busca, seleção e exibição do clima.
2. Busca com Enter.
3. Consulta vazia.
4. Cidade sem resultados.
5. Seleção entre localidades ambíguas.
6. Previsão de hoje + quatro dias.
7. Alternância de unidade sem nova requisição.
8. Falha de geocoding com retry.
9. Falha de weather com retry.
10. Timeout e rate limiting.
11. Duas buscas concorrentes e resposta obsoleta.
12. Viewports desktop e mobile.

Executar os fluxos principais na matriz oficial de browsers definida em NFR-09,
incluindo verificações de teclado e acessibilidade. O Playwright valida o
produto integrado; não substitui os testes unitários de regras puras ou de
normalização.

## Segurança, privacidade e operação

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

## Rastreabilidade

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

## Fases de implementação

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

## Risks & Trade-offs

| Decisão | Benefício | Trade-off |
| --- | --- | --- |
| Backend ou camada equivalente | Protege credenciais e controla limites. | Exige uma camada operacional adicional. |
| Celsius como origem e conversão na UI | Consistência e menor dependência do contrato externo. | A apresentação precisa testar conversão e arredondamento. |
| Cinco resultados sem paginação | Fluxo simples e leitura rápida. | Pode ocultar localidades além do limite definido. |
| Remover dados anteriores durante loading | Estado fácil de entender e testar. | O usuário perde temporariamente o contexto anterior. |
| Estado local em vez de store global | Menor complexidade para um único fluxo. | Uma futura expansão com favoritos exigirá rever a fronteira de estado. |
| Vitest para funções, services e componentes | Feedback rápido, testes isolados e diagnóstico preciso. | Mocks podem não detectar problemas de integração real ou diferenças de browser. |
| Playwright para fluxos E2E | Valida a jornada completa, acessibilidade básica e responsividade. | Execução mais lenta e maior custo de manutenção dos seletores e cenários. |
| Mock nos testes E2E | Cenários determinísticos e rápidos. | Não substitui um smoke test contra o ambiente real de integração. |
| API real em smoke test separado | Detecta mudanças de contrato e problemas de infraestrutura. | Pode ser instável, lento e sujeito a limites da fonte. |

## Definition of Done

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