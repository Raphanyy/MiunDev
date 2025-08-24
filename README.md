# 🏢 Miun - Tudo em um só lugar

> Plataforma completa para descobrir restaurantes, serviços de saúde, hotéis, lazer e muito mais.

---

## 🎨 **DESIGN SYSTEM** - LEITURA OBRIGATÓRIA

### 📖 **ANTES DE DESENVOLVER QUALQUER FEATURE:**

**➡️ [DOCUMENTAÇÃO COMPLETA DO DESIGN SYSTEM](./docs/DESIGN_SYSTEM.md)**

- **Cores**: Laranja `#FF5E3A` + Rosa `#FD2062`
- **Fonte**: Nunito (400, 600, 700)
- **Animações**: Fade-in, shimmer, gradientes dinâmicos
- **Componentes**: Cards premium, botões com efeitos, navegação responsiva

### 🔗 Links Importantes
- **[Design System](./docs/DESIGN_SYSTEM.md)** - Identidade visual completa
- **[Tokens JSON](./docs/DESIGN_TOKENS.json)** - Para ferramentas de design  
- **[Guia de Desenvolvimento](./DESENVOLVIMENTO.md)** - Diretrizes técnicas
- **[Acesso Direto](./DESIGN.md)** - Referência rápida

---

## 🚀 Quick Start

### Instalação
```bash
git clone [repo]
cd miun
npm install
```

### ⚙️ Configuração do Banco de Dados
```bash
# 1. Copiar arquivo de configuração
cp .env.example .env

# 2. Banco Neon já configurado:
DATABASE_URL="postgresql://neondb_owner:npg_9MvHdQYrw1lc@ep-square-sea-adzplcc5.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require"

# 3. Aplicar schema (se banco ativo)
npm run db:push
```

### Desenvolvimento
```bash
npm run dev  # Servidor na porta 5000
```

### 🔐 Login na Plataforma
Use qualquer uma das credenciais:
- **Email**: `demo@miun.com` / **Senha**: `demo123`
- **Email**: `teste@teste.com` / **Senha**: `123456`
- **Email**: `user@miun.com` / **Senha**: `123456`

---

## 🏗️ Arquitetura

### Frontend
- **React** + TypeScript
- **Tailwind CSS** + design system customizado
- **shadcn/ui** + componentes premium
- **Wouter** para roteamento

### Backend  
- **Express** + TypeScript
- **Drizzle ORM** 
- **PostgreSQL** (Neon)
- **JWT** para autenticação

### Estrutura
```
├── client/          # Frontend React
│   ├── src/
│   │   ├── components/ui/    # Componentes base
│   │   ├── components/       # Componentes customizados  
│   │   ├── pages/           # Páginas da aplicação
│   │   └── index.css        # 🎨 ESTILOS PRINCIPAIS
├── server/          # Backend Express
├── shared/          # Schemas compartilhados
└── docs/            # 📚 DOCUMENTAÇÃO
```

---

## 🎯 Features Principais

### Para Usuários
- 🔍 **Busca inteligente** por categoria e localização
- 📍 **Geolocalização** para encontrar estabelecimentos próximos  
- ❤️ **Favoritos** organizados por categorias
- ⭐ **Avaliações** e comentários
- 📱 **Interface responsiva** premium

### Para Empresas
- 🏢 **Dashboard completo** de gerenciamento
- 📊 **Analytics** e métricas de performance
- 📸 **Galeria de fotos** e informações detalhadas
- ✅ **Verificação** e badge premium
- 📈 **Planos** básico, premium e enterprise

### Categorias
- 🍽️ **Restaurantes** e alimentação
- 🏥 **Saúde** e clínicas  
- 🏨 **Hotéis** e hospedagem
- 🎮 **Lazer** e entretenimento
- 🔧 **Serviços** diversos

---

## 🎨 Sistema Visual

### Paleta de Cores
```css
/* Marca */
--miun-orange: #FF5E3A
--miun-pink: #FD2062

/* Interface */  
--miun-black: #000000
--miun-card: #1A1A1A
--miun-border: #262626
```

### Componentes Chave
```tsx
// Texto com gradiente
<h1 className="gradient-text">Miun</h1>

// Card premium
<Card className="premium-card">
  <CardContent>Conteúdo</CardContent>
</Card>

// Animação de entrada
<div className="animate-fade-in animation-delay-200">
  Conteúdo animado
</div>
```

---

## 📱 Responsividade

- **Mobile First** - Otimizado para dispositivos móveis
- **Breakpoints**: sm(640px), md(768px), lg(1024px), xl(1280px), 2xl(1536px)
- **Navegação adaptativa** com bottom navigation no mobile
- **Cards responsivos** com layouts flexíveis

---

## 🔐 Autenticação

### Usuários
- Registro com email/senha
- Login com JWT
- Perfil personalizável
- Preferências de categorias

### Empresas  
- Registro empresarial com CNPJ
- Dashboard de gerenciamento
- Analytics e métricas
- Sistema de verificação

---

## 📊 Banco de Dados

### Entidades Principais
- **users** - Usuários da plataforma
- **businesses** - Estabelecimentos
- **categories** - Categorias de negócios
- **reviews** - Avaliações e comentários
- **favorites** - Favoritos dos usuários
- **business_users** - Proprietários de negócios

### Schema
```typescript
// Usuários
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  // ...
});

// Negócios
export const businesses = pgTable("businesses", {
  id: serial("id").primaryKey(), 
  name: text("name").notNull(),
  description: text("description"),
  // ...
});
```

---

## 🛠️ Scripts Disponíveis

```bash
npm run dev      # Desenvolvimento (porta 5000)
npm run build    # Build para produção
npm run start    # Servidor de produção
npm run check    # Verificação de tipos
npm run db:push  # Aplicar schema do banco
```

---

## 📚 Documentação

- **[Design System](./docs/DESIGN_SYSTEM.md)** - Identidade visual completa
- **[Arquitetura](./docs/ARQUITETURA_SISTEMA.md)** - Visão técnica do sistema
- **[Desenvolvimento](./DESENVOLVIMENTO.md)** - Guia para desenvolvedores

---

## 🤝 Contribuição

1. **Leia** a documentação do design system
2. **Siga** os padrões visuais estabelecidos
3. **Teste** responsividade em todos os dispositivos
4. **Mantenha** consistência com a identidade da marca

---

## 📄 Licença

MIT License - Veja [LICENSE](LICENSE) para detalhes.

---

## 🎯 Roadmap

- [ ] Sistema de notificações em tempo real
- [ ] Chat entre usuários e empresas  
- [ ] Integração com mapas avançados
- [ ] Sistema de cupons e promoções
- [ ] API pública para desenvolvedores

---

> 💡 **Lembre-se**: Consulte sempre o [Design System](./docs/DESIGN_SYSTEM.md) antes de desenvolver novas features para manter a consistência visual da plataforma.
