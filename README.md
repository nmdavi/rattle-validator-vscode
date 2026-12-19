# Rattle Validator para VS Code

**Português** | [English](README.en.md)

Extensão **não oficial** que mostra no VS Code os erros e avisos do compilador [Rattle](https://github.com/anthropics/rattle), a linguagem de programação verificada da Anthropic, inspirada em Rust.

> Este projeto não tem relação com a Anthropic nem é endossado por ela. O Rattle é um *research preview* sem manutenção oficial. Criado e mantido por **Davi ([@nmdavi](https://github.com/nmdavi))**.

## Recursos

- Reconhece arquivos `.rt` e `.rattle` como linguagem Rattle.
- Comentários (`//`, `/* */`), pares de colchetes e fechamento automático.
- Roda o CLI do Rattle ao abrir e ao salvar o arquivo, ou enquanto você digita, e mostra os erros sublinhados no editor e no painel **Problems**.
- Comando **Rattle: Validar arquivo atual** (`Ctrl+Shift+P`).
- A saída completa do compilador fica no canal de saída **Rattle**.

## Requisitos

O executável `rattle` precisa estar instalado e acessível. Veja como compilá-lo no [repositório oficial](https://github.com/anthropics/rattle#building-from-source). O Rattle oficialmente só suporta **Linux x86-64**. No Windows, use o VS Code com **WSL** ou **Remote - SSH**.

## Configurações

| Configuração | Padrão | Descrição |
|---|---|---|
| `rattle.command` | `rattle` | Caminho do executável. |
| `rattle.args` | `["check", "${file}"]` | Argumentos passados ao CLI. `${file}` vira o caminho do arquivo atual. |
| `rattle.outputPattern` | regex `arquivo:linha:coluna: severidade: mensagem` | Regex com grupos nomeados `file`, `line`, `col`, `severity` e `message`, aplicado a cada linha da saída. |
| `rattle.validateOn` | `save` | `save`, `type` ou `manual`. |
| `rattle.timeoutMs` | `60000` | Tempo máximo de cada validação, em milissegundos. |

### Importante

A documentação pública do Rattle não define o subcomando de verificação nem o formato da saída de erros. Os valores padrão de `rattle.args` e `rattle.outputPattern` são uma suposição. Se os erros não aparecerem, confira a saída no canal **Rattle** e ajuste essas duas configurações. Exemplo:

```json
{
  "rattle.command": "/opt/rattle/bin/rattle",
  "rattle.args": ["check", "${file}"],
  "rattle.outputPattern": "^(?<file>[^:]+):(?<line>\\d+):(?<col>\\d+): (?<severity>error|warning): (?<message>.+)$"
}
```

## Instalação manual

```bash
code --install-extension rattle-validator-0.1.0.vsix
```

## Desenvolvimento

```bash
npm install
npm run compile
npm run package   # gera o .vsix
```

Contribuições são bem-vindas. Abra uma [issue](https://github.com/nmdavi/rattle-vscode/issues) ou envie um pull request.

## Autor

**Davi** — [github.com/nmdavi](https://github.com/nmdavi)

## Licença

[MIT](LICENSE) © 2026 Davi
