# AGENTS.md

Instruções para qualquer agente neste repositório (Codex, Cursor, opencode, Claude Code e outros).

**A fonte das regras é o `CLAUDE.md` da raiz.** Leia antes de mexer em qualquer arquivo; este
arquivo não o substitui. O que mais custa quando esquecido:

- A menor mudança que resolve; nada fora do pedido.
- Nunca ler nem expor `.env` ou segredos.
- Nunca `--no-verify`, `push --force` ou push direto na `main`.
- Commit, push, PR e deploy só com autorização; merge também.
- Sem atribuição a IA em commit, PR ou comentário.
