const { test } = require("node:test");
const assert = require("node:assert/strict");
const { highlight } = require("./highlight.js");

test("all modes preserve code, empty lines and Unicode", () => {
  const input = "  hello('世界 🌍')\n\n<code> & foo(1.5) // ' ☀\n";
  for (const mode of ["JavaScript", "TypeScript", "Python", "HTML", "CSS", "JSON", "SQL", "C++", "Java", "Shell", "Plain text"]) {
    const lines = highlight(input, mode);
    assert.equal(lines.map(line => line.map(run => run.text).join("")).join("\n"), input);
  }
});
test("tabs and Windows newlines have predictable display widths", () => {
  assert.deepEqual(highlight("\tx\r\ny", "Plain text").map(line => line[0].text), ["  x", "y"]);
});
test("JavaScript strings keep comment markers inside quotes", () => {
  const [runs] = highlight('const url = "https://example.org"; // demo', "JavaScript");
  assert.equal(runs[0].kind, "keyword");
  assert.equal(runs.find(run => run.kind === "string").text, '"https://example.org"');
  assert.equal(runs.at(-1).text, "// demo");
});
test("a multiline comment ends before the next keyword", () => {
  const lines = highlight("/* start\nend */ const value = 1;", "JavaScript");
  assert.equal(lines[1][0].kind, "comment");
  assert.ok(lines[1].some(run => run.kind === "keyword"));
});
test("Python floor division and CSS hex colors are not comments", () => {
  const [python] = highlight("total // 2 # half", "Python");
  assert.equal(python.at(-1).text, "# half");
  assert.ok(highlight("color: #f90;", "CSS")[0].every(run => run.kind !== "comment"));
});
test("SQL keywords are case insensitive", () => {
  const [sql] = highlight("SELECT id from users -- example", "SQL");
  assert.equal(sql.filter(run => run.kind === "keyword").length, 2);
  assert.equal(sql.at(-1).kind, "comment");
});
