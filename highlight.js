"use strict";

// A small lexical highlighter, not a parser. Unrecognized text passes through unchanged.
const words = {
  JavaScript: "as async await break case catch class const continue default delete do else export extends finally for from function get if import in instanceof let new of return set static switch this throw try typeof var void while yield",
  Python: "and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield",
  SQL: "add all alter and as asc avg between by case count create database delete desc distinct drop else end exists from full group having in inner insert into is join left like limit max min not offset on or order outer right select set sum table then union update values when where with",
  Java: "abstract boolean break byte case catch char class continue default do double else enum extends final finally float for if implements import instanceof int interface long new package private protected public return short static super switch this throw throws try void while",
  Shell: "case do done echo elif else esac exit export fi for function if in local return then until while",
  HTML: "a article body button div footer form h1 h2 h3 head header html img input label li link main meta nav ol p script section span style table title ul",
  CSS: "important inherit initial none auto flex grid block inline absolute relative fixed solid var",
  JSON: ""
};
words.TypeScript = words.JavaScript + " abstract any boolean declare enum implements interface keyof namespace never number private protected public readonly string type unknown";
words["C++"] = words.Java + " auto bool constexpr const delete include namespace nullptr operator sizeof struct template typename using unsigned virtual";

function highlight(source, language) {
  const lines = source.replace(/\r\n?/g, "\n").replace(/\t/g, "  ").split("\n");
  if (language === "Plain text") return lines.map(text => [{ text, kind: "text" }]);
  const keywords = new Set((words[language] || "").split(" "));
  const hash = language === "Python" || language === "Shell";
  const sql = language === "SQL";
  const html = language === "HTML";
  const css = language === "CSS";
  const js = language === "JavaScript" || language === "TypeScript";
  const parts = /[ \t]+|[\w$]+(?:\.\d+)?|[^\w$ \t]/gu;
  let end = "";
  return lines.map(line => {
    const tokens = [];
    let i = 0;
    while (i < line.length) {
      const start = i;
      const ch = line[i];
      const triple = language === "Python" && (line.startsWith('"""', i) || line.startsWith("'''", i));
      let kind = "text";
      if (!end) {
        if (html && line.startsWith("<!--", i)) { end = "-->"; i += 4; }
        else if (!html && !hash && line.startsWith("/*", i)) { end = "*/"; i += 2; }
        else if (triple) { end = ch.repeat(3); i += 3; }
        else if (js && ch === "\x60") { end = ch; i++; }
      }
      if (end) {
        kind = end === "-->" || end === "*/" ? "comment" : "string";
        const stop = line.indexOf(end, i);
        i = stop < 0 ? line.length : stop + end.length;
        if (stop >= 0) end = "";
      } else if ((hash && ch === "#") || (sql && line.startsWith("--", i)) ||
                 (!hash && !html && !sql && !css && line.startsWith("//", i))) {
        kind = "comment";
        i = line.length;
      } else if (ch === '"' || ch === "'") {
        kind = "string";
        i++;
        while (i < line.length) {
          const next = line[i++];
          if (next === "\\") i = Math.min(line.length, i + 1);
          else if (next === ch) break;
        }
      } else {
        parts.lastIndex = i;
        const word = parts.exec(line)[0];
        i += word.length;
        if (keywords.has(sql ? word.toLowerCase() : word)) kind = "keyword";
        else if (/^\d|^(true|false|null|None|undefined|NaN)$/i.test(word)) kind = "number";
        else if (/^[\w$]/.test(word) && line[i] === "(") kind = "call";
        else if (/^[A-Z]/.test(word)) kind = "type";
        else if (/^[=+\-*/<>!%&|?:]/.test(word)) kind = "operator";
      }
      const text = line.slice(start, i);
      if (tokens.at(-1)?.kind === kind) tokens.at(-1).text += text;
      else tokens.push({ text, kind });
    }
    return tokens;
  });
}

if (typeof module !== "undefined") module.exports = { highlight };
