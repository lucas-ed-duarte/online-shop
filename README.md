# Online Shop

Aplicação web full-stack que simula uma plataforma de comércio eletrônico, permitindo que usuários criem contas, cadastrem seus próprios produtos e adquiram produtos disponibilizados por outros usuários.

O projeto foi desenvolvido utilizando Node.js, Express e MongoDB, seguindo o padrão arquitetural MVC (Model-View-Controller).

## Funcionalidades

### Autenticação e gerenciamento de usuários
- Cadastro de usuários.
- Login e logout.
- Hash de senhas utilizando Bcrypt.
- Gerenciamento de sessões.
- Controle de acesso a rotas protegidas.

### Gerenciamento de produtos
- Cadastro de produtos.
- Upload de imagens.
- Edição e exclusão de produtos.
- Visualização dos produtos cadastrados por outros usuários.
- Visualização de detalhes dos produtos.

### Carrinho de compras
- Adição e remoção de produtos.
- Gerenciamento de quantidades.
- Simulação de checkout.

### Gerenciamento de pedidos
- Criação de pedidos.
- Histórico de compras.
- Geração de documentos de compra em PDF.

### Funcionalidades adicionais
- Paginação de produtos.
- Validação de dados de entrada.
- Geração de tokens CSRF.
- Tratamento de erros.
- Mensagens de feedback ao usuário.

## Tecnologias utilizadas

| Tecnologia | Finalidade |
|---|---|
| JavaScript | Linguagem de programação |
| Node.js | Ambiente de execução |
| Express | Framework back-end |
| MongoDB | Banco de dados NoSQL |
| Mongoose | Modelagem e manipulação de dados |
| EJS | Template engine |
| HTML5 e CSS3 | Estrutura e estilização |
| Bootstrap | Estilização da interface |
| Multer | Upload de imagens |
| Bcrypt.js | Hash de senhas |
| Express Session | Gerenciamento de sessões |
| Connect MongoDB Session | Persistência de sessões |
| Express Validator | Validação de dados |
| PDFKit | Geração de documentos PDF |
| Helmet | Configuração de cabeçalhos HTTP de segurança |
| CSRF Sync | Gerenciamento de tokens CSRF |
| Dotenv | Gerenciamento de variáveis de ambiente |

## Estrutura do projeto

```text
online-shop/
├── controllers/
│   ├── admin.js
│   ├── auth.js
│   ├── error.js
│   └── shop.js
├── middleware/
│   └── is-auth.js
├── models/
│   ├── order.js
│   ├── product.js
│   └── user.js
├── routes/
│   ├── admin.js
│   ├── auth.js
│   └── shop.js
├── public/
│   └── css/
├── views/
│   ├── admin/
│   ├── auth/
│   ├── error/
│   ├── includes/
│   └── shop/
├── app.js
├── package.json
└── package-lock.json
```

## Arquitetura

O projeto segue o padrão MVC (Model-View-Controller), promovendo a separação de responsabilidades entre os componentes da aplicação.

- **Models:** responsáveis pela estrutura e manipulação dos dados no MongoDB.
- **Views:** responsáveis pela apresentação das informações ao usuário, utilizando EJS.
- **Controllers:** responsáveis pelo processamento das requisições e pela lógica da aplicação.
- **Routes:** responsáveis pelo direcionamento das requisições aos respectivos controllers.
- **Middleware:** responsável pelo processamento intermediário das requisições, incluindo o controle de acesso.

## Banco de dados

A aplicação utiliza MongoDB com Mongoose e possui três modelos principais:

- **User:** armazena informações dos usuários e seus carrinhos de compras.
- **Product:** armazena informações dos produtos e sua associação aos usuários responsáveis pelo cadastro.
- **Order:** armazena informações dos pedidos realizados.

As sessões dos usuários também são persistidas no MongoDB.

## Instalação e configuração

### Pré-requisitos

- Node.js
- npm
- Git
- Uma conta no MongoDB Atlas

### 1. Clone o repositório

```bash
git clone <URL_DO_REPOSITORIO>
cd online-shop
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure o MongoDB Atlas

- Crie um cluster no MongoDB Atlas.
- Crie um usuário de banco de dados com permissões de leitura e escrita.
- Autorize seu endereço IP nas configurações de acesso à rede (Network Access).
- Obtenha a string de conexão do cluster.

### 4. Configure as variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto com as seguintes variáveis:

```env
MONGO_USER=seu_usuario
MONGO_PASSWORD=sua_senha
MONGO_HOST=seu_cluster.mongodb.net
MONGO_DEFAULT_DATABASE=online-shop
PORT=3000
```

| Variável | Descrição |
|---|---|
| `MONGO_USER` | Nome do usuário do banco de dados |
| `MONGO_PASSWORD` | Senha do usuário do banco de dados |
| `MONGO_HOST` | Endereço do cluster MongoDB Atlas |
| `MONGO_DEFAULT_DATABASE` | Nome do banco de dados |
| `PORT` | Porta de execução da aplicação (opcional, padrão 3000) |

O valor de `MONGO_HOST` deve corresponder apenas ao endereço do cluster, sem o protocolo, as credenciais ou o nome do banco de dados.

Por exemplo, considerando a seguinte string de conexão:

```text
mongodb+srv://usuario:senha@cluster0.abc123.mongodb.net/
```

A variável deverá ser configurada como:

```env
MONGO_HOST=cluster0.abc123.mongodb.net
```

Caso a senha contenha caracteres especiais reservados em URLs, utilize sua representação percent-encoded na variável `MONGO_PASSWORD`.

Não compartilhe nem versione o arquivo `.env`, pois ele contém credenciais de acesso ao banco de dados.

### 5. Crie o diretório de imagens

Crie um diretório chamado `images` na raiz do projeto, caso ele ainda não exista. Esse diretório será utilizado para armazenar as imagens dos produtos.

```bash
mkdir images
```

### 6. Execute a aplicação

Para iniciar a aplicação:

```bash
npm start
```

Para executar em modo de desenvolvimento, com reinicialização automática utilizando Nodemon:

```bash
npm run start:dev
```

### 7. Acesse a aplicação

Com a configuração padrão de porta, acesse:

```text
http://localhost:3000
```

## Sobre o projeto

Este é um projeto pessoal desenvolvido com fins educacionais, com o objetivo de consolidar conhecimentos em desenvolvimento web full-stack, arquitetura MVC, bancos de dados, autenticação e gerenciamento de sessões.

A aplicação simula o funcionamento de uma plataforma de comércio eletrônico. Não há integração com gateways de pagamento ou processamento de transações financeiras reais. Os documentos PDF gerados possuem caráter demonstrativo e não possuem validade fiscal.
