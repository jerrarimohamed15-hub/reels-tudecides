#!/usr/bin/env python3
"""Publica en Instagram el siguiente reel pendiente de cola.json.

Uso:
  python3 publicar.py --comprobar   # solo comprueba el token y la cuenta, no publica
  python3 publicar.py               # publica el siguiente reel pendiente, marca la cola y apunta estadísticas
  python3 publicar.py --estadisticas  # solo actualiza las estadísticas de los reels publicados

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


def actualizar_estadisticas(base, cola):
    """Apunta en cola.json las cifras de cada reel ya publicado. Nunca hace fallar la publicación."""
    ahora = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")
    for e in cola:
        mid = e.get("media_id")
        if not mid:
            continue
        st = {"fecha": ahora}
        try:
            m = llamar(base, "GET", mid, {"fields": "like_count,comments_count"})
            st["likes"] = m.get("like_count")
            st["comentarios"] = m.get("comments_count")
        except RuntimeError as err:
            st["error"] = str(err)[:200]
        try:
            ins = llamar(base, "GET", f"{mid}/insights",
                         {"metric": "views,reach,saved,shares"})
            for d in ins.get("data", []):
                vals = d.get("values") or [{}]
                st[d["name"]] = vals[0].get("value", d.get("total_value", {}).get("value"))
        except RuntimeError as err:
            st["insights_error"] = str(err)[:200]
        e["stats"] = st
    print("ESTADÍSTICAS:")
    for e in cola:
        if e.get("stats"):
            s = e["stats"]
            print(f"  {e['id']}: vistas={s.get('views')} alcance={s.get('reach')} "
                  f"likes={s.get('likes')} comentarios={s.get('comentarios')} "
                  f"guardados={s.get('saved')} compartidos={s.get('shares')}")


def main():
    if not TOKEN:
        raise SystemExit("Falta la variable de entorno IG_ACCESS_TOKEN.")
    base, yo = elegir_host()
    print(f"Token válido. Cuenta: @{yo.get('username')} (host {base.split('/')[2]})")

    cola = json.load(open(COLA))
    if "--estadisticas" in sys.argv:
        actualizar_estadisticas(base, cola)
        json.dump(cola, open(COLA, "w"), ensure_ascii=False, indent=1)
        return
    pendientes = [e for e in cola if e.get("listo") and not e.get("publicado")]
    print(f"Reels pendientes en la cola: {len(pendientes)}")
    if "--comprobar" in sys.argv:
        if pendientes:
            print(f"El siguiente sería: {pendientes[0]['id']}")
        return
    if not pendientes:
        sin_publicar = [e for e in cola if not e.get("publicado")]
        if sin_publicar:
            print(f"SIN_LISTOS: hay {len(sin_publicar)} reels rehaciéndose y ninguno listo todavía; hoy no se publica nada.")
        else:
            print("COLA_VACIA: no queda ningún reel por publicar.")
        actualizar_estadisticas(base, cola)
        json.dump(cola, open(COLA, "w"), ensure_ascii=False, indent=1)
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
    if reel.get("comentario"):  # primer comentario para abrir debate (fijarlo se hace a mano en la app)
        try:
            com = llamar(base, "POST", f"{media_id}/comments", {"message": reel["comentario"]})
            reel["comentario_id"] = com.get("id")
            print(f"Comentario publicado: {com.get('id')}")
        except Exception as ex:
            print(f"AVISO: no se pudo publicar el primer comentario: {ex}")
    reel["publicado"] = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")
    reel["media_id"] = media_id
    reel["enlace"] = link
    json.dump(cola, open(COLA, "w"), ensure_ascii=False, indent=1)
    print(f"PUBLICADO {reel['id']} media_id={media_id} enlace={link}")
    actualizar_estadisticas(base, cola)
    json.dump(cola, open(COLA, "w"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
