# Agenda Cultural de Campo Grande

Aplicação com API Laravel/PHP em `backend/` e interface React em `frontend/`. Os controllers da API ficam em `backend/app/Http/Controllers/Api/`, separados por autenticação, eventos, categorias e curadores.

## Requisitos

- PHP 8.3 ou superior com extensões PDO SQLite (ou MySQL).
- Composer.
- Node.js e npm.

## Executar localmente

Na pasta principal do projeto, instale as dependências uma única vez:

```powershell
npm install
```

Se ainda não configurou o Laravel, faça isso uma única vez:

```powershell
Set-Location backend
composer install
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
php artisan key:generate
php artisan migrate --seed
Set-Location ..
```

Depois, volte à pasta principal e inicie o frontend e o backend juntos com um único comando:

```powershell
npm run dev:all

se n der certo rode no terminal:
 Set-Location C:\xampp\htdocs\agendamentoCulturalLaravellReact
 npm.cmd run dev:all
```

Mantenha esse terminal aberto e acesse `http://localhost:5173`. Pressione `Ctrl+C` para encerrar os dois serviços.

Por padrão o Laravel usa SQLite; para MySQL/XAMPP, altere `backend/.env` para `DB_CONNECTION=mysql` e configure `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME` e `DB_PASSWORD` antes de migrar.

## Contas de demonstração

As contas de demonstração usam a senha `password`:

- Organizador: `organizador@agenda.test`
- Curador: `curador@agenda.test`
- Administrador: `admin@agenda.test`

Novos organizadores podem criar uma conta em **Entrar → Quero me cadastrar como organizador**.
Para recriar as contas no banco atual, execute `php artisan db:seed` dentro de `backend/`. A senha é redefinida para `password` para essas três contas de demonstração. Troque/remova essas credenciais antes de publicar a aplicação.

Administradores veem o botão **Meus painéis**, com atalhos para as telas de organizador, curador e administrador. Nas telas de organizador/curador, o administrador pode gerenciar eventos em qualquer status e aprovar ou reprovar eventos.

## Funcionalidades

- Agenda pública com busca, categorias, filtro por data e detalhes de eventos.
- **Eventos (CRUD):** organizadores criam, consultam, editam e excluem eventos pendentes ou reprovados; curadores analisam e administradores gerenciam os registros.
- **Categorias (CRUD):** administradores cadastram, consultam, editam e removem categorias. Categorias vinculadas a eventos não podem ser removidas.
- **Curadores (CRUD):** administradores cadastram, consultam, editam e removem contas de curador.
- Administradores também podem desativar e reativar curadores; contas desativadas não podem entrar nem acessar a curadoria.
- Organizadores podem criar a própria conta pela tela de acesso, com senha confirmada.
- Eventos exigem horário de início e término, pelo menos uma imagem e tipo de ingresso; ingressos pagos exigem valor.
- Eventos podem ter várias imagens (uma URL por linha); a página de detalhes também exibe o mapa do endereço.
- A página inicial destaca até três eventos aprovados da semana atual.
- Organizadores veem o motivo informado pela curadoria quando um evento é reprovado.
- A validação de permissões e dos dados é feita na API Laravel, não apenas na interface.
- O seeder fornece uma programação de demonstração com eventos aprovados, pendentes e reprovados para apresentar os fluxos dos perfis.

### Sessão e cookies

O login usa sessão Laravel com cookie `agenda-cultural-session` (HttpOnly) e proteção CSRF pelo cookie `XSRF-TOKEN`. A sessão é validada na inicialização pela chamada `GET /api/session`; a interface não armazena token de autenticação no `localStorage`. O frontend solicita o cookie CSRF em `frontend/src/services/api.js` (`initializeCsrfCookie`) antes do login e envia o cabeçalho `X-XSRF-TOKEN` nas operações que alteram dados.

Em uma implantação, configure `VITE_API_URL`, `FRONTEND_URL` e `SANCTUM_STATEFUL_DOMAINS` para as origens reais do frontend. Prefira publicar frontend e API no mesmo domínio ou em subdomínios do mesmo site; cookies de sessão podem ser bloqueados pelo navegador quando a API estiver em outro site. Em produção o cookie `Secure` é habilitado por padrão e o site deve usar HTTPS.

Executar validações:

```powershell
Set-Location backend
php artisan test
Set-Location ..\frontend
npm run build
```
