import type { Example } from "./example";

type Value = number | string | number[];
type Argument = { name: string; value: Value };

// Accept only simple literal inputs, never evaluate Markdown as code.
function argumentsFrom(line: string): Argument[] {
  const args: Argument[] = [];
  for (const field of line.split(/,\s*(?=[A-Za-z]\w*\s*=)/)) {
    const match = field.trim().match(/^([A-Za-z]\w*)\s*=\s*(.+)$/);
    if (!match) return [];
    try {
      const value: unknown = JSON.parse(match[2]);
      if (
        typeof value === "string" ||
        typeof value === "number" ||
        (Array.isArray(value) && value.every(Number.isSafeInteger))
      ) {
        args.push({ name: match[1], value });
      } else return [];
    } catch {
      return [];
    }
  }
  return args;
}

const includes = "#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\n";
const main = (body: string) => "\nint main() {\n    " + body + "\n    return 0;\n}\n";
function cppFields(args: Argument[]) {
  return args
    .map(({ name, value }) => {
      const type = Array.isArray(value)
        ? "vector<int>"
        : typeof value === "string"
          ? "string"
          : Number.isInteger(value)
            ? "int"
            : "double";
      const literal = Array.isArray(value) ? "{" + value.join(", ") + "}" : JSON.stringify(value);
      return type + " " + name + " = " + literal + ";";
    })
    .join("\n    ");
}

function javaProgram(body: string, methods = "") {
  const indent = (text: string, spaces: number) =>
    text
      .split("\n")
      .map((line) => (line ? " ".repeat(spaces) + line : ""))
      .join("\n");
  return `import java.util.*;

public class Main {
${methods ? indent(methods, 4) + "\n\n" : ""}    public static void main(String[] args) {
${indent(body, 8)}
    }
}
`;
}

function javaFields(args: Argument[]) {
  return args
    .map(({ name, value }) => {
      const type = Array.isArray(value)
        ? "int[]"
        : typeof value === "string"
          ? "String"
          : Number.isInteger(value)
            ? "int"
            : "double";
      const literal = Array.isArray(value) ? "{" + value.join(", ") + "}" : JSON.stringify(value);
      return type + " " + name + " = " + literal + ";";
    })
    .join("\n");
}

function javaStarter(args: Argument[], problem: boolean) {
  if (!args.length)
    return javaProgram(problem ? "// Write your solution here" : 'System.out.println("Hello, world!");');
  const numeric = args.every((a) => typeof a.value === "number");
  const setup = numeric
    ? [
        "Scanner sc = new Scanner(System.in);",
        ...args.map((a) =>
          Number.isInteger(a.value)
            ? "int " + a.name + " = sc.nextInt();"
            : "double " + a.name + " = sc.nextDouble();",
        ),
      ].join("\n")
    : javaFields(args);
  const values = args.map((a) => (Array.isArray(a.value) ? `Arrays.toString(${a.name})` : a.name));
  return javaProgram(
    setup + "\n\n// Write your solution here\n\nSystem.out.println(" + values.join(' + " " + ') + ");",
  );
}

// Many lesson examples are standalone methods. Keep complete programs intact.
function javaExample(code: string, args: Argument[]) {
  if (/\bstatic\s+void\s+main\s*\(/.test(code)) return code;
  const imports = code.match(/^import\s+[^;]+;/gm) ?? [];
  const source = code.replace(/^import\s+[^;]+;/gm, "").trim();
  const signature = source.match(/^(?:public\s+)?static\s+([\w<>[\], ]+)\s+(\w+)\s*\(([^)]*)\)\s*\{/m);
  let body = "// Add a sample call here and print the result.";
  if (signature && args.length && signature[3].split(",").length === args.length) {
    const call = signature[2] + "(" + args.map((a) => a.name).join(", ") + ")";
    const type = signature[1].trim();
    const display = type.endsWith("[][]")
      ? "Arrays.deepToString(" + call + ")"
      : type.endsWith("[]")
        ? "Arrays.toString(" + call + ")"
        : call;
    body =
      javaFields(args) +
      "\n" +
      (type === "void" ? call + ";\n// Print the modified input here." : "System.out.println(" + display + ");");
  }
  const program = /^(?:public\s+)?class\s+/m.test(source)
    ? javaProgram(body) + "\n" + source
    : signature
      ? javaProgram(body, source)
      : javaProgram(source);
  return [...imports, program].join("\n");
}

export function starter(line: string, problem: boolean) {
  const args = argumentsFrom(line);
  const java = javaStarter(args, problem);
  const fields = args.map((a) => a.name).join(", ");
  const input = args.length
    ? args.map((a) => (Array.isArray(a.value) ? a.value.join(" ") : a.value)).join(" ")
    : /^[\d.\s-]+$/.test(line)
      ? line
      : "";
  if (args.length && args.every((a) => typeof a.value === "number")) {
    const integer = args.every((a) => Number.isInteger(a.value));
    const parse = integer ? "int" : "float";
    const read = args.length === 1 ? parse + "(input())" : "map(" + parse + ", input().split())";
    const names = fields.replaceAll(", ", " >> ");
    return {
      input,
      java,
      python: fields + " = " + read + "\n\n# Write your solution here\n\nprint(" + fields + ")\n",
      cpp:
        "#include <iostream>\nusing namespace std;\n" +
        main(
          (integer ? "int " : "double ") +
            fields +
            ";\n    cin >> " +
            names +
            ";\n\n    // Write your solution here\n\n    cout << " +
            fields.replaceAll(", ", ' << " " << ') +
            " << endl;",
        ),
    };
  }
  if (args.length) {
    return {
      input: "",
      java,
      python:
        args.map((a) => a.name + " = " + JSON.stringify(a.value)).join("\n") +
        "\n\n# Write your solution here\n\nprint(" +
        fields +
        ")\n",
      cpp: includes + main(cppFields(args) + "\n\n    // Write your solution and print the result here"),
    };
  }
  return {
    input,
    java,
    python: problem
      ? "# Write your solution here\n# Use input() to read a line and print() to show your result.\n"
      : 'print("Hello, world!")\n',
    cpp: includes + main(problem ? "// Write your solution here" : 'cout << "Hello, world!" << endl;'),
  };
}

// For standalone functions, add a sample call only when the argument count matches.
export function withExampleCall(example: Example, line: string) {
  const args = argumentsFrom(line);
  const code = example.code;
  if (example.language === "java") return javaExample(code, args);
  if (!args.length) return code;
  if (example.language === "python") {
    const match = code.match(/^def (\w+)\(([^)]*)\).*:\s*$/m);
    if (!match || match[2].split(",").length !== args.length || /^print\(/m.test(code)) return code;
    const values = args.map((a) => JSON.stringify(a.value)).join(", ");
    return code + "\n\nprint(" + match[1] + "(" + values + "))\n";
  }
  if (/\bmain\s*\(/.test(code)) return code;
  const match = code.match(/^(vector<int>|int|bool|long long|double|string)\s+(\w+)\(([^)]*)\)\s*\{/m);
  if (!match || match[3].split(",").length !== args.length) return code;
  const call = match[2] + "(" + args.map((a) => a.name).join(", ") + ")";
  const print =
    match[1] === "vector<int>"
      ? "for (int value : " + call + ') cout << value << " ";'
      : "cout << boolalpha << " + call + " << endl;";
  return (
    "#include <algorithm>\n#include <unordered_map>\n#include <unordered_set>\n" +
    includes +
    "\n" +
    code +
    "\n" +
    main(cppFields(args) + "\n    " + print)
  );
}
