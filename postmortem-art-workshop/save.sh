#!/bin/sh
# save.sh <name>: writes the clipboard PNG to cast1/<name>.png
sleep 5
osascript -e "set f to open for access POSIX file \"/private/tmp/claude-501/s/366359555259/scratchpad/proof/raw/$1.png\" with write permission" -e 'set eof f to 0' -e 'write (the clipboard as «class PNGf») to f' -e 'close access f' && file "/private/tmp/claude-501/s/366359555259/scratchpad/proof/raw/$1.png" && shasum "/private/tmp/claude-501/s/366359555259/scratchpad/proof/raw/$1.png" | cut -c1-12
