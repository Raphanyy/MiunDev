# ⚙️ Configuração da Plataforma Miun

## 🗄️ Banco de Dados - Neon PostgreSQL

### 🔑 String de Conexão Principal
```env
DATABASE_URL="postgresql://neondb_owner:npg_9MvHdQYrw1lc@ep-square-sea-adzplcc5.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require"
```

### 📋 Detalhes da Conexão
- **Provedor**: Neon (Serverless PostgreSQL)
- **Usuário**: `neondb_owner`
- **Senha**: `npg_9MvHdQYrw1lc`
- **Host**: `ep-square-sea-adzplcc5.c-2.us-east-1.aws.neon.tech`
- **Banco**: `neondb`
- **Região**: `us-east-1` (AWS)
- **SSL**: Obrigatório (`sslmode=require`)

---

## 🚀 Servidor

### 🌐 Porta Principal
```env
PORT=5000
```

### 📡 Configuração do Servidor
- **Porta padrão**: `5000`
- **Host**: `0.0.0.0` (todas as interfaces)
- **Protocolo**: HTTP
- **Ambiente**: `development` | `production`

---

## 🔐 Autenticação

### 🔑 JWT Secret
```env
JWT_SECRET="your-super-secret-jwt-key"
```

### ⏰ Configurações JWT
- **Expiração**: 7 dias
- **Algoritmo**: HS256
- **Refresh**: Automático

---

## 🛠️ Configuração Rápida

### 1️⃣ Copiar Variáveis de Ambiente
```bash
cp .env.example .env
```

### 2️⃣ Configurar Banco via DevServerControl
```bash
# Via ferramenta DevServerControl
DATABASE_URL="postgresql://neondb_owner:npg_9MvHdQYrw1lc@ep-square-sea-adzplcc5.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require"
```

### 3️⃣ Iniciar Servidor
```bash
npm run dev  # Porta 5000
```

---

## 🏗️ Estrutura do Schema

### 📊 Tabelas Principais
- `users` - Usuários da plataforma
- `businesses` - Estabelecimentos
- `categories` - Categorias de negócios
- `reviews` - Avaliações
- `favorites` - Favoritos dos usuários
- `business_users` - Proprietários de negócios

### 🔄 Sincronização
```bash
npm run db:push  # Sincronizar schema
```

---

## 🐛 Solução de Problemas

### ❌ Erro: "Endpoint has been disabled"
**Causa**: Banco Neon suspenso por inatividade
**Solução**: 
1. [Conectar ao Neon](#open-mcp-popover) via MCP
2. Reativar o endpoint do banco
3. Ou usar MemStorage temporariamente

### ❌ Erro: "DATABASE_URL must be set"
**Causa**: Variável de ambiente não configurada
**Solução**:
```bash
# Via DevServerControl
set_env_variable DATABASE_URL "postgresql://..."
```

### ❌ Erro: "Port already in use"
**Causa**: Porta 5000 ocupada
**Solução**:
```bash
# Trocar porta
PORT=3000 npm run dev
```

---

## 📝 Logs Importantes

### ✅ Inicialização Bem-sucedida
```
serving on port 5000
✅ Usuário demo criado: demo@miun.com / demo123
Sistema de limpeza automática configurado
```

### ❌ Erro de Conexão
```
error: The endpoint has been disabled
```

---

## 🔄 Backup e Migração

### 💾 Backup do Schema
```bash
npm run db:push  # Aplicar mudanças
```

### 🔄 Migração para Novo Banco
1. Atualizar `DATABASE_URL`
2. Executar `npm run db:push`
3. Verificar logs do servidor

---

## 🚨 Segurança

### ⚠️ Dados Sensíveis
- **NUNCA** commitar `.env` real
- **SEMPRE** usar `.env.example` como template
- **ROTACIONAR** senhas periodicamente

### 🔒 Acesso ao Banco
- Apenas via variáveis de ambiente
- SSL obrigatório em produção
- Conexões limitadas por IP

---

## 📞 Suporte

### 🛠️ Ferramentas Disponíveis
- **DevServerControl**: Configurar variáveis
- **MCP Neon**: Gerenciar banco
- **Logs**: Monitorar servidor

### 📋 Status da Configuração
- ✅ **DATABASE_URL**: Configurada
- ✅ **PORT**: 5000 (padrão)
- ✅ **JWT_SECRET**: Configurado
- ✅ **Storage**: MemStorage (temporário)

---

*Última atualização: Dezembro 2024*
*Versão: 1.0.0*
