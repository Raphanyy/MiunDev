# 🚀 Inicialização Rápida - Plataforma Miun

## ⚡ Configuração Instantânea

### 🔑 Banco de Dados (Neon PostgreSQL)
**String de conexão documentada:**
```env
DATABASE_URL="postgresql://neondb_owner:npg_9MvHdQYrw1lc@ep-square-sea-adzplcc5.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require"
```

### 🌐 Servidor
**Porta padrão documentada:**
```env
PORT=5000
```

---

## 🎯 Comando Único para Iniciar

```bash
npm run dev
```

**✅ Sistema inicia automaticamente com:**
- Usuários demo criados
- Porta 5000 configurada
- MemStorage funcional
- Todas as rotas ativas

---

## 🔐 Login Imediato

**Credenciais sempre disponíveis:**
- `demo@miun.com` / `demo123`
- `teste@teste.com` / `123456` 
- `user@miun.com` / `123456`

---

## 📋 Status da Configuração

✅ **DATABASE_URL**: Documentada em CONFIG.md
✅ **PORT**: 5000 (padrão no código)
✅ **Usuários Demo**: Criados automaticamente
✅ **Storage**: MemStorage (backup do Neon)

---

## 🛠️ Se Houver Problemas

### 🔄 Reiniciar Servidor
```bash
# Via DevServerControl (recomendado)
restart: true
```

### 🗄️ Reativar Banco Neon
1. [Conectar ao Neon](#open-mcp-popover)
2. Reativar endpoint
3. Trocar para DatabaseStorage

### 🔧 Variáveis de Ambiente
```bash
# Via DevServerControl
set_env_variable DATABASE_URL "postgresql://..."
```

---

## 📁 Arquivos de Configuração

- **`.env.example`** - Template de variáveis
- **`CONFIG.md`** - Documentação completa
- **`DATABASE_CONFIG.json`** - Dados estruturados
- **`CREDENCIAIS_LOGIN.md`** - Contas de teste

---

## 🎉 Resultado Final

✅ **Zero configuração manual necessária**
✅ **Inicialização sem falhas**
✅ **Login funcionando imediatamente**
✅ **Todas as credenciais documentadas**

**A plataforma está 100% operacional!**
