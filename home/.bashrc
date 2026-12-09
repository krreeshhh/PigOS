export ANDROID_HOME="/home/Krish/Android/Sdk"
export ANDROID_SDK_ROOT="/home/Krish/Android/Sdk"
export PATH="/home/Krish/development/flutter/bin:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:/home/Krish/android-studio/bin:/home/Krish/.local/bin:$PATH"
export QML_IMPORT_PATH="/home/Krish/.config/quickshell:${QML_IMPORT_PATH:-}"
export QML2_IMPORT_PATH="/home/Krish/.config/quickshell:${QML2_IMPORT_PATH:-}"
#
# ~/.bashrc
#

# If not running interactively, don't do anything
[[ $- != *i* ]] && return

# Use ghostty terminfo in tern (avoids ncurses failing on xterm-kitty)
if [[ "$TERM_PROGRAM" == "tern" && "$TERM" == "xterm-kitty" ]]; then
    export TERM="xterm-ghostty"
    export TERMINFO="/usr/share/terminfo"
fi

alias ls='ls --color=auto'
alias grep='grep --color=auto'
PS1='[\u@\h \W]\$ '

export TERMINAL=ghostty
export BROWSER=brave-origin
export EDITOR=nvim
export VISUAL=nvim
export DEFAULT_AGENT=omp
export SUDO_ASKPASS="/home/Krish/.local/bin/mechanic-askpass"

alias a='agent'

alias ls=lsd
alias agy='agy --dangerously-skip-permissions'

if command -v zoxide &>/dev/null; then
    eval "$(zoxide init bash)"
fi
