#!/usr/bin/env python3
"""Publica en Instagram el siguiente reel pendiente de cola.json.

Uso:
  python3 publicar.py --comprobar   # solo comprueba el token y la cuenta, no publica
  python3 publicar.py               # publica el siguiente reel pendiente y marca la cola

Lee el token de la variable de entorno IG_ACCESS_TOKEN (nunca lo imprime).
"""
import json, os, sys, time, urllib.parse, urllib.request, urllib.error, datetime

IG_USER_ID = "17841480783559001"
BASE_VIDEO = "https://jerrarimohamed15-hub.github.io/reels-tudecides/"
HOSTS = ["https://graph.facebook.com/v23.0", "https://graph.instagram.com/v23.0"]
AQUI = os.path.dirname(os.path.abspath(__file__))
COLA = os.path.join(AQUI, "cola.json")

TOKEN = os.environ.get("IG_ACCESS_TOKEN", "").strip()


def llamar(base, metodo, ruta, datos=None):
    datos = dict(datos or {})
    datos["access_token"] = TOKEN
    cuerpo = urllib.parse.urlencode(datos)
    url = f"{base}/{ruta}"
    if metodo == "GET":
        req = urllib.request.Request(url + "?" + cuerpo)
    else:
        req = urllib.request.Request(url, data=cuerpo.encode(), method="POST")
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        try:
            err = json.loads(e.read()).get("error", {})
        except Exception:
            err = {"message": str(e)}
        raise RuntimeError(f"{e.code} {err.get('message')} (code {err.get('code')})")


def elegir_host():
    errores = []
    for base in HOSTS:
        try:
            yo = llamar(base, "GET", IG_USER_ID, {"fields": "id,username"})
            return base, yo
        except RuntimeError as e:
            errores.append(f"{base}: {e}")
    raise SystemExit("El token no funciona en ningún host:\n" + "\n".join(errores))


def main():
    if not TOKEN:
        raise SystemExit("Falta la variable de entorno IG_ACCESS_TOKEN.")
    base, yo = elegir_host()
    print(f"Token válido. Cuenta: @{yo.get('username')} (host {base.split('/')[2]})")

    cola = json.load(open(COLA))
    pendientes = [e for e in cola if e.get("listo") and not e.get("publicado")]
    print(f"Reels pendientes en la cola: {len(pendientes)}")
    if "--comprobar" in sys.argv:
        if pendientes:
            print(f"El siguiente sería: {pendientes[0]['id']}")
        return
    if not pendientes:
        print("COLA_VACIA: no queda ningún reel por publicar.")
        return

    reel = pendientes[0]
    video_url = BASE_VIDEO + reel["video"]
    print(f"Publicando {reel['id']} desde {video_url}")
    cont = llamar(base, "POST", f"{IG_USER_ID}/media", {
        "media_type": "REELS", "video_url": video_url,
        "caption": reel["pie"], "share_to_feed": "true",
    })
    cid = cont["id"]
    for _ in range(60):  # hasta 10 minutos
        time.sleep(10)
        st = llamar(base, "GET", cid, {"fields": "status_code,status"})
        code = st.get("status_code")
        if code == "FINISHED":
            break
        if code in ("ERROR", "EXPIRED"):
            raise SystemExit(f"Instagram no pudo procesar el vídeo: {st}")
    else:
        raise SystemExit("El vídeo tardó demasiado en procesarse.")
    pub = llamar(base, "POST", f"{IG_USER_ID}/media_publish", {"creation_id": cid})
    media_id = pub["id"]
    try:
        link = llamar(base, "GET", media_id, {"fields": "permalink"}).get("permalink")
    except RuntimeError:
        link = None
    reel["publicado"] = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")
    reel["media_id"] = media_id
    reel["enlace"] = link
    json.dump(cola, open(COLA, "w"), ensure_ascii=False, indent=1)
    print(f"PUBLICADO {reel['id']} media_id={media_id} enlace={link}")


if __name__ == "__main__":
    main()
