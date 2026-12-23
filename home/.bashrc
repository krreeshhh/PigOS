export ANDROID_HOME="$HOME/Android/Sdk"
export ANDROID_SDK_ROOT="$HOME/Android/Sdk"
export PATH="$HOME/development/flutter/bin:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$HOME/android-studio/bin:$HOME/.local/bin:$PATH"
export QML_IMPORT_PATH="$HOME/.config/quickshell:${QML_IMPORT_PATH:-}"
export QML2_IMPORT_PATH="$HOME/.config/quickshell:${QML2_IMPORT_PATH:-}"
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
export SUDO_ASKPASS="$HOME/.local/bin/mechanic-askpass"

alias a='agent'

alias ls=lsd
alias agy='agy --dangerously-skip-permissions'

if command -v zoxide &>/dev/null; then
    eval "$(zoxide init bash)"
fi

# Case-insensitive Tab completion & immediate suggestions
bind 'set completion-ignore-case on'
bind 'set show-all-if-ambiguous on'
bind 'set completion-map-case on'
bind 'set colored-stats on'
