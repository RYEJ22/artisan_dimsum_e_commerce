#!/usr/bin/env bash
# Install the AI project toolkit into a project.
# Usage: bash setup.sh [options] [/path/to/project]      (no path = current folder)
# Options:
#   --config FILE           fill {{KEY}} markers from a toolkit.config file (new files only)
#   --update                refresh managed files (docs/ai standards, SOPs, patterns, scripts); old copy kept as .bak
#   --with-hero             also install the optional hero slider (components and hooks)
#   --with-offline-guides   also install the modern-web-guidance offline guide pack (about 2 MB)
#   --no-skills             do not install bundled skills
# Files you fill in (CORE_CONTEXT, ROADMAP, PRODUCT, DESIGN, docs/business) are never overwritten.
set -euo pipefail

UPDATE=0
HERO=0
OFFLINE=0
SKILLS=1
CONFIG=""
TARGET="."
while [ $# -gt 0 ]; do
  case "$1" in
    --update) UPDATE=1 ;;
    --with-hero) HERO=1 ;;
    --with-offline-guides) OFFLINE=1 ;;
    --no-skills) SKILLS=0 ;;
    --config)
      shift
      [ $# -gt 0 ] || { echo "--config needs a file"; exit 1; }
      CONFIG="$1"
      ;;
    --*) echo "Unknown option: $1"; exit 1 ;;
    *) TARGET="$1" ;;
  esac
  shift
done

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
[ -d "$TARGET" ] || { echo "Target folder not found: $TARGET"; exit 1; }
if [ -n "$CONFIG" ]; then
  case "$CONFIG" in /*) ;; *) CONFIG="$(pwd)/$CONFIG" ;; esac
  [ -f "$CONFIG" ] || { echo "Config file not found: $CONFIG"; exit 1; }
fi

# ---- config ----
CONFIG_KEYS=()
CONFIG_VALS=()
if [ -n "$CONFIG" ]; then
  while IFS= read -r line || [ -n "$line" ]; do
    line="${line%$'\r'}"
    case "$line" in ''|'#'*) continue ;; esac
    key="${line%%=*}"
    val="${line#*=}"
    [[ "$key" =~ ^[A-Z][A-Z0-9_]*$ ]] || continue
    val="${val#"${val%%[![:space:]]*}"}"
    val="${val%"${val##*[![:space:]]}"}"
    val="${val#\"}"; val="${val%\"}"
    [ -n "$val" ] || continue
    CONFIG_KEYS+=("$key")
    CONFIG_VALS+=("$val")
  done < "$CONFIG"
  echo "config: ${#CONFIG_KEYS[@]} value(s) loaded from $CONFIG"
fi

apply_config() {
  local file="$1" i esc
  [ "${#CONFIG_KEYS[@]}" -gt 0 ] || return 0
  for i in "${!CONFIG_KEYS[@]}"; do
    esc="$(printf '%s' "${CONFIG_VALS[$i]}" | sed -e 's/[\\&|]/\\&/g')"
    sed -i.tmp "s|{{${CONFIG_KEYS[$i]}}}|$esc|g" "$file" && rm -f "$file.tmp"
  done
}

# copy_file <source-relative> <target-relative> <managed: 1 = refreshed by --update> [fill: 1 = apply config]
copy_file() {
  local src="$HERE/$1" dst="$TARGET/$2" managed="${3:-0}" fill="${4:-0}"
  if [ -e "$dst" ]; then
    if [ "$UPDATE" -eq 1 ] && [ "$managed" -eq 1 ]; then
      if cmp -s "$src" "$dst"; then
        echo "up to date: $2"
      else
        cp "$dst" "$dst.bak"
        cp "$src" "$dst"
        echo "updated: $2 (backup: $2.bak)"
      fi
    else
      echo "skipped (exists): $2"
    fi
  else
    mkdir -p "$(dirname "$dst")"
    cp "$src" "$dst"
    [ "$fill" -eq 1 ] && apply_config "$dst"
    echo "installed: $2"
  fi
}

# ---- 1. skills (never overwritten) ----
if [ "$SKILLS" -eq 1 ] && [ -d "$HERE/.claude/skills" ]; then
  mkdir -p "$TARGET/.claude/skills"
  for dir in "$HERE"/.claude/skills/*/; do
    [ -d "$dir" ] || continue
    name="$(basename "$dir")"
    if [ -e "$TARGET/.claude/skills/$name" ]; then
      echo "skipped (exists): .claude/skills/$name"
    else
      cp -R "$dir" "$TARGET/.claude/skills/$name"
      echo "installed: .claude/skills/$name"
    fi
  done
  if [ "$OFFLINE" -eq 1 ]; then
    guides="$TARGET/.claude/skills/modern-web-guidance/guides"
    if [ -e "$guides" ]; then
      echo "skipped (exists): .claude/skills/modern-web-guidance/guides"
    elif [ -d "$HERE/offline/modern-web-guidance-guides" ] && [ -d "$TARGET/.claude/skills/modern-web-guidance" ]; then
      cp -R "$HERE/offline/modern-web-guidance-guides" "$guides"
      echo "installed: .claude/skills/modern-web-guidance/guides (offline pack)"
    else
      echo "skipped: offline pack or modern-web-guidance skill not found"
    fi
  fi
