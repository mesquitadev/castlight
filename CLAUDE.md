# CLAUDE.md — Castlight

> **Regra deste arquivo:** aqui não entra data, número de PR, valor de env, nome de modelo
> nem estado do momento (o que está quebrado, quem está testando, qual fase está aberta).
> Isso vence e passa a mentir. Vai para a memória da sessão, para `docs/` ou para o CHANGELOG.

## O que é

App de computador para projetar letras e textos bíblicos em cultos e eventos. Tem o app, um processo auxiliar (`apps/sidecar`) e código compartilhado.

## Fontes da verdade (consultar lá; não copiar aqui)

- Sidecar: `apps/sidecar/SKILL.md`
- Variáveis de ambiente: nunca ler nem mostrar `.env`
- Roadmap: se não estiver apontado aqui, não existe. Pergunte; não deduza de doc antigo.

## Stack e comandos

- Tauri, React, TypeScript, pnpm, turbo
- Build: `pnpm build` · Testes: `pnpm test`
- Depois de clonar: `git config core.hooksPath .githooks`

## Como trabalhar aqui

1. **A menor mudança que resolve.** Nada de refatorar, renomear ou adicionar dependência fora do pedido.
2. **Discorde antes de executar**, com o motivo, se o pedido parecer errado.
3. **Medido, não desejado.** "Funciona" diz como foi testado; sem teste, diga que não testou.
4. **Regra de negócio fora do controller/rota**; a rota valida, chama e responde.

## Pronto é (DoD)

- Teste do que mudou passando; lint limpo.
- Erro em caminho de usuário fica visível no log (nada de `catch` mudo).
- Mudou comportamento visível? Atualizou o doc correspondente no mesmo PR.

## Git

- Commit: `tipo(escopo): descrição`, minúsculas, sem emoji. Tipos: `feat` `fix` `docs` `test` `build` `perf` `style` `refactor` `chore` `ci` `revert` `security`. Diff que faz duas coisas vira dois commits.
- Nunca `--no-verify`, nunca `push --force` na `main`, nunca push direto na `main`.
- Commit, push e PR só quando pedirem. Merge só com autorização explícita.
- Sem atribuição ao Claude em commit, PR ou comentário.

## Produção

- Publicação e deploy: só com pedido explícito.

## Armadilhas (1 linha cada; adicione quando alguém tropeçar)

- Mudou o contrato entre app e sidecar? Atualize o pacote compartilhado e os dois lados.
