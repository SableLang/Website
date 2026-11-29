import type { XuiCodeLine, XuiCodeToken } from '@xui/code-block';

/*
 * Syntax highlighting for the site's code: Sable, shell commands, compiler output and the grammar's EBNF. It runs as
 * a page is prerendered and again in the browser, so it is a small hand-written tokeniser rather than a grammar
 * engine: nothing to load, the same answer in both places.
 *
 * It classifies and stops there. Each token carries a `tk-<kind>` class whose colour is in styles.css, and the text is
 * rendered from the token by xui-code-block as a text node, so a mis-classified word is the worst it can do.
 *
 * Tokens never span lines (xui-code-block renders line by line), so what a line leaves open — a block comment, which
 * nests, or a multi-line string — is carried to the next line as state.
 */

export type Language = 'sable' | 'bash' | 'text' | 'ebnf' | 'json';

type Kind =
  | 'plain'
  | 'comment'
  | 'keyword'
  | 'string'
  | 'escape'
  | 'number'
  | 'constant'
  | 'type'
  | 'function'
  | 'attribute'
  | 'operator'
  | 'punctuation'
  | 'directive'
  | 'output'
  | 'error'
  | 'help';

/** The fence languages the book writes, and the one each is highlighted as. */
export function languageOf(fence: string): Language {
  const name = fence.trim().toLowerCase();

  if (name === 'sable' || name === 'sb' || name === 'swift') {
    return 'sable';
  }
  if (name === 'bash' || name === 'sh' || name === 'shell' || name === 'console' || name === 'zsh') {
    return 'bash';
  }
  if (name === 'ebnf') {
    return 'ebnf';
  }
  if (name === 'json' || name === 'jsonc') {
    return 'json';
  }
  return 'text';
}

/** The label shown on a code block for a fence language, or undefined for none. */
export function languageLabel(language: Language): string | undefined {
  return { sable: 'Sable', bash: 'Shell', ebnf: 'EBNF', json: 'JSON', text: undefined }[language];
}

/** Classifies `code`, one entry per line. */
export function highlight(code: string, language: Language): XuiCodeLine[] {
  const lines = code.replace(/\n$/, '').split('\n');

  switch (language) {
    case 'sable': {
      const state: SableState = { comment: 0, string: undefined };
      return lines.map(line => finish(sableLine(line, state)));
    }
    case 'bash':
      return lines.map(line => finish(rules(line, BASH)));
    case 'ebnf':
      return lines.map(line => finish(rules(line, EBNF)));
    case 'json':
      return lines.map(line => finish(rules(line, JSON_RULES)));
    default:
      return lines.map(line => finish(textLine(line)));
  }
}

// ------------------------------------------------------------------ tokens

interface Token {
  text: string;
  kind: Kind;
}

/** Adjacent tokens of the same kind become one element, which keeps the DOM roughly half the size. */
function push(tokens: Token[], text: string, kind: Kind): void {
  if (!text) {
    return;
  }

  const last = tokens[tokens.length - 1];

  if (last && last.kind === kind) {
    last.text += text;
    return;
  }

  tokens.push({ text, kind });
}

function finish(tokens: Token[]): XuiCodeToken[] {
  return tokens.map(token => ({ text: token.text, class: `tk-${token.kind}` }));
}

// ------------------------------------------------------------------ Sable

const KEYWORDS = new Set(
  (
    'abstract actor alias any as async await borrowing break case catch class const consuming continue default ' +
    'defer deinit do else enum extension fallthrough final fn for guard if import in init inout internal is lazy ' +
    'let match module move mutating nonisolated nonmutating open operator out override package postfix prefix ' +
    'private protocol public ref region repeat required rethrows return sealed self Self some static struct ' +
    'subscript super switch throw throws try typealias union unowned unsafe using var weak where while yield ' +
    'associatedtype convenience didSet get set willSet comptime unchecked'
  ).split(' ')
);

const CONSTANTS = new Set(['true', 'false', 'none']);