fi

# ---- 2. managed rules (refreshed by --update) ----
copy_file "docs/ai/CODING_STANDARDS.md" "docs/ai/CODING_STANDARDS.md" 1
copy_file "docs/ai/WORKFLOW_SKILLS.md"  "docs/ai/WORKFLOW_SKILLS.md"  1
copy_file "docs/ai/PATTERNS.md"         "docs/ai/PATTERNS.md"         1
copy_file "scripts/sync-ai-rules.sh"    "scripts/sync-ai-rules.sh"    1
copy_file "scripts/check-placeholders.sh" "scripts/check-placeholders.sh" 1
copy_file "docs/FILL-ME-FIRST.md"       "docs/FILL-ME-FIRST.md"       1
[ -f "$HERE/THIRD-PARTY-LICENSES.md" ] && copy_file "THIRD-PARTY-LICENSES.md" ".claude/THIRD-PARTY-LICENSES.md" 1

# ---- 3. forms you fill in (never overwritten; config applied on first install) ----
copy_file "docs/ai/CORE_CONTEXT.md" "docs/ai/CORE_CONTEXT.md" 0 1
copy_file "docs/ROADMAP.md"         "docs/ROADMAP.md"         0 1
copy_file "PRODUCT.md"              "PRODUCT.md"              0 1
copy_file "DESIGN.md"               "DESIGN.md"               0 1
for biz in "$HERE"/docs/business/*.md; do
  [ -f "$biz" ] || continue
  copy_file "docs/business/$(basename "$biz")" "docs/business/$(basename "$biz")" 0 1
done

# ---- 4. optional hero slider ----
if [ "$HERO" -eq 1 ]; then
  while IFS= read -r rel; do
    copy_file "extras/hero-slider/$rel" "$rel" 0
  done < <(cd "$HERE/extras/hero-slider" && find components hooks -type f | sort)
  echo "hero slider: see extras/hero-slider/README.md"
fi

cat <<'MSG'

Next steps (run in the project root):
  1. Fill the forms. Start with docs/FILL-ME-FIRST.md.
  2. bash scripts/check-placeholders.sh --list     # what is still unfilled
  3. bash scripts/sync-ai-rules.sh                 # generate CLAUDE.md, AGENTS.md, GEMINI.md,
                                                   # Copilot, Cursor, Windsurf rules, and mirror skills

Skills: modern-web-guidance needs network access (npx). Allow only: npx -y modern-web-guidance@latest *
        security-audit full mode needs Node and a sandbox without network (see SOP-10).
Update later: bash setup.sh --update /path/to/project
MSG
