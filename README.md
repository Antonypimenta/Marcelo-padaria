# Cardápio digital · Mais que Pão

Cardápio moderno, em **Português / English / Español**, com **painel para o dono alterar preços, itens e traduções** sem mexer em código.

- Cardápio: `/`  ·  Painel: `/admin`
- Zero dependências (só Node 18+). Dados ficam em `storage/menu.json`.

## Rodar
```bash
ADMIN_PASSWORD="sua-senha-forte" npm start   # http://localhost:3000
```
Sem `ADMIN_PASSWORD` usa `padaria123` (só para testes — **troque antes de publicar**).

## Variáveis
| Variável | Para quê |
|---|---|
| `ADMIN_PASSWORD` | senha do painel |
| `SESSION_SECRET` | (opcional) segredo da sessão |
| `DATA_DIR` | pasta do `menu.json` (use um disco persistente na hospedagem) |
| `PORT` | porta (padrão 3000) |

## Publicar
Qualquer hospedagem Node com **disco persistente** (Render, Railway, Fly.io, VPS): comando `npm start`, e aponte `DATA_DIR` para o disco. Sem disco persistente as edições se perdem a cada deploy.

## No painel
Editar preço na hora · marcar **Esgotado** · reordenar · nome/descrição em 3 idiomas · opções de tamanho com preços · **reajuste em %** de todos os preços · dados da loja (Instagram, WhatsApp, endereço, horário). Se uma tradução estiver vazia, o cardápio mostra o português.

## Conferir
Os preços de **Combos, Acompanhamentos e Hambúrguer/Hot Dog** foram associados aos itens por inferência a partir do Canva; confira no painel.
