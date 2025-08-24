# Design System da Plataforma Miun
### Identidade Visual e Padrões de Design - Documento Obrigatório

> **⚠️ IMPORTANTE**: Este documento é OBRIGATÓRIO para qualquer nova solicitação de desenvolvimento na plataforma Miun. Todos os componentes, páginas e features devem seguir rigorosamente estes padrões estabelecidos.

---

## 🎨 Identidade da Marca

### Conceito
- **Nome**: Miun 
- **Slogan**: "Tudo em um só lugar"
- **Personalidade**: Moderna, premium, intuitiva e vibrante
- **Tom**: Profissional mas acessível, confiável e inovadora

### Filosofia Visual
- **Dark-first**: Design primariamente escuro com acentos vibrantes
- **Premium**: Efeitos sofisticados com gradientes e animações suaves
- **Minimalista**: Interface limpa com foco no conteúdo
- **Responsiva**: Adaptação perfeita para todos os dispositivos

---

## 🎯 Cores Principais

### Palette Primária
```css
/* Cores da Marca */
--miun-orange: hsl(15, 100%, 61%)    /* #FF5E3A - Laranja principal */
--miun-pink: hsl(342, 98%, 61%)      /* #FD2062 - Rosa vibrante */

/* Gradient Principal */
background: linear-gradient(to right, #FF5E3A, #FD2062)
```

### Palette Estendida Premium
```css
/* Cores Premium para elementos especiais */
--premium-purple: #8B5CF6   /* Roxo premium */
--premium-blue: #3B82F6     /* Azul premium */
--premium-cyan: #06B6D4     /* Ciano premium */
--premium-green: #10B981    /* Verde premium */
```

### Cores de Interface
```css
/* Backgrounds */
--background: hsl(0, 0%, 0%)         /* #000000 - Preto principal */
--miun-dark: hsl(0, 0%, 4%)          /* #0A0A0A - Preto suave */
--miun-card: hsl(0, 0%, 10%)         /* #1A1A1A - Cards */
--card: hsl(0, 0%, 10%)              /* #1A1A1A - Superfícies */

/* Bordas e Separadores */
--border: hsl(0, 0%, 15%)            /* #262626 - Bordas principais */
--miun-border: hsl(0, 0%, 15%)       /* #262626 - Bordas customizadas */
--input: hsl(0, 0%, 15%)             /* #262626 - Campos de entrada */

/* Textos */
--foreground: hsl(0, 0%, 100%)       /* #FFFFFF - Texto principal */
--muted-foreground: hsl(0, 0%, 64%)  /* #A3A3A3 - Texto secundário */
--miun-text-secondary: hsl(0, 0%, 65%) /* #A6A6A6 - Texto terciário */

/* Estados */
--primary: hsl(15, 100%, 61%)        /* #FF5E3A - Primário */
--secondary: hsl(0, 0%, 15%)         /* #262626 - Secundário */
--accent: hsl(0, 0%, 15%)            /* #262626 - Acentos */
--destructive: hsl(0, 84%, 60%)      /* #EF4444 - Erro/Destrutivo */
```

---

## 📝 Tipografia

### Fonte Principal
```css
--font-miun: 'Nunito', sans-serif
```

### Hierarquia Tipográfica
```css
/* Classe de Marca */
.miun-brand {
  font-family: var(--font-miun);
  font-weight: 700;
  letter-spacing: -0.02em;
}

/* Texto Principal */
.main-text {
  font-family: 'Nunito', sans-serif;
  font-weight: 600;
}

/* Títulos */
.heading-text {
  font-family: 'Nunito', sans-serif;
  font-weight: 700;
}
```

### Pesos Utilizados
- **400**: Regular (texto corpo)
- **600**: Semi-bold (texto principal)
- **700**: Bold (títulos e marca)

---

## 🔧 Tokens de Design

### Raios de Borda
```css
--radius: 0.75rem  /* 12px - Raio padrão */

/* Aplicação */
rounded-lg    /* 8px */
rounded-xl    /* 12px */
rounded-2xl   /* 16px */
```

### Espaçamentos Padrão
- **Componentes**: `p-4`, `p-6`, `p-8`
- **Seções**: `py-12`, `py-16`, `py-20`
- **Containers**: `px-4`, `px-6`, `px-8`

