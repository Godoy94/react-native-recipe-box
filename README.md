# Livro de Receitas — React Native (Expo)

Livro de receitas mobile feito com **React Native + Expo (SDK 58) + TypeScript**. Explore 30 receitas da [DummyJSON Recipes API](https://dummyjson.com/docs/recipes) (API pública e sem chave), **busque por ingrediente**, filtre por **dificuldade**, **cozinha** e **tempo total**, marque os ingredientes em um **checklist** e salve **receitas favoritas** no aparelho com AsyncStorage. Funciona em **iOS, Android e Web** (react-native-web), sem backend nem segredos.

<p align="center">
  <img src="docs/screenshot.png" alt="Livro de receitas com busca por ingrediente e filtros de dificuldade, tempo e cozinha" width="300" />
</p>

## Funcionalidades

- **Receitas**: grade com foto, nome, cozinha traduzida, avaliação, dificuldade e tempo total.
- **Busca por ingrediente** (ou pelo nome da receita), tolerante a acentos e maiúsculas.
- **Filtros** por dificuldade (Fácil, Média), tempo total (Até 20 min, 21 a 40 min, Mais de 40 min) e cozinha, combináveis com a busca.
- **Detalhe da receita**: foto, avaliação, tipo de refeição, tempos de preparo e cozimento, porções, calorias e modo de preparo passo a passo.
- **Checklist de ingredientes** com progresso, opção de limpar e persistência no AsyncStorage.
- **Favoritas** salvas no AsyncStorage (Zustand `persist`), com remoção individual e limpeza com confirmação.
- **Estados de carregamento, erro com "Tentar novamente" e vazio**.
- **Visual escuro em tons de terracota**, pensado primeiro para celular, com rótulos de acessibilidade.

> Os nomes das receitas, ingredientes e modo de preparo vêm da API em inglês; toda a interface, cozinhas, dificuldades e tipos de refeição estão em português.

## Stack

- Expo SDK 58, React Native 0.89, React 19, TypeScript (strict)
- Expo Router (navegação baseada em arquivos)
- Zustand + `@react-native-async-storage/async-storage`
- react-native-web (execução no navegador)
- Jest (`jest-expo`) + `@testing-library/react-native`
- ESLint (`eslint-config-expo`)
- GitHub Actions (lint, type check, testes e export web) em Node 22

## Estrutura de pastas

```
src/
├── app/          # Rotas (Expo Router): receitas, favoritas e detalhe da receita
├── components/   # Cards, abas, busca, chips, botões e estados
├── services/     # Cliente HTTP e serviço da DummyJSON Recipes API
├── store/        # Favoritas e checklist persistidos no AsyncStorage
├── hooks/        # useAsync, useHydrated
├── utils/        # Traduções, busca por ingrediente, filtros e tempo
├── theme/        # Paleta escura
├── types/        # Tipos do domínio
└── __tests__/    # Testes das telas
```

## Como rodar

Requer Node.js 22 ou superior.

```bash
npm install
npx expo start
```

Depois:

- **Expo Go (celular)**: instale o app **Expo Go**, escaneie o QR code exibido no terminal (celular e computador na mesma rede).
- **Emulador**: pressione `a` (Android) ou `i` (iOS, somente macOS).
- **Navegador**: pressione `w` ou rode `npm run web`.

### Scripts

```bash
npm run lint        # ESLint
npm run typecheck   # tsc --noEmit
npm test            # Jest (jest-expo + Testing Library)
npm run build:web   # expo export --platform web (gera dist/)
```

## API

- `https://dummyjson.com/recipes?limit=30` — lista de receitas.
- `https://dummyjson.com/recipes/{id}` — detalhe de uma receita.

## Licença

Projeto de portfólio, uso livre para estudo.
