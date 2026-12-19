import * as vscode from 'vscode';
import { spawn } from 'child_process';
import * as path from 'path';

let diags: vscode.DiagnosticCollection;
let out: vscode.OutputChannel;
const running = new Map<string, import('child_process').ChildProcess>();
const timers = new Map<string, NodeJS.Timeout>();

function validate(doc: vscode.TextDocument) {
  if (doc.languageId !== 'rattle' || doc.uri.scheme !== 'file') return;
  const cfg = vscode.workspace.getConfiguration('rattle');
  const cmd = cfg.get<string>('command', 'rattle');
  const args = cfg.get<string[]>('args', []).map(a => a.replace(/\$\{file\}/g, doc.fileName));
  const key = doc.uri.toString();
  running.get(key)?.kill();
  let re: RegExp;
  try { re = new RegExp(cfg.get<string>('outputPattern', ''), 'm'); }
  catch (e) { vscode.window.showErrorMessage('rattle.outputPattern inválido: ' + e); return; }

  const cwd = vscode.workspace.getWorkspaceFolder(doc.uri)?.uri.fsPath ?? path.dirname(doc.fileName);
  const p = spawn(cmd, args, { cwd });
  running.set(key, p);
  let buf = '';
  p.stdout.on('data', d => (buf += d));
  p.stderr.on('data', d => (buf += d));
  const t = setTimeout(() => p.kill(), cfg.get<number>('timeoutMs', 60000));
  p.on('error', e => {
    clearTimeout(t);
    vscode.window.showErrorMessage(`Rattle: não foi possível executar "${cmd}" (${e.message}). Ajuste rattle.command.`);
  });
  p.on('close', () => {
    clearTimeout(t);
    if (running.get(key) !== p) return;
    running.delete(key);
    out.appendLine(`$ ${cmd} ${args.join(' ')}\n${buf}`);
    const list: vscode.Diagnostic[] = [];
    for (const l of buf.split(/\r?\n/)) {
      const g = re.exec(l)?.groups;
      if (!g?.line) continue;
      if (g.file && path.resolve(cwd, g.file) !== path.resolve(doc.fileName)) continue;
      const ln = Math.max(0, Number(g.line) - 1);
      const col = g.col ? Math.max(0, Number(g.col) - 1) : 0;
      const range = g.col
        ? doc.getWordRangeAtPosition(new vscode.Position(ln, col)) ?? new vscode.Range(ln, col, ln, col + 1)
        : doc.lineAt(Math.min(ln, doc.lineCount - 1)).range;
      const sev = /warn/i.test(g.severity ?? '') ? vscode.DiagnosticSeverity.Warning
        : /info|note/i.test(g.severity ?? '') ? vscode.DiagnosticSeverity.Information
        : vscode.DiagnosticSeverity.Error;
      const d = new vscode.Diagnostic(range, g.message ?? l, sev);
      d.source = 'rattle';
      list.push(d);
    }
    diags.set(doc.uri, list);
  });
}

export function activate(ctx: vscode.ExtensionContext) {
  diags = vscode.languages.createDiagnosticCollection('rattle');
  out = vscode.window.createOutputChannel('Rattle');
  const mode = () => vscode.workspace.getConfiguration('rattle').get<string>('validateOn', 'save');
  ctx.subscriptions.push(
    diags, out,
    vscode.commands.registerCommand('rattle.validate', () => {
      const d = vscode.window.activeTextEditor?.document;
      if (d) d.save().then(() => validate(d));
    }),
    vscode.workspace.onDidSaveTextDocument(d => { if (mode() !== 'manual') validate(d); }),
    vscode.workspace.onDidOpenTextDocument(d => { if (mode() !== 'manual') validate(d); }),
    vscode.workspace.onDidChangeTextDocument(e => {
      if (mode() !== 'type') return;
      const k = e.document.uri.toString();
      clearTimeout(timers.get(k));
      timers.set(k, setTimeout(() => e.document.save().then(() => validate(e.document)), 800));
    }),
    vscode.workspace.onDidCloseTextDocument(d => diags.delete(d.uri)),
  );
  vscode.workspace.textDocuments.forEach(validate);
}
export function deactivate() { running.forEach(p => p.kill()); }
