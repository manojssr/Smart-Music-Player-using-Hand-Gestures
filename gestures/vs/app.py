from __future__ import annotations

from flask import Flask, jsonify, render_template, request
from flask_cors import CORS

import random
import time

app = Flask(__name__, template_folder="templates", static_folder="static")
CORS(app)


# =======================
# In-memory "DB" (simple)
# =======================

playlist: list[dict] = [
    {
        "id": 1,
        "title": "My Song",
        "artist": "Manoj",
        "duration": 180,
        "url": "/static/music/mysong.mp3",
    },
    {
        "id": 2,
        "title": "Demo Track 2",
        "artist": "GestureBeats",
        "duration": 0,
        "url": "/static/music/03_-_Vaalu_Kalla_Vayyari - SenSongsMp3.co.mp3",
    },
    {
        "id": 3,
        "title": "Demo Track 3",
        "artist": "GestureBeats",
        "duration": 0,
        "url": "/static/music/04_-_Naatho_Vasthava - SenSongsMp3.co.mp3",
    },
]

player_state: dict = {
    "trackIndex": 0,
    "isPlaying": False,
    "currentTime": 0,
    "volume": 70,  # 0..100
    "repeatMode": 0,  # 0: off, 1: all, 2: one
    "isShuffle": False,
    "lastGesture": None,
    "lastGestureAt": None,
}


# =======================
# Helpers
# =======================


def ok(data=None, **extra):
    payload = {"success": True, "data": data}
    payload.update(extra)
    return jsonify(payload)


def fail(message: str, status: int = 400, **extra):
    payload = {"success": False, "error": message}
    payload.update(extra)
    return jsonify(payload), status


def clamp_int(value, min_value: int, max_value: int, default: int):
    try:
        v = int(value)
    except Exception:
        return default
    return max(min_value, min(max_value, v))


def current_track_dict():
    if not playlist:
        return None
    idx = player_state["trackIndex"] % len(playlist)
    return playlist[idx]


def set_track_index(new_index: int):
    if not playlist:
        player_state["trackIndex"] = 0
        return None

    player_state["trackIndex"] = new_index % len(playlist)
    return current_track_dict()


# =======================
# Pages
# =======================


@app.route("/")
def index():
    return render_template("index.html")


# =======================
# API: Playlist
# =======================


@app.route("/api/playlist", methods=["GET"])
def api_get_playlist():
    return ok(playlist)


@app.route("/api/playlist", methods=["POST"])
def api_add_song():
    body = request.get_json(silent=True) or {}

    title = (body.get("title") or "").strip()
    artist = (body.get("artist") or "").strip()
    url = (body.get("url") or "").strip()
    duration = clamp_int(body.get("duration", 0), 0, 24 * 60 * 60, 0)

    if not title:
        return fail("Missing title")
    if not artist:
        return fail("Missing artist")
    if not url:
        return fail("Missing url")

    next_id = max([s["id"] for s in playlist], default=0) + 1
    song = {"id": next_id, "title": title, "artist": artist, "duration": duration, "url": url}
    playlist.append(song)

    return ok(song)


@app.route("/api/playlist/<int:song_id>", methods=["DELETE"])
def api_delete_song(song_id: int):
    global playlist

    before = len(playlist)
    playlist = [s for s in playlist if s.get("id") != song_id]

    if len(playlist) == before:
        return fail("Song not found", status=404)

    if playlist:
        player_state["trackIndex"] = player_state["trackIndex"] % len(playlist)
    else:
        player_state["trackIndex"] = 0

    return ok({"deleted": song_id})


# =======================
# API: Player State
# =======================


@app.route("/api/player/state", methods=["GET"])
def api_get_player_state():
    return ok(player_state)


