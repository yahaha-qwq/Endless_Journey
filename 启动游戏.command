#!/bin/zsh
set -eu
cd "${0:A:h}"
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
url='http://127.0.0.1:5186/'

game_ready() {
  curl --noproxy '*' -fs --max-time 1 "$url" | grep -q '<title>Endless Journey</title>'
}

if ! game_ready; then
  if /usr/sbin/lsof -nP -iTCP:5186 -sTCP:LISTEN >/dev/null; then
    echo '5186 端口已有其他服务或游戏暂时未响应。请稍后重试。' >&2
    exit 1
  fi
  if ! command -v npm >/dev/null || [[ ! -x node_modules/.bin/vite ]]; then
    echo '未找到 npm 或 Vite，请按 README.md 安装项目依赖。' >&2
    exit 1
  fi
  /usr/bin/screen -dmS endless-journey-5186 "$(command -v npm)" run dev
  for attempt in {1..50}; do
    sleep 0.2
    if game_ready; then break; fi
  done
  if ! game_ready; then
    echo '游戏未能启动。请在项目目录运行 npm run dev 查看报错。' >&2
    exit 1
  fi
fi

echo "游戏已就绪，可关闭终端窗口。$url"
if [[ ${1:-} != --no-open ]]; then
  /usr/bin/open "$url"
fi
