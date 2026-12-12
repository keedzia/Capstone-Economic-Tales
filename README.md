# Economy Tales

## Run the game locally

The game is a static website and does not need a package install or build step.
From the project directory, start the local server with route support:

```powershell
py server.py
```

Stop any older server already using port 8000 first (press `Ctrl+C` in its
terminal); it may otherwise serve the old routes.

Then open [http://localhost:8000/homepage](http://localhost:8000/homepage) in a
browser. If the `py` command is unavailable, use `python server.py` instead.
Keep the terminal open while playing; press `Ctrl+C` there to stop the server.
If `localhost` still reaches an older server, use
[http://127.0.0.1:8000/homepage](http://127.0.0.1:8000/homepage) or stop that
older server.

The app has clean URLs for `/homepage`, `/map`, and `/level1` through `/level5`.
Instructions, gameplay, results, and notes for a level use that level's URL.
Refreshing a level URL opens its instructions again.

Each map level opens a short instruction screen before gameplay. The individual
instruction text is stored in `level1-instructions.js` through
`level5-instructions.js`.

Completing a level opens its notes page. Add concept explanations as plain text
items in that level's `level1-notes.js` through `level5-notes.js` file.
