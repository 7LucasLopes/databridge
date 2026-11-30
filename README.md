# DataBridge 1.0

**Aplicação para padronização e validação de dados financeiros.**

O DataBridge é um projeto pessoal desenvolvido com o objetivo de simular um processo de integração de dados financeiros provenientes de diferentes empresas.

A aplicação recebe dados em formatos distintos, realiza a normalização para um padrão interno, valida os pagamentos conforme regras de negócio e separa os registros aprovados dos rejeitados.

O projeto foi desenvolvido como parte dos meus estudos em JavaScript, com foco em lógica de programação, manipulação de dados e separação de responsabilidades.

## Objetivo

Empresas diferentes podem utilizar estruturas distintas para representar informações financeiras. Isso pode dificultar o processamento e a integração desses dados em um único sistema.

O DataBridge busca simular uma solução para esse cenário, estabelecendo um formato interno padronizado que permite processar informações independentemente da estrutura original enviada por cada empresa.

## Funcionalidades

- Recebimento de dados financeiros em formato JSON.
- Suporte a quatro estruturas de clientes fictícios: BWD, GBN, SLJ e AWN.
- Normalização dos dados para um formato interno padronizado.
- Validação individual dos pagamentos conforme regras de negócio.
- Separação entre pagamentos aprovados e rejeitados.
- Identificação dos motivos de rejeição.
- Tratamento de erros relacionados à estrutura e à leitura do JSON.
- Exportação dos pagamentos aprovados em formato JSON.

## Tecnologias utilizadas

- **HTML5:** estruturação da aplicação.
- **CSS3:** estilização e organização da interface.
- **JavaScript:** processamento, normalização, validação e manipulação dos dados.

## Como funciona

O processamento segue um fluxo dividido em etapas:

1. **Entrada de dados:** o usuário seleciona uma empresa e fornece os dados em formato JSON.
2. **Normalização:** os dados recebidos são convertidos para o padrão interno do DataBridge.
3. **Validação:** cada pagamento é analisado individualmente conforme as regras de negócio.
4. **Classificação:** os pagamentos são separados entre aprovados e rejeitados.
5. **Exportação:** os registros aprovados podem ser exportados em um novo arquivo JSON.

## Estrutura do projeto

```text
DataBridge/
│
├── index.html
├── README.md
│
├── css/
│   └── style.css
│
└── js/
|   └── script.js
│
└── studies/
    └── ...
```

## Como executar

1. Faça o clone do repositório:

```bash
git clone https://github.com/SEU-USUARIO/DataBridge.git
```

2. Entre na pasta do projeto:

```bash
cd DataBridge
```

3. Abra o arquivo `index.html` no navegador.

Não é necessário instalar dependências ou configurar um servidor para executar esta versão.

## Limitações da versão 1.0

Esta versão possui foco no processamento realizado no próprio navegador.

- Não possui backend.
- Não utiliza banco de dados.
- Não realiza integração com APIs externas.
- Os dados são fornecidos manualmente pelo usuário por meio de arquivos ou conteúdo JSON.

## Próximos passos

O DataBridge é um projeto em evolução. Nas próximas versões, pretendo explorar:

- Desenvolvimento de backend com Node.js.
- Criação e consumo de APIs REST.
- Integração com bancos de dados.
- Recebimento automatizado de dados de diferentes fontes.
- Aprimoramento da arquitetura e da organização do sistema.

## Processo de desenvolvimento

O projeto foi desenvolvido como parte de um processo de aprendizado, utilizando o ChatGPT como ferramenta de apoio para discutir soluções, compreender conceitos, avaliar decisões técnicas e auxiliar na implementação.

O foco principal foi desenvolver não apenas a aplicação, mas também o raciocínio relacionado à organização do código, separação de responsabilidades e evolução de sistemas.

---

**DataBridge 1.0 — Projeto pessoal de estudos em desenvolvimento de software.**