### Sombras
```css
/* Sombra padrão de cards */
shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05)

/* Sombras premium com glow */
box-shadow: 0 0 20px rgba(255, 94, 58, 0.3)  /* Glow laranja */
box-shadow: 0 0 40px rgba(255, 94, 58, 0.6)  /* Glow intenso */
```

---

## 🎭 Classes Utilitárias Customizadas

### Gradientes de Texto
```css
.gradient-text {
  background: linear-gradient(to right, #FF5E3A, #FD2062);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.premium-gradient-text {
  background: linear-gradient(135deg, #FF5E3A, #FD2062, #8B5CF6, #3B82F6);
  background-size: 300% 300%;
  animation: premiumTextGradient 6s ease-in-out infinite;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}
```

### Gradientes de Fundo
```css
.gradient-bg {
  background: linear-gradient(to right, #FF5E3A, #FD2062);
}

.premium-gradient {
  background: linear-gradient(to right, #FF5E3A, #FF7A3A, #FD2062);
  position: relative;
  overflow: hidden;
}
```

### Fundos Dinâmicos
```css
.dynamic-bg {
  background: linear-gradient(-45deg, #000000, #1a1a1a, #0a0a0a, #2a2a2a);
  background-size: 400% 400%;
  animation: gradientShift 15s ease infinite;
}

.animated-gradient {
  background: linear-gradient(-45deg, #000000, #1a1a1a, #0a0a0a, #2a2a2a);
  background-size: 400% 400%;
  animation: gradientShift 15s ease infinite;
}
```

---

## 🏗️ Componentes de Interface

### Cards Premium
```css
.premium-card {
  background-color: var(--miun-card);
  backdrop-filter: blur(4px);
  border: 1px solid var(--miun-border);
  border-radius: 1rem;
  transition: all 0.3s ease-out;
  background-color: rgba(255, 255, 255, 0.05);
}

.premium-card:hover {
  border-color: #FF5E3A;
  box-shadow: 0 8px 32px rgba(255, 94, 58, 0.2);
}

.premium-feature-card {
  background-color: var(--miun-card);
  backdrop-filter: blur(4px);
  border: 1px solid var(--miun-border);
  border-radius: 1rem;
  padding: 1.5rem;
  position: relative;
  overflow: hidden;
}
```

### Cards de Categoria
```css
.category-card {
  background-color: var(--miun-card);
  border: 1px solid var(--miun-border);
  border-radius: 0.75rem;
  padding: 1rem;
  text-align: center;
  cursor: pointer;
  position: relative;
  overflow: hidden;
}

.category-card:hover {
  border-color: #FF5E3A;
  background-color: rgba(255, 94, 58, 0.1);
}
```

### Cards de Negócio
```css
.business-card {
  background-color: var(--card);
  border: 1px solid var(--border);
  transition: all 0.3s ease-out;
}

.business-card:hover {
  border-color: #FF5E3A;
  box-shadow: 0 8px 32px rgba(255, 94, 58, 0.15);
}
```

### Navbar Responsiva
```css
.navbar-transparent {
  background: rgba(0, 0, 0, 0.1);
  border-bottom: 1px solid transparent;
  backdrop-filter: blur(0px);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.navbar-scroll {
  background: rgba(0, 0, 0, 0.85);
  border-bottom: 1px solid rgba(255, 94, 58, 0.3);
  backdrop-filter: blur(16px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
}
```

---

## ✨ Sistema de Animações

### Animações de Entrada
```css
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeUp {
  from {
    opacity: 0;
    transform: translateY(40px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in { animation: fadeIn 0.8s ease-out forwards; }
.animate-fade-up { animation: fadeUp 0.8s ease-out forwards; }
```

### Delays de Animação
```css
.animation-delay-100 { animation-delay: 0.1s; }
.animation-delay-200 { animation-delay: 0.2s; }
.animation-delay-300 { animation-delay: 0.3s; }
.animation-delay-500 { animation-delay: 0.5s; }
.animation-delay-700 { animation-delay: 0.7s; }
```

### Animações Contínuas
```css
@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
}

@keyframes pulseGlow {
  0%, 100% { box-shadow: 0 0 20px rgba(255, 94, 58, 0.3); }
  50% { box-shadow: 0 0 40px rgba(255, 94, 58, 0.6); }
}

@keyframes shimmer {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

.float-animation { animation: float 3s ease-in-out infinite; }
.pulse-glow { animation: pulseGlow 2s infinite; }
```

