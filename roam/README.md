# Librarian

Ask Pi, “Ask the librarian how p-limit handles queued promises when I call clearQueue().” In Code mode, `librarian__ask` starts a fresh Roam subagent and archives it when it finishes. If the subagent skips its structured `reply`, Librarian reminds it once. If it still has only a plain-text answer, Librarian returns the final message with a fallback label. Open the subagent while it works to follow the research.

Choose a working folder and enable Code mode, Subagents and Bash. Install the matching `librarian` command on the session’s machine, including on SSH or Radius hosts. Run `librarian --help` there to see which sources are available. Under **Settings → Agent tools → Librarian**, switch delegation on or off for a place.

Each question reads `~/.config/agents/librarian/config.json` on that machine. Set `pi.model` to a model ID or `provider/model-id`, for example `anthropic/claude-haiku-5-5`. Roam uses the session model if the setting is absent or the model isn't offered. `tools.disabled` removes research commands. Disabling `read` removes the native file reader; disabling `bash` prevents delegation.

Roam only lets subagents inherit tools the main agent has. To keep research tools out of the main agent’s tool list, the child runs the CLI through Bash and uses Read and shell commands like grep on the same machine. It can inspect the working tree, cached clones and search results. It gets no Edit or Write tool. **Bash is not a read-only sandbox.** Any agent with shell access can invoke installed commands, including `librarian`.
