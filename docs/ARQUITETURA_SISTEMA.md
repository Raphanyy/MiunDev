# Arquitetura do Sistema Miun - Documentação Completa

## 📋 Índice
1. [Visão Geral do Sistema](#visão-geral-do-sistema)
2. [Estrutura do Banco de Dados](#estrutura-do-banco-de-dados)
3. [Arquitetura de APIs](#arquitetura-de-apis)
4. [Organização de Rotas](#organização-de-rotas)
5. [Painéis e Interfaces](#painéis-e-interfaces)
6. [Fluxo de Dados](#fluxo-de-dados)
7. [Segurança e Autenticação](#segurança-e-autenticação)
8. [Funcionalidades Implementadas](#funcionalidades-implementadas)

## 🎯 Visão Geral do Sistema

O Miun é uma plataforma completa de descoberta local que conecta usuários a empresas locais. O sistema possui:

- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Node.js + Express + TypeScript
- **Banco de Dados**: PostgreSQL com Drizzle ORM
- **Autenticação**: JWT com sessões persistentes
- **Storage**: Sistema híbrido (MemStorage para dev, PostgreSQL para produção)

## 🗄️ Estrutura do Banco de Dados

### 1. Tabela: `users` (Usuários Consumidores)
**Função**: Armazena dados dos usuários que buscam serviços
```sql
- id: Identificador único
- username: Nome de usuário único
- email: Email único
- password: Senha criptografada
- fullName: Nome completo
- displayName: Nome de exibição
- phone: Telefone
- bio: Biografia
- profilePicture: Foto de perfil
- location: Localização
- createdAt: Data de criação
```

### 2. Tabela: `business_users` (Usuários Empresariais)
**Função**: Armazena dados dos proprietários de negócios
```sql
- id: Identificador único
- username: Nome de usuário único (NOVO)
- email: Email único
- password: Senha criptografada
- businessName: Nome do negócio
- ownerName: Nome do proprietário
- phone: Telefone
- cnpj: CNPJ (opcional)
- isActive: Status ativo
- createdAt: Data de criação
```

### 3. Tabela: `businesses` (Negócios)
**Função**: Informações completas dos estabelecimentos
```sql
- id: Identificador único
- name: Nome do negócio
- description: Descrição
- categoryId: Categoria principal
- address: Endereço completo
- local: Local específico
- street: Rua
- neighborhood: Bairro
- city: Cidade
- state: Estado
- zipCode: CEP
- latitude/longitude: Coordenadas
- phone: Telefone
- website: Site
- email: Email
- instagram: Instagram
- workingHours: Horário de funcionamento
- rating: Avaliação média
- reviewCount: Número de avaliações
- priceRange: Faixa de preço
- photos: Array de fotos
- amenities: Comodidades
- policies: Políticas (JSON)
- faqs: Perguntas frequentes (JSON)
- hostInfo: Informações do anfitrião (JSON)
- ownerId: ID do proprietário
- planType: Tipo de plano
- isVerified: Verificado
- createdAt/updatedAt: Timestamps
```

### 4. Tabela: `categories` (Categorias)
**Função**: Categorias de negócios
```sql
- id: Identificador único
- name: Nome da categoria
- slug: Slug único
- icon: Ícone
- description: Descrição
- businessCount: Contador de negócios
```

### 5. Tabela: `business_categories` (Relação Many-to-Many)
**Função**: Relaciona negócios com múltiplas categorias
```sql
- id: Identificador único
- businessId: ID do negócio
- categoryId: ID da categoria
- createdAt: Data de criação
```

### 6. Tabela: `reviews` (Avaliações)
**Função**: Avaliações dos usuários
```sql
- id: Identificador único
- userId: ID do usuário
- businessId: ID do negócio
- rating: Nota (1-5)
- comment: Comentário
- createdAt: Data de criação
```

### 7. Tabela: `favorites` (Favoritos)
**Função**: Negócios favoritos dos usuários
```sql
- id: Identificador único
- userId: ID do usuário
- businessId: ID do negócio
- createdAt: Data de criação
```

### 8. Tabela: `business_metrics` (Métricas)
**Função**: Analytics dos negócios
```sql
- id: Identificador único
- businessId: ID do negócio
- date: Data
- views: Visualizações
- clicks: Cliques
- calls: Ligações
- websiteVisits: Visitas ao site
- favoritesCount: Contador de favoritos
- reviewsReceived: Avaliações recebidas
```

### 9. Tabelas Auxiliares
- `subcategories`: Subcategorias
- `user_categories`: Preferências do usuário
- `business_amenities`: Comodidades do negócio
- `business_policies`: Políticas do negócio
- `business_faq`: FAQ do negócio
- `business_proprietor_info`: Info do proprietário

## 🚀 Arquitetura de APIs

### Estrutura Base
```
/api
├── /auth           # Autenticação de usuários
├── /business       # APIs de negócios
├── /categories     # Gerenciamento de categorias
├── /favorites      # Sistema de favoritos
├── /reviews        # Sistema de avaliações
├── /upload         # Upload de arquivos
└── /users          # Gerenciamento de usuários
```

### APIs Detalhadas

#### 1. Autenticação de Usuários (`/api/auth`)
```typescript
POST /register      # Registro de novo usuário
POST /login         # Login de usuário
POST /logout        # Logout
GET  /me           # Dados do usuário atual
```

#### 2. Autenticação Empresarial (`/api/business/auth`)
```typescript
POST /register      # Registro de empresa (com username)
POST /login         # Login empresarial (com username)
POST /logout        # Logout empresarial
```

#### 3. Dashboard Empresarial (`/api/business/dashboard`)
```typescript
GET  /business      # Dados do negócio
PUT  /info          # Atualizar informações básicas
PUT  /categories    # Atualizar categorias
GET  /categories    # Buscar categorias do negócio
PUT  /location      # Atualizar localização
PUT  /details       # Atualizar detalhes
PUT  /photos        # Upload de fotos
GET  /reviews       # Buscar avaliações
GET  /amenities     # Buscar comodidades
PUT  /amenities     # Atualizar comodidades
GET  /policies      # Buscar políticas
PUT  /policies      # Atualizar políticas
GET  /faq           # Buscar FAQ
PUT  /faq           # Atualizar FAQ
PUT  /proprietor    # Atualizar info do proprietário
```

#### 4. APIs Públicas de Negócios (`/api/businesses`)
```typescript
GET  /              # Listar todos os negócios
GET  /featured      # Negócios em destaque
GET  /search        # Buscar negócios
GET  /nearby        # Negócios próximos
GET  /:id           # Detalhes do negócio
GET  /:id/reviews   # Avaliações do negócio
```

#### 5. Sistema de Categorias (`/api/categories`)
```typescript
GET  /              # Listar categorias
GET  /:slug         # Detalhes da categoria
GET  /:slug/subcategories  # Subcategorias
```

#### 6. Sistema de Favoritos (`/api/favorites`)
```typescript
GET  /              # Listar favoritos do usuário
POST /              # Adicionar favorito
DELETE /:businessId # Remover favorito
GET  /check/:businessId # Verificar se é favorito
```

#### 7. Sistema de Avaliações (`/api/reviews`)
```typescript
POST /              # Criar avaliação
GET  /business/:id  # Avaliações de um negócio
GET  /user          # Avaliações do usuário
```

## 🗺️ Organização de Rotas (Frontend)

### Rotas Públicas
```
/                   # Homepage
/search             # Página de busca
/categories         # Listagem de categorias
/category/:slug     # Categoria específica
/app/business/:id   # Detalhes do negócio (Web)
/app/business/:id/mobile # Detalhes do negócio (Mobile)
```

### Rotas de Autenticação
```
/login              # Login de usuário
/register           # Registro de usuário
/business-login     # Login empresarial
/business-register  # Registro empresarial
```

### Rotas Privadas - Usuário
```
/profile            # Perfil do usuário
/profile/advanced   # Configurações avançadas
/favorites          # Negócios favoritos
```

### Rotas Privadas - Empresa
```
/business/dashboard # Dashboard empresarial
├── overview        # Visão geral
├── business        # Meu negócio
├── analytics       # Analytics
├── reviews         # Avaliações
├── promotion       # Promoção
├── events          # Eventos
└── settings        # Configurações
```

## 📊 Painéis e Interfaces

### 1. Painel do Usuário
- **Perfil**: Informações pessoais, foto, bio
- **Favoritos**: Lista de negócios salvos
- **Avaliações**: Histórico de avaliações
- **Preferências**: Categorias favoritas

### 2. Painel Empresarial (Dashboard)
- **Visão Geral**: Métricas e resumo
- **Meu Negócio**: Configuração completa
  - Informações básicas (com username)
  - Categorias
  - Localização
  - Detalhes e horários
  - Fotos (até 6)
  - Comodidades
  - Políticas
  - FAQ
- **Analytics**: Visualizações, cliques, conversões
- **Avaliações**: Gerenciamento de reviews
- **Promoção**: Marketing e destaque
- **Eventos**: Agenda de eventos
- **Configurações**: Plano, verificação, etc

## 🔄 Fluxo de Dados

### 1. Fluxo de Autenticação
```
Usuário → Login → JWT Token → LocalStorage → Requisições Autenticadas
```

### 2. Fluxo de Busca
```
Usuário → Busca/Filtros → API → PostgreSQL → Resultados → Interface
```

### 3. Fluxo de Atualização (Dashboard)
```
Empresa → Dashboard → Formulário → API → Validação → DB → Confirmação
```

### 4. Sistema de Cache
```
TanStack Query → Cache Local → Invalidação Seletiva → Atualização
```

## 🔐 Segurança e Autenticação

### 1. Autenticação JWT
- Tokens separados para usuários e empresas
- Expiração de 7 dias
- Refresh automático

### 2. Middleware de Autenticação
- `authenticateUser`: Para rotas de usuário
- `authenticateBusinessUser`: Para rotas empresariais

### 3. Validação de Dados
- Zod schemas para todas as entradas
- Sanitização de dados
- Validação de tipos

### 4. Segurança de Senhas
- Bcrypt para hash
- Salt rounds: 10
- Comparação segura

## ✅ Funcionalidades Implementadas

### 1. Sistema de Usuários
- ✅ Registro/Login com username único
- ✅ Perfil completo com foto
- ✅ Sistema de preferências
- ✅ Favoritos
- ✅ Avaliações

### 2. Sistema Empresarial
- ✅ Registro/Login com username único
- ✅ Dashboard completo
- ✅ Gestão de negócio
- ✅ Upload de múltiplas fotos
- ✅ Analytics e métricas
- ✅ Gestão de avaliações

### 3. Sistema de Busca
- ✅ Busca por texto
- ✅ Filtro por categoria
- ✅ Busca por proximidade
- ✅ "Ao Seu Redor"
- ✅ Ordenação por relevância

### 4. Sistema de Avaliações
- ✅ Criar avaliação
- ✅ Média de ratings
- ✅ Comentários
- ✅ Uma avaliação por usuário/negócio

### 5. Sistema de Favoritos
- ✅ Adicionar/remover favoritos
- ✅ Lista de favoritos
- ✅ Indicador visual
- ✅ Contadores

### 6. Upload de Arquivos
- ✅ Upload de imagens
- ✅ Redimensionamento automático
- ✅ Limpeza automática
- ✅ Múltiplas fotos por negócio

### 7. Sistema de Limpeza
- ✅ Limpeza de fotos órfãs
- ✅ Limpeza de dados vazios
- ✅ Execução automática (6h)
- ✅ Endpoint administrativo

### 8. Interfaces Responsivas
- ✅ Design mobile-first
- ✅ Versões Web/Mobile separadas
- ✅ Navegação adaptativa
- ✅ Touch gestures (mobile)

## 📝 Observações Importantes

1. **Username Único**: Cada empresa tem um username único para identificação
2. **Dados Reais**: Sistema não usa dados mockados, apenas dados reais do banco
3. **Limpeza Automática**: Sistema limpa dados órfãos automaticamente
4. **Substituição de Dados**: Atualizações substituem dados antigos completamente
5. **Validação Robusta**: Todas as entradas são validadas com Zod
6. **Cache Inteligente**: TanStack Query gerencia cache automaticamente

Esta documentação representa a estrutura completa e organizada do sistema Miun, facilitando o entendimento e manutenção por desenvolvedores.