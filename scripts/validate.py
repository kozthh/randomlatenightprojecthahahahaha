"""Lightweight static validation checks for the single-page site."""

from html.parser import HTMLParser
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parent.parent
INDEX_PATH = ROOT / "index.html"
STYLE_PATH = ROOT / "styles.css"
SCRIPT_PATH = ROOT / "app.js"
AUDIO_PATH = ROOT / "audio" / "playzz-fah-491090.mp3"
BG_AUDIO_PATH = ROOT / "audio" / "thingkingofyoucutted.mp3"
SRT_PATH = ROOT / "audio" / "thinkingofyou.srt"
VOID_TAGS = {"meta", "link", "br", "hr", "img", "input", "path"}
REQUIRED_IDS = {
    "page",
    "floatingCharacters",
    "musicToggle",
    "musicText",
    "lyricBubblesLayer",
    "lyricsBar",
    "lyricsLine",
    "card",
    "questionView",
    "actions",
    "yesBtn",
    "noWrap",
    "noBtn",
    "bgMusic",
    "noSound",
    "thankYouView",
    "confettiLayer",
}


class TagValidator(HTMLParser):
    """Verify HTML tags are balanced and collect element IDs."""

    def __init__(self) -> None:
        super().__init__()
        self.stack: list[str] = []
        self.ids: set[str] = set()

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        for key, value in attrs:
            if key == "id" and value:
                self.ids.add(value)
        if tag not in VOID_TAGS:
            self.stack.append(tag)

    def handle_endtag(self, tag: str) -> None:
        if tag in VOID_TAGS:
            return
        if not self.stack or self.stack[-1] != tag:
            raise ValueError(f"Mismatched closing tag </{tag}> (stack: {self.stack})")
        self.stack.pop()


def validate_css(style: str) -> None:
    if style.count("{") != style.count("}"):
        raise ValueError("Unbalanced curly braces in stylesheet")

    declared = set(re.findall(r"(--[a-zA-Z0-9_-]+)\s*:", style))
    used = set(re.findall(r"var\((--[a-zA-Z0-9_-]+)", style))
    missing_vars = sorted(used - declared)
    if missing_vars:
        raise ValueError(f"Undeclared CSS custom properties: {missing_vars}")


def strip_js_strings_and_comments(script: str) -> str:
    """Strip comments and string literals so bracket counting ignores prose."""
    out: list[str] = []
    i = 0
    n = len(script)
    while i < n:
        ch = script[i]
        nxt = script[i + 1] if i + 1 < n else ""
        if ch == "/" and nxt == "/":
            i = script.find("\n", i + 2)
            if i == -1:
                break
        elif ch == "/" and nxt == "*":
            end = script.find("*/", i + 2)
            i = n if end == -1 else end + 2
        elif ch in {"'", '"', "`"}:
            quote = ch
            i += 1
            while i < n:
                if script[i] == "\\":
                    i += 2
                elif script[i] == quote:
                    i += 1
                    break
                else:
                    i += 1
        else:
            out.append(ch)
            i += 1
    return "".join(out)


def validate_js(script: str) -> None:
    stripped = strip_js_strings_and_comments(script)
    if stripped.count("{") != stripped.count("}"):
        raise ValueError("Unbalanced curly braces in <script>")
    if stripped.count("(") != stripped.count(")"):
        raise ValueError("Unbalanced parentheses in <script>")

    for symbol in ("MAX_NO_CLICKS", "removeNoButton", "handleNoClick", "handleYesClick"):
        if symbol not in script:
            raise ValueError(f"Expected JS symbol missing: {symbol}")


def main() -> int:
    if not INDEX_PATH.is_file():
        print(f"ERROR: {INDEX_PATH} not found", file=sys.stderr)
        return 1

    if not STYLE_PATH.is_file():
        print(f"ERROR: {STYLE_PATH} not found", file=sys.stderr)
        return 1

    if not SCRIPT_PATH.is_file():
        print(f"ERROR: {SCRIPT_PATH} not found", file=sys.stderr)
        return 1

    if not AUDIO_PATH.is_file():
        print(f"ERROR: {AUDIO_PATH} not found", file=sys.stderr)
        return 1

    if not BG_AUDIO_PATH.is_file():
        print(f"ERROR: {BG_AUDIO_PATH} not found", file=sys.stderr)
        return 1

    if not SRT_PATH.is_file():
        print(f"ERROR: {SRT_PATH} not found", file=sys.stderr)
        return 1

    html = INDEX_PATH.read_text(encoding="utf-8")
    if "<!DOCTYPE html>" not in html[:100]:
        raise ValueError("Missing <!DOCTYPE html> declaration")
    if not re.search(
        r'<link\b(?=[^>]*\bhref=["\']styles\.css["\'])(?=[^>]*\brel=["\']stylesheet["\'])[^>]*>',
        html,
        re.IGNORECASE,
    ):
        raise ValueError("Missing link to styles.css in index.html")
    if not re.search(r'<script\b(?=[^>]*\bsrc=["\']app\.js["\'])[^>]*>\s*</script>', html, re.IGNORECASE):
        raise ValueError("Missing link to app.js in index.html")

    validator = TagValidator()
    validator.feed(html)
    if validator.stack:
        raise ValueError(f"Unclosed HTML tags: {validator.stack}")

    missing_ids = sorted(REQUIRED_IDS - validator.ids)
    if missing_ids:
        raise ValueError(f"Missing required element IDs: {missing_ids}")

    style = STYLE_PATH.read_text(encoding="utf-8")
    script = SCRIPT_PATH.read_text(encoding="utf-8")
    validate_css(style)
    validate_js(script)

    print("Validation passed: index.html structure, CSS variables, and JS checks OK.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
