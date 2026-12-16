# Cardápio digital · Mais que Pão

Cardápio em **PT / EN / ES** com **painel de edição** (preços, itens, fotos, traduções, QR Code).
Stack: HTML/JS puro + funções serverless (`/api`) · **Vercel** (hospedagem) · **Supabase** (dados e fotos).

- Cardápio: `/`  ·  Painel: `/admin`

## Demo local (sem Supabase)
```bash
ADMIN_PASSWORD="demo123" npm start     # http://localhost:3000
```
Sem variáveis do Supabase, grava em `storage/` (só para desenvolvimento).

## Implantar para um cliente
1. **Supabase** (projeto do cliente): SQL Editor → rodar `supabase/setup.sql` (cria a tabela `menu` e o bucket público `menu-images`).
2. Copiar de *Project Settings → API*: **Project URL** e **service_role key**.
3. **Vercel**: importar este repositório e definir as variáveis:

| Variável | Valor |
|---|---|
| `SUPABASE_URL` | Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role key (**secreta**, só no servidor) |
| `ADMIN_PASSWORD` | senha do painel do cliente |
| `SESSION_SECRET` | texto aleatório longo (opcional) |

4. Deploy → abrir `/admin`, entrar, conferir os preços, gerar o **QR Code** com o domínio final.
5. Na primeira leitura o cardápio inicial é gravado no banco automaticamente.

Segurança: a tabela tem RLS ligado sem policies; o navegador nunca fala direto com o Supabase. Leitura e escrita passam pelas funções, e a escrita exige login.

## Personalizar para outro cliente
Edite `data/menu.seed.json` (cardápio inicial), cores em `public/css/app.css` (`:root`) e o nome em `public/index.html`.

## Imagens e logo
`public/img/` guarda o logo, a capa e as fotos iniciais dos itens. No painel o dono troca logo, capa e fotos (Dados da padaria / Detalhes do item).

## Estrutura do cardápio (v2, base do layout do Canva)
Cada categoria tem: fundo (escuro/claro), layout (lista com preços ou cards com foto redonda), estilo do título (pílula vermelha, texto ou nenhum), ilustração, selo de preço único e a opção "dentro da seção anterior". Categorias normais viram seções com link no menu do topo; as marcadas como "dentro da seção anterior" aparecem dentro da seção de cima (ex.: Cremosas Nescafé dentro de Bebidas).
Fonte dos títulos: Luthier Bold (Adrià Gómez, gratuita); textos em Montserrat. Cores: `#d82d07`, `#f1f1f1`, `#311e20`.
