#!/bin/zsh
cd "$(dirname "$0")"
PORT="${1:-8765}"
echo "正在启动「薄肌打卡台」: http://localhost:${PORT}"
exec python3 -m http.server "${PORT}"
