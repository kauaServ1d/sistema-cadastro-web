# Sistema de Cadastro Web

Sistema de cadastro de clientes desenvolvido como projeto do curso **Técnico em Desenvolvimento de Sistemas**, com formulário validado, listagem com busca, edição e exclusão. Funciona de dois jeitos: **modo demo** (abrindo o HTML, dados no navegador) e **com banco de dados** (PHP + MySQL no XAMPP).

## Funcionalidades

- Cadastro de cliente com nome, e-mail, telefone (com máscara automática) e data de nascimento
- Validação no navegador e no servidor: nome completo, e-mail válido, telefone com DDD, data não futura e e-mail sem duplicar
- Listagem de clientes com idade calculada automaticamente
- Busca por nome, e-mail ou telefone (ignora acentos)
- Editar e excluir cadastros, com confirmação antes de excluir
- Layout responsivo: formulário e lista lado a lado no computador, empilhados no celular
- API em PHP com prepared statements (proteção contra SQL injection) e respostas em JSON

## Tecnologias

- HTML5, CSS3 e JavaScript puro (front-end)
- PHP com MySQLi e prepared statements (back-end)
- MySQL (banco `cadastro_web`, tabela `clientes`)

## Como rodar

### Modo demo (sem servidor)

Abra o `index.html` no navegador. Os cadastros ficam salvos no `localStorage` do navegador e dois clientes de exemplo já vêm cadastrados para testar.

### Com PHP e MySQL (XAMPP)

1. Inicie o Apache e o MySQL no XAMPP.
2. Importe o `database.sql` no phpMyAdmin (cria o banco `cadastro_web` e a tabela `clientes`).
3. Copie a pasta do projeto para `htdocs`.
4. Em `api/`, copie `config.example.php` para `config.php` e ajuste usuário/senha do seu MySQL. O `config.php` está no `.gitignore` para a senha não ir para o GitHub.
5. Acesse `http://localhost/sistema-cadastro-web` — a faixa no topo muda para verde indicando a conexão com o banco.

## Estrutura

```
sistema-cadastro-web/
├── index.html          # formulário + listagem
├── css/style.css
├── js/app.js           # validação, busca, demo localStorage e chamadas à API
├── api/
│   ├── config.example.php
│   ├── conexao.php     # conexão + validação compartilhada
│   ├── listar.php
│   ├── inserir.php
│   ├── atualizar.php
│   └── excluir.php
└── database.sql
```

## Autor

**Kauã Silva de Souza Levino** — Técnico em Desenvolvimento de Sistemas

- GitHub: https://github.com/kauaServ1d
- LinkedIn: https://www.linkedin.com/in/kauã-silva-de-souza-levino-679a1b322
