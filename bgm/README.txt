BGM folder
==========

Put audio or MIDI files here. The BGM player on the home page lists them
automatically through the local server (python serve.py -> /api/bgm).

Supported: mp3, ogg, wav, flac, m4a, aac, mid, midi
File names may be in any language - they are URL-encoded by the server.

playlist.json
--------------
The YouTube playlist that the player starts with. Edit "url" to change it
(a music.youtube.com album or playlist page). "playlistId" is what the
embedded player needs; leave it out and the local server fills it in once.
Set "autoplay": false to start the page with the player idle.
