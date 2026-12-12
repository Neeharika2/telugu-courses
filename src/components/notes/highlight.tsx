import type { ReactNode } from "react";

/**
 * A tiny syntax highlighter for the languages used in notes (C++, Java,
 * Python, JavaScript). Good enough for short teaching snippets; no
 * dependency, works on server and client.
 */

const KEYWORDS: Record<string, string[]> = {
  cpp: [
    "if", "else", "for", "while", "do", "switch", "case", "default", "break",
    "continue", "return", "using", "namespace", "const", "new", "delete",
    "true", "false", "nullptr", "class", "struct", "public", "private",
    "static", "include", "std", "cin", "cout", "endl", "this", "auto",
  ],
  java: [
    "if", "else", "for", "while", "do", "switch", "case", "default", "break",
    "continue", "return", "new", "final", "static", "public", "private",
    "class", "true", "false", "null", "import", "this", "void", "throws",
  ],
  python: [
    "if", "elif", "else", "for", "while", "in", "not", "and", "or", "def",
    "return", "break", "continue", "pass", "True", "False", "None", "import",
    "from", "as", "class", "lambda", "global", "nonlocal", "is", "range",
    "print", "input", "len", "int", "float", "str", "bool",
  ],
  js: [
    "if", "else", "for", "while", "do", "switch", "case", "default", "break",
    "continue", "return", "const", "let", "var", "function", "new", "true",
    "false", "null", "undefined", "class", "this", "of", "in",
  ],
};

const TYPES = new Set([
  "int", "long", "short", "float", "double", "char", "bool", "boolean",
  "string", "String", "void", "Scanner", "vector", "Integer", "byte",
  "unsigned", "System", "Math", "List", "ArrayList", "HashMap", "map",
]);

export function normalizeLang(lang: string | undefined) {
  const l = (lang ?? "").toLowerCase();
  if (["c++", "cpp", "c", "cc", "h"].includes(l)) return "cpp";
  if (l === "java") return "java";
  if (["py", "python", "python3"].includes(l)) return "python";
  if (["js", "javascript", "ts", "typescript"].includes(l)) return "js";
  return "";
}

const TOKEN_RE =
  /(\/\*[\s\S]*?\*\/|\/\/[^\n]*|#[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\b\d+(?:\.\d+)?[fFlL]?\b|[A-Za-z_]\w*)/g;

export function highlight(code: string, langInput: string | undefined): ReactNode[] {
  const lang = normalizeLang(langInput);
  if (!lang) return [code];
  const keywords = new Set(KEYWORDS[lang]);
  const out: ReactNode[] = [];
  let last = 0;
  let i = 0;
  for (const match of code.matchAll(TOKEN_RE)) {
    const token = match[0];
    const start = match.index ?? 0;
    if (start > last) out.push(code.slice(last, start));
    last = start + token.length;
    let cls = "";
    if (token.startsWith("/*") || token.startsWith("//")) cls = "tk-com";
    else if (token.startsWith("#")) {
      // Python comments; C++ preprocessor lines (#include) read as keywords.
      cls = lang === "python" ? "tk-com" : "tk-kw";
    } else if (token.startsWith('"') || token.startsWith("'")) cls = "tk-str";
    else if (/^\d/.test(token)) cls = "tk-num";
    else if (TYPES.has(token)) cls = "tk-type";
    else if (keywords.has(token)) cls = "tk-kw";
    else if (code[last] === "(") cls = "tk-fn";
    out.push(cls ? <span key={i++} className={cls}>{token}</span> : token);
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}

/** `code`, **bold** and plain text, for captions and quiz text. */
export function inlineText(text: string): ReactNode[] {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 1) {
      return <code key={index}>{part.slice(1, -1)}</code>;
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length > 3) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}