### Gradiente Dinâmico
```css
@keyframes gradientShift {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}
```

### Scroll Infinito
```css
@keyframes scrollLeft {
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
}

.animate-scroll-left {
  animation: scrollLeft 30s linear infinite;
}
```

---

## 🎪 Efeitos Premium

### Shimmer em Botões
```css
.premium-button-shimmer {
  position: relative;
  overflow: hidden;
}

.premium-button-shimmer::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent);
  transition: left 0.5s;
}

.premium-button-shimmer:hover::before {
  left: 100%;
}
```

### Shimmer em Cards
```css
.premium-feature-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 94, 58, 0.1), transparent);
  transition: left 0.8s ease-out;
}

.premium-feature-card:hover::before {
  left: 100%;
}
```

### Ícones Sparkle
```css
.sparkle-nav-icon {
  background: linear-gradient(135deg, #FF5E3A, #FD2062, #8B5CF6, #3B82F6, #FF5E3A);
  background-size: 300% 300%;
  animation: simpleSparkleGradient 3s ease-in-out infinite;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  filter: drop-shadow(0 2px 6px rgba(255, 94, 58, 0.5));
}

.simple-sparkle-icon {
  background: linear-gradient(135deg, #FF5E3A, #FD2062, #8B5CF6, #3B82F6, #FF5E3A);
  background-size: 300% 300%;
  animation: simpleSparkleGradient 3s ease-in-out infinite;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  filter: drop-shadow(0 4px 12px rgba(255, 94, 58, 0.6));
}
```

### Efeitos de Hover
```css
.hover-glow:hover {
  box-shadow: 0 0 30px rgba(255, 94, 58, 0.3);
}

.hover-lift:hover {
  transform: translateY(-2px);
}

.card-hover {
  transition: all 0.3s ease-out;
}

.card-hover:hover {
  transform: scale(1.02);
  box-shadow: 0 8px 32px rgba(255, 94, 58, 0.2);
}
```

---

## 🏷️ Sistema de Badges e Estados

### Badges de Status
```html
<!-- Badge Premium -->
<Badge className="bg-gradient-to-r from-orange-500 to-pink-500 text-white">
  Premium
</Badge>

<!-- Badge Verificado -->
<Badge className="bg-green-500/20 text-green-400 border-green-500/30">
  Verificado
</Badge>

<!-- Badge Novo -->
<Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">
  Novo
</Badge>
```

### Estados de Interação
```css
/* Estado Ativo */
.active-state {
  background-color: rgba(255, 94, 58, 0.1);
  border-color: #FF5E3A;
  color: #FF5E3A;
}

/* Estado de Loading */
.loading-state {
  opacity: 0.6;
  pointer-events: none;
}

/* Estado Disabled */
.disabled-state {
  opacity: 0.4;
  cursor: not-allowed;
}
```

---

## 📱 Responsividade

### Breakpoints
```css
/* Mobile First */
sm: '640px'   /* Tablet pequeno */
md: '768px'   /* Tablet */
lg: '1024px'  /* Desktop pequeno */
xl: '1280px'  /* Desktop */
2xl: '1536px' /* Desktop grande */
```

### Patterns Responsivos
```html
<!-- Grid Responsivo -->
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

<!-- Padding Responsivo -->
<div className="px-4 sm:px-6 lg:px-8">

<!-- Texto Responsivo -->
<h1 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl">
```

---

## 🎯 Ícones e Recursos Visuais

### Biblioteca de Ícones
- **Primária**: Lucide React
- **Tamanhos padrão**: `h-4 w-4`, `h-5 w-5`, `h-6 w-6`
- **Cores**: Herdam cor do texto ou usam gradientes

### Padrões de Uso
```html
<!-- Ícone simples -->
<Search className="h-5 w-5 text-muted-foreground" />

<!-- Ícone com gradiente -->
<Sparkles className="h-6 w-6 sparkle-nav-icon" />

<!-- Ícone em botão -->
<Button>
  <ArrowRight className="h-4 w-4" />
  Continuar
</Button>
```

---

## 🔄 Padrões de Composição

