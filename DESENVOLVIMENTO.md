# 🚀 Guia de Desenvolvimento - Plataforma Miun

## ⚠️ ANTES DE DESENVOLVER

### 📖 LEITURA OBRIGATÓRIA
**TODO DESENVOLVEDOR DEVE LER ANTES DE FAZER QUALQUER ALTERAÇÃO:**

1. **[docs/DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md)** - **OBRIGATÓRIO**
   - Identidade visual completa da plataforma
   - Cores, tipografia, animações e componentes
   - Padrões de design e diretrizes de uso

2. **[docs/ARQUITETURA_SISTEMA.md](./docs/ARQUITETURA_SISTEMA.md)**
   - Arquitetura técnica do sistema

---

## 🎨 Design System - Pontos Críticos

### ✅ SEMPRE USAR
- **Cores da marca**: `#FF5E3A` (laranja) e `#FD2062` (rosa)
- **Fonte**: Nunito (todas as variações)
- **Classes utilitárias**: `.gradient-text`, `.premium-card`, `.dynamic-bg`
- **Animações**: `.animate-fade-in`, `.animate-fade-up` com delays
- **Raio padrão**: `--radius: 0.75rem`

### ❌ NUNCA FAZER
- Criar novas cores sem consultar o design system
- Usar fontes diferentes de Nunito
- Ignorar os padrões de animação estabelecidos
- Criar novos componentes sem seguir a estrutura premium
- Usar animações excessivas ou fora do padrão

---

## 🏗️ Estrutura do Projeto

```
├── client/
│   ├── src/
│   │   ├── components/ui/     # Componentes base (shadcn/ui)
│   │   ├── components/        # Componentes customizados
│   │   ├── pages/            # Páginas da aplicação
│   │   ├── hooks/            # Custom hooks
│   │   ├── lib/              # Utilitários
│   │   └── index.css         # 🎨 ESTILOS PRINCIPAIS
├── server/                   # Backend Express
├── shared/                   # Schemas compartilhados
└── docs/                     # 📚 DOCUMENTAÇÃO
```

---

## 🔧 Desenvolvimento

### Setup Inicial
```bash
npm install
npm run dev  # Inicia dev server na porta 5000
```

### Banco de Dados
```bash
npm run db:push  # Aplica schema ao banco
```

### Tecnologias Principais
- **Frontend**: React + TypeScript + Tailwind CSS
- **Backend**: Express + TypeScript
- **Database**: PostgreSQL (Neon)
- **ORM**: Drizzle
- **UI**: shadcn/ui + componentes customizados
- **Styling**: Tailwind + CSS customizado

---

## 🎯 Padrões de Código

### Componentes
```tsx
// ✅ Correto - Seguindo padrões do design system
export function MeuComponente() {
  return (
    <Card className="premium-card">
      <CardHeader>
        <CardTitle className="gradient-text">
          Título com Gradiente
        </CardTitle>
      </CardHeader>
      <CardContent className="animate-fade-in">
        <p className="text-muted-foreground">Conteúdo...</p>
      </CardContent>
    </Card>
  );
}
```

### Páginas
```tsx
// ✅ Correto - Layout com background dinâmico
export default function MinhaPage() {
  return (
    <div className="min-h-screen dynamic-bg">
      <div className="container mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold text-center mb-8 gradient-text animate-fade-in">
          Título da Página
        </h1>
        {/* Conteúdo */}
      </div>
    </div>
  );
}
```

### Animações
```tsx
// ✅ Correto - Usando delays escalonados
<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
  {items.map((item, index) => (
    <Card 
      key={item.id}
      className={`premium-card animate-fade-up animation-delay-${index * 100}`}
    >
      {/* Conteúdo */}
    </Card>
  ))}
</div>
```

---

## 📱 Responsividade

### Breakpoints Padrão
- **sm**: 640px (tablet pequeno)
- **md**: 768px (tablet)  
- **lg**: 1024px (desktop pequeno)
- **xl**: 1280px (desktop)
- **2xl**: 1536px (desktop grande)

### Padrões Comuns
```tsx
// Grid responsivo
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

// Texto responsivo  
<h1 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl">

// Padding responsivo
<div className="px-4 sm:px-6 lg:px-8">
```

---

## 🔍 Debugging

### Classes de Debug (desenvolvimento)
```css
.debug-border { border: 1px solid red !important; }
.debug-bg { background-color: rgba(255, 0, 0, 0.1) !important; }
```

### Logs Importantes
- Server: Porta 5000
- Banco: Configurado via DATABASE_URL
- Build: `npm run build`

---

## 📚 Referências Rápidas

### Cores Principais
```css
--miun-orange: #FF5E3A    /* Laranja principal */
--miun-pink: #FD2062      /* Rosa vibrante */
--miun-black: #000000     /* Preto principal */
--miun-card: #1A1A1A      /* Cards e superfícies */
```

### Classes Utilitárias Essenciais
```css
.gradient-text           /* Texto com gradiente da marca */
.premium-card           /* Card com efeito premium */
.dynamic-bg             /* Fundo com animação sutil */
.animate-fade-in        /* Animação de entrada */
.premium-button-shimmer /* Botão com efeito shimmer */
```

---

## 🚨 Checklist de Desenvolvimento

Antes de fazer qualquer commit:

- [ ] Li a documentação do design system
- [ ] Usei as cores e gradientes corretos
- [ ] Apliquei as classes utilitárias adequadas
- [ ] Testei responsividade em todos os breakpoints
- [ ] Verifiquei animações e transições
- [ ] Seguiu padrões de acessibilidade
- [ ] Código limpo e documentado

---

## 📞 Suporte

- **Documentação**: [./docs/](./docs/)
- **Design System**: [./docs/DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md)
- **Tokens**: [./docs/DESIGN_TOKENS.json](./docs/DESIGN_TOKENS.json)

---

*Este documento deve ser consultado regularmente e atualizado conforme a evolução da plataforma.*
