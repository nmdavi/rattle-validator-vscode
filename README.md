# Rattle Validator for VS Code

An **unofficial** extension that shows errors and warnings from the [Rattle](https://github.com/anthropics/rattle) compiler inside VS Code. Rattle is Anthropic's Rust-like, verified programming language.

> This project is not affiliated with or endorsed by Anthropic. Rattle is an unmaintained *research preview*. Created and maintained by **Davi ([@nmdavi](https://github.com/nmdavi))**.

## Features

- Recognizes `.rt` and `.rattle` files as the Rattle language.
- Comments (`//`, `/* */`), bracket matching and auto-closing pairs.
- Runs the Rattle CLI when a file is opened and saved, or while you type, and shows errors underlined in the editor and in the **Problems** panel.
- **Rattle: Validate current file** command (`Ctrl+Shift+P`).
- Full compiler output is available in the **Rattle** output channel.

## Requirements

The `rattle` executable must be installed and reachable. See how to build it in the [official repository](https://github.com/anthropics/rattle#building-from-source). Rattle officially supports **Linux x86-64** only. On Windows, use VS Code with **WSL** or **Remote - SSH**.

## Settings

| Setting | Default | Description |
|---|---|---|
| `rattle.command` | `rattle` | Path to the executable. |
| `rattle.args` | `["check", "${file}"]` | Arguments passed to the CLI. `${file}` is replaced with the current file path. |
| `rattle.outputPattern` | regex `file:line:column: severity: message` | Regex with named groups `file`, `line`, `col`, `severity` and `message`, applied to each output line. |
| `rattle.validateOn` | `save` | `save`, `type` or `manual`. |
| `rattle.timeoutMs` | `60000` | Maximum time per validation, in milliseconds. |

### Important

Rattle's public documentation does not define the check subcommand or the error output format. The defaults for `rattle.args` and `rattle.outputPattern` are assumptions. If errors don't show up, check the output in the **Rattle** channel and adjust these two settings. Example:

```json
{
  "rattle.command": "/opt/rattle/bin/rattle",
  "rattle.args": ["check", "${file}"],
  "rattle.outputPattern": "^(?<file>[^:]+):(?<line>\\d+):(?<col>\\d+): (?<severity>error|warning): (?<message>.+)$"
}
```

## Manual installation

```bash
code --install-extension rattle-validator-0.1.0.vsix
```

## Development

```bash
npm install
npm run compile
npm run package   # builds the .vsix
```

Contributions are welcome. Open an [issue](https://github.com/nmdavi/rattle-vscode/issues) or send a pull request.

## Author

**Davi** — [github.com/nmdavi](https://github.com/nmdavi)

## License

[MIT](LICENSE) © 2026 Davi