const BUILTIN_TYPES = new Set(
  'Bool Int UInt I8 I16 I32 I64 I128 U8 U16 U32 U64 U128 F16 F32 F64 BF16 Char String Void Never Type'.split(' ')
);

interface SableState {
  /** How deep in nested block comments the line starts. */
  comment: number;
  /** The string the line starts inside: its closing delimiter. */
  string: { close: string; raw: boolean } | undefined;
}

const IDENT = /[A-Za-z_][A-Za-z0-9_]*/y;
const NUMBER =
  /0x[0-9A-Fa-f_]+(?:\.[0-9A-Fa-f_]+p[+-]?[0-9_]+)?|0o[0-7_]+|0b[01_]+|[0-9][0-9_]*(?:\.[0-9][0-9_]*)?(?:[eE][+-]?[0-9_]+)?/y;
const OPERATOR =
  /\.\.<|\.\.\.|\.\.|->|=>|===|!==|==|!=|<=|>=|&&|\|\||\?\?=|\?\?|\?\.|&[+\-*]=?|<<=?|>>=?|[-+*/%&|^~!<>=?]=?/y;

function at(pattern: RegExp, line: string, i: number): string | undefined {
  pattern.lastIndex = i;
  return pattern.exec(line)?.[0];
}

function sableLine(line: string, state: SableState): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  // A compiler directive owns its line.
  if (state.comment === 0 && !state.string && /^\s*#(if|elseif|else|endif|error|warning)\b/.test(line)) {
    const lead = line.match(/^\s*/)![0];
    const word = line.slice(lead.length).match(/^#\w+/)![0];
    push(tokens, lead, 'plain');
    push(tokens, word, 'directive');
    push(tokens, line.slice(lead.length + word.length), 'plain');
    return tokens;
  }

  while (i < line.length) {
    if (state.comment > 0) {
      i = blockComment(line, i, state, tokens);
      continue;
    }

    if (state.string) {
      i = stringBody(line, i, state, tokens);
      continue;
    }

    const c = line[i];
    const rest = line.slice(i);

    if (rest.startsWith('//')) {
      push(tokens, rest, 'comment');
      break;
    }

    if (rest.startsWith('/*')) {
      push(tokens, '/*', 'comment');
      state.comment = 1;
      i += 2;
      continue;
    }

    // Strings: raw (#"…"#, ##"…"##), multi-line ("""), simple.
    const raw = rest.match(/^(#+)("""|")/);
    if (raw) {
      push(tokens, raw[0], 'string');
      state.string = { close: raw[2] + raw[1], raw: true };
      i += raw[0].length;
      continue;
    }

    if (rest.startsWith('"""')) {
      push(tokens, '"""', 'string');
      state.string = { close: '"""', raw: false };
      i += 3;
      continue;
    }

    if (c === '"') {
      push(tokens, '"', 'string');
      state.string = { close: '"', raw: false };
      i += 1;
      continue;
    }

    // A character literal: 'a', '\n', '\u{1F600}'.
    const char = rest.match(/^'(?:\\u\{[0-9A-Fa-f]+\}|\\.|[^'\\])'/);
    if (char) {
      push(tokens, char[0], 'string');
      i += char[0].length;
      continue;
    }

    // Attributes, and the #file-style builtins.
    const attribute = rest.match(/^@[A-Za-z_][A-Za-z0-9_]*/);
    if (attribute) {
      push(tokens, attribute[0], 'attribute');
      i += attribute[0].length;
      continue;
    }

    const builtin = rest.match(/^#(?:file|line|column|function|module|expression)\b/);
    if (builtin) {
      push(tokens, builtin[0], 'directive');
      i += builtin[0].length;
      continue;
    }

    // $0, $1: a closure's parameters by position.
    const shorthand = rest.match(/^\$[0-9]+/);
    if (shorthand) {
      push(tokens, shorthand[0], 'constant');
      i += shorthand[0].length;
      continue;
    }

    if (/[0-9]/.test(c) && !/[A-Za-z0-9_]/.test(line[i - 1] ?? '')) {
      const number = at(NUMBER, line, i)!;
      push(tokens, number, 'number');
      i += number.length;
      continue;
    }

    if (/[A-Za-z_]/.test(c)) {
      const word = at(IDENT, line, i)!;
      push(tokens, word, wordKind(word, line, i, tokens));
      i += word.length;
      continue;
    }

    // Escaped identifiers: `class`.
    const escaped = rest.match(/^`[A-Za-z_][A-Za-z0-9_]*`/);
    if (escaped) {
      push(tokens, escaped[0], 'plain');
      i += escaped[0].length;
      continue;
    }

    const operator = at(OPERATOR, line, i);
    if (operator) {
      push(tokens, operator, 'operator');
      i += operator.length;
      continue;
    }

    push(tokens, c, /[()[\]{},.:;\\]/.test(c) ? 'punctuation' : 'plain');
    i += 1;
  }

  return tokens;
}

function wordKind(word: string, line: string, i: number, tokens: Token[]): Kind {
  const before = line.slice(0, i);
  const after = line.slice(i + word.length);
  // After a dot a keyword is a member name (`x.default`, `super.init`), except the few the language means there.
  const member = /\.\s*$/.test(before) && !/\.\.\s*$/.test(before);

  if (CONSTANTS.has(word)) {
    return 'constant';
  }

  if (KEYWORDS.has(word) && (!member || word === 'init' || word === 'self' || word === 'Type')) {
    // `get`, `set` and the rest are contextual: words only where they are words.
    if ((word === 'get' || word === 'set' || word === 'didSet' || word === 'willSet') && /^\s*[:(.]/.test(after)) {
      return 'plain';
    }
    return 'keyword';
  }

  if (BUILTIN_TYPES.has(word) || /^[A-Z]/.test(word)) {
    return 'type';
  }

  // A function's name where it is declared or called.
  const previous = tokens.filter(token => token.text.trim()).at(-1);
  if (previous?.kind === 'keyword' && previous.text.trim().endsWith('fn')) {
    return 'function';
  }
  if (/^\s*(?:<[^>]*>)?\(/.test(after) || /^\s*\{/.test(after)) {
    return /^\s*\{/.test(after) && !/^\s*\{\s*(?:\$|[a-z_]\w*\s*(?:,|in\b))/.test(after) ? 'plain' : 'function';
  }

  return 'plain';
}

function blockComment(line: string, start: number, state: SableState, tokens: Token[]): number {
  let i = start;

  while (i < line.length && state.comment > 0) {
    if (line.startsWith('/*', i)) {
      state.comment += 1;
      i += 2;
    } else if (line.startsWith('*/', i)) {
      state.comment -= 1;
      i += 2;
    } else {
      i += 1;
    }
  }

  push(tokens, line.slice(start, i), 'comment');
  return i;
}

/** The inside of a string, up to its close or the end of the line, with escapes and interpolated code. */
function stringBody(line: string, start: number, state: SableState, tokens: Token[]): number {
  const string = state.string!;
  let i = start;
  let run = i;

  const flush = (to: number) => {
    push(tokens, line.slice(run, to), 'string');
  };

  while (i < line.length) {
    if (line.startsWith(string.close, i)) {
      flush(i);
      push(tokens, string.close, 'string');
      state.string = undefined;
      return i + string.close.length;
    }

    if (!string.raw && line[i] === '\\') {
      if (line[i + 1] === '(') {
        flush(i);
        push(tokens, '\\(', 'escape');
        i = interpolation(line, i + 2, tokens);
        run = i;
        continue;
      }

      const escape = line.slice(i).match(/^\\(?:u\{[0-9A-Fa-f]+\}|.)?/)![0];
      flush(i);
      push(tokens, escape, 'escape');
      i += escape.length;
      run = i;
      continue;
    }

    i += 1;
  }

  flush(i);

  // A simple string ends with its line, whether or not it was closed.
  if (string.close === '"') {
    state.string = undefined;
  }

  return i;
}

/** The code inside `\( … )`: tokenised as Sable up to the paren that closes it; a format spec after `:` is a string. */
function interpolation(line: string, start: number, tokens: Token[]): number {
  let depth = 1;
  let i = start;
  let inString = false;

  while (i < line.length) {
    const c = line[i];
    if (inString) {
      if (c === '\\') {
        i += 2;
        continue;
      }
      if (c === '"') {
        inString = false;
      }
    } else if (c === '"') {
      inString = true;
    } else if (c === '(') {
      depth += 1;
    } else if (c === ')') {
      depth -= 1;
      if (depth === 0) {
        break;
      }
    }
    i += 1;
  }

  const inner = line.slice(start, i);
  const spec = inner.match(/^(.*?[^:?]):([^:()"]*)$/);
  const code = spec && !/\?\s*$/.test(spec[1]) && !/[?]/.test(spec[1].replace(/\?\./g, '')) ? spec[1] : inner;

  for (const token of sableLine(code, { comment: 0, string: undefined })) {
    push(tokens, token.text, token.kind);
  }

  if (code !== inner) {
    push(tokens, inner.slice(code.length), 'escape');
  }

  if (i < line.length) {
    push(tokens, ')', 'escape');
    i += 1;
  }

  return i;
}

// ------------------------------------------------------------------ rule lists

/** Ordered rules: first match at the cursor wins. None may match a newline. */
type Rules = readonly [Kind, RegExp][];

const BASH: Rules = [
  ['comment', /#[^\n]*/y],
  ['string', /"[^"]*"|'[^']*'/y],
  ['keyword', /(?<=^\s*|&&\s*|\|\s*)(?:sable|cd|git|dotnet|pnpm|npm|npx|export|cat|ls|clang|lldb|curl)\b/y],
  ['attribute', /(?<=\s)--?[\w-]+(?:=[^\s]*)?/y],
  ['operator', /&&|\|\||[|>]/y],
  ['plain', /[^\s"'#&|>]+|\s+|./y]
];

const EBNF: Rules = [
  ['comment', /\(\*.*?\*\)|\(\*.*$|^.*?\*\)/y],
  ['string', /"[^"]*"|'[^']*'/y],
  ['type', /^\s*[A-Za-z_][\w]*(?=\s*(?:::=|=))/y],
  ['operator', /::=|[=|;*+?\-]/y],
  ['punctuation', /[()[\]{}.,]/y],
  ['plain', /[A-Za-z_][\w]*|\s+|./y]
];

const JSON_RULES: Rules = [
  ['type', /"[^"]*"(?=\s*:)/y],
  ['string', /"[^"]*"/y],
  ['constant', /\b(?:true|false|null)\b/y],
  ['number', /-?\b\d+(?:\.\d+)?\b/y],
  ['punctuation', /[{}[\],:]/y],
  ['plain', /\s+|./y]
];

function rules(line: string, list: Rules): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < line.length) {
    let matched = false;

    for (const [kind, pattern] of list) {
      const text = at(pattern, line, i);

      if (text) {
        push(tokens, text, kind);
        i += text.length;
        matched = true;
        break;
      }
    }

    if (!matched) {
      push(tokens, line[i], 'plain');
      i += 1;
    }
  }

  return tokens;
}

/** Program output and diagnostics: `error[S3061]:` and `help:` lines are marked, the rest is plain output. */
function textLine(line: string): Token[] {
  const tokens: Token[] = [];
  const diagnostic = line.match(/^(\s*)(error|warning)(\[[A-Z]\d+\])?:/);

  if (diagnostic) {
    push(tokens, diagnostic[0], 'error');
    push(tokens, line.slice(diagnostic[0].length), 'output');
    return tokens;
  }

  const help = line.match(/^(\s*)(help|note):/);

  if (help) {
    push(tokens, help[0], 'help');
    push(tokens, line.slice(help[0].length), 'output');
    return tokens;
  }

  const prompt = line.match(/^\$ /);

  if (prompt) {
    push(tokens, '$ ', 'comment');
    push(tokens, line.slice(2), 'keyword');
    return tokens;
  }

  push(tokens, line, 'output');
  return tokens;
}