@app.route("/api/player/state", methods=["PUT"])
def api_update_player_state():
    body = request.get_json(silent=True) or {}

    if "trackIndex" in body:
        set_track_index(clamp_int(body["trackIndex"], 0, 10**9, player_state["trackIndex"]))
    if "isPlaying" in body:
        player_state["isPlaying"] = bool(body["isPlaying"])
    if "currentTime" in body:
        player_state["currentTime"] = clamp_int(body["currentTime"], 0, 10**9, player_state["currentTime"])
    if "volume" in body:
        player_state["volume"] = clamp_int(body["volume"], 0, 100, player_state["volume"])
    if "repeatMode" in body:
        player_state["repeatMode"] = clamp_int(body["repeatMode"], 0, 2, player_state["repeatMode"])
    if "isShuffle" in body:
        player_state["isShuffle"] = bool(body["isShuffle"])

    return ok(player_state)


# =======================
# API: Player Controls
# =======================


@app.route("/api/player/play", methods=["POST"])
def api_play():
    player_state["isPlaying"] = True
    return ok(player_state)


@app.route("/api/player/pause", methods=["POST"])
def api_pause():
    player_state["isPlaying"] = False
    return ok(player_state)


@app.route("/api/player/current", methods=["GET"])
def api_current_track():
    track = current_track_dict()
    if not track:
        return fail("Playlist is empty", status=404)
    return ok({"trackIndex": player_state["trackIndex"], "track": track}, track=track)


@app.route("/api/player/next", methods=["POST"])
def api_next_track():
    if not playlist:
        return fail("Playlist is empty", status=404)

    if player_state["isShuffle"] and len(playlist) > 1:
        choices = [i for i in range(len(playlist)) if i != player_state["trackIndex"]]
        new_index = random.choice(choices)
    else:
        new_index = player_state["trackIndex"] + 1

    track = set_track_index(new_index)
    return ok({"trackIndex": player_state["trackIndex"], "track": track}, track=track)


@app.route("/api/player/previous", methods=["POST"])
def api_previous_track():
    if not playlist:
        return fail("Playlist is empty", status=404)

    track = set_track_index(player_state["trackIndex"] - 1)
    return ok({"trackIndex": player_state["trackIndex"], "track": track}, track=track)


@app.route("/api/player/seek", methods=["POST"])
def api_seek():
    body = request.get_json(silent=True) or {}
    player_state["currentTime"] = clamp_int(body.get("time", 0), 0, 10**9, player_state["currentTime"])
    return ok(player_state)


@app.route("/api/player/volume", methods=["POST"])
def api_volume():
    body = request.get_json(silent=True) or {}
    player_state["volume"] = clamp_int(body.get("volume", 70), 0, 100, player_state["volume"])
    return ok(player_state)


@app.route("/api/player/repeat", methods=["POST"])
def api_repeat():
    player_state["repeatMode"] = (player_state["repeatMode"] + 1) % 3
    return ok({"repeatMode": player_state["repeatMode"]})


@app.route("/api/player/shuffle", methods=["POST"])
def api_shuffle():
    player_state["isShuffle"] = not player_state["isShuffle"]
    return ok({"isShuffle": player_state["isShuffle"]})


@app.route("/api/player/track/<int:track_id>", methods=["POST"])
def api_play_track(track_id: int):
    idx = next((i for i, s in enumerate(playlist) if s.get("id") == track_id), None)
    if idx is None:
        return fail("Track not found", status=404)

    track = set_track_index(idx)
    return ok({"trackIndex": player_state["trackIndex"], "track": track}, track=track)


# =======================
# API: Gesture + Stats
# =======================


@app.route("/api/gesture", methods=["POST"])
def api_gesture():
    body = request.get_json(silent=True) or {}
    gesture = (body.get("gesture") or "").strip()

    if not gesture:
        return fail("Missing gesture")

    player_state["lastGesture"] = gesture
    player_state["lastGestureAt"] = int(time.time() * 1000)
    return ok({"gesture": gesture})


@app.route("/api/stats", methods=["GET"])
def api_stats():
    return ok(
        {
            "playlistCount": len(playlist),
            "isPlaying": player_state["isPlaying"],
            "trackIndex": player_state["trackIndex"],
            "lastGesture": player_state["lastGesture"],
            "lastGestureAt": player_state["lastGestureAt"],
        }
    )


if __name__ == "__main__":
    app.run(debug=True)
