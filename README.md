# hypeframe

## ElevenLabs tools

`.mcp.json` registers the official [ElevenLabs MCP server](https://github.com/elevenlabs/elevenlabs-mcp),
which gives Claude Code tools for text to speech, transcription, sound effects, music, voices and more.

1. Install [uv](https://docs.astral.sh/uv/) (it provides `uvx`).
2. Create an [ElevenLabs API key](https://elevenlabs.io/app/settings/api-keys) and make it available:
   - **Locally:** `export ELEVENLABS_API_KEY=...` before starting `claude`.
   - **Claude Code on the web:** save it in the environment's network secrets for host
     `api.elevenlabs.io`, header `xi-api-key`, with no prefix.
3. Start `claude` in this repo and approve the `elevenlabs` server when asked.

Files are read from and written to the repo folder. Most tools use ElevenLabs credits.
Never commit the API key.