### Layout de Cards
```html
<Card className="premium-card">
  <CardHeader>
    <CardTitle className="gradient-text">Título</CardTitle>
  </CardHeader>
  <CardContent>
    <p className="text-muted-foreground">Conteúdo...</p>
  </CardContent>
</Card>
```

### Seções de Landing
```html
<section className="py-16 px-4 dynamic-bg">
  <div className="max-w-6xl mx-auto">
    <h2 className="text-3xl font-bold text-center mb-8 gradient-text">
      Título da Seção
    </h2>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      <!-- Cards... -->
    </div>
  </div>
</section>
```

### Navegação Principal
```html
<nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${
  scrolled ? 'navbar-scroll' : 'navbar-transparent'
}`}>
  <!-- Conteúdo da navegação -->
</nav>
```

---

## 🎨 Diretrizes de Uso

### ✅ Faça
- Use sempre as classes utilitárias customizadas (`.gradient-text`, `.premium-card`, etc.)
- Aplique animações de entrada com delays escalonados
- Mantenha consistência nos raios de borda (`--radius`)
- Use a paleta de cores definida
- Implemente backdrop-blur em overlays
- Aplique estados de hover em elementos interativos
- Use gradientes da marca para elementos importantes

### ❌ Não Faça
- Criar novas classes de cor sem consultar este documento
- Usar animações excessivas ou distrativas
- Ignorar os breakpoints responsivos estabelecidos
- Misturar diferentes sistemas de cores
- Usar fontes diferentes de Nunito
- Criar novos padrões de shadow sem aprovação
- Usar cores estáticas para elementos premium

---

## 📋 Componentes Específicos

### Botões
```css
/* Variantes do Button component */
.button-primary    /* bg-primary hover:bg-primary/90 */
.button-secondary  /* bg-secondary hover:bg-secondary/80 */
.button-outline    /* border border-input hover:bg-accent */
.button-ghost      /* hover:bg-accent hover:text-accent-foreground */
.button-link       /* text-primary underline-offset-4 hover:underline */
```

### Formulários
```css
/* Campos de entrada */
.input {
  background-color: var(--input);
  border: 1px solid var(--border);
  border-radius: calc(var(--radius) - 2px);
}

.input:focus {
  border-color: var(--ring);
  box-shadow: 0 0 0 2px var(--ring);
}
```

### Modais e Overlays
```css
.modal-overlay {
  background-color: rgba(0, 0, 0, 0.8);
  backdrop-filter: blur(8px);
}

.modal-content {
  background-color: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
}
```

---

## 🔧 Utilidades de Debug

### Classes de Desenvolvimento
```css
/* Para debugging de layout */
.debug-border { border: 1px solid red !important; }
.debug-bg { background-color: rgba(255, 0, 0, 0.1) !important; }

/* Placeholder para desenvolvimento */
.placeholder-gradient {
  background: linear-gradient(45deg, #333, #666);
}
```

---

## 📝 Notas de Implementação

### Arquivos Importantes
- **CSS Principal**: `client/src/index.css`
- **Configuração Tailwind**: `tailwind.config.ts`
- **Utilitários**: `client/src/lib/utils.ts`
- **Componentes UI**: `client/src/components/ui/`

### Performance
- Todas as animações respeitam `prefers-reduced-motion`
- Uso de `will-change` para animações suaves
- Backdrop-filter com fallbacks para navegadores antigos
- Lazy loading de gradientes complexos

### Acessibilidade
- Contraste mínimo de 4.5:1 para textos
- Estados de foco visíveis
- Suporte a leitores de tela
- Redução de movimento quando solicitado

---

## 🚀 Futuras Expansões

### Planejado
- Tema claro opcional
- Animações micro-interações
- Componentes de data visualization
- Sistema de notificações toast
- Loading states personalizados

### Em Consideração
- Paleta de cores para diferentes setores
- Animações baseadas em scroll
- Efeitos de parallax sutis
- Integração com bibliotecas de animação

---

## 📞 Contato e Suporte

Para dúvidas sobre implementação ou sugestões de melhorias no design system, consulte sempre este documento primeiro. Todas as modificações devem manter consistência com os padrões estabelecidos.

**Última atualização**: Dezembro 2024
**Versão**: 1.0.0

---

> 💡 **Lembre-se**: Este design system é vivo e deve evoluir com a plataforma, mas sempre mantendo consistência e qualidade visual premium que representa a marca Miun.
