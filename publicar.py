#!/usr/bin/env python3
"""Publica en Instagram el siguiente reel pendiente de cola.json.

Uso:
  python3 publicar.py --comprobar   # solo comprueba el token y la cuenta, no publica
  python3 publicar.py               # publica el siguiente reel pendiente, marca la cola y apunta estadísticas
  python3 publicar.py --estadisticas  # solo actualiza las estadísticas de los reels publicados

Lee el token de la variable de entorno IG_ACCESS_TOKEN (nunca lo imprime).
Antes de subir reserva el reel con un commit en main y mira los últimos reels de la
cuenta, para que dos ejecuciones a la vez (o un reel subido a mano) no lo dupliquen.
Al terminar hace él mismo commit y push de cola.json en main.
"""
import json, os, sys, time, urllib.parse, urllib.request, urllib.error, datetime, subprocess, socket

IG_USER_ID = "17841480783559001"
BASE_VIDEO = "https://jerrarimohamed15-hub.github.io/reels-tudecides/"
HOSTS = ["https://graph.facebook.com/v23.0", "https://graph.instagram.com/v23.0"]
AQUI = os.path.dirname(os.path.abspath(__file__))
COLA = os.path.join(AQUI, "cola.json")

TOKEN = os.environ.get("IG_ACCESS_TOKEN", "").strip()
RESERVA_MIN = 40  # minutos que dura una reserva antes de considerarla abandonada


# --- Protección contra publicar dos veces (dos tareas o dos hilos a la vez) ---
# Cada ejecución corre en un contenedor distinto, así que el bloqueo se hace en git:
# antes de subir nada se hace push a main de un commit que marca el reel como
# "reservado". Si otro ya lo empujó, el push se rechaza y esta ejecución se para.

def git(*args, check=True):
    r = subprocess.run(["git", "-C", AQUI, *args], capture_output=True, text=True)
    if check and r.returncode != 0:
        raise RuntimeError(f"git {' '.join(args)}: {r.stderr.strip()[-300:]}")
    return r


def sincronizar_main():
    """Deja la copia local en el último origin/main. Para si hay cambios sin guardar."""
    git("fetch", "-q", "origin", "main")
    sucio = git("status", "--porcelain", "--", "cola.json").stdout.strip()
    if sucio:
        raise SystemExit("ABORTADO: cola.json tiene cambios sin commit; no publico para no pisar la cola.")
    git("checkout", "-q", "-B", "main", "origin/main")


def empujar(mensaje):
    git("add", "cola.json")
    git("commit", "-q", "-m", mensaje)
    r = git("-c", "push.negotiate=true", "push", "-q", "origin", "main", check=False)
    return r.returncode == 0


def ahora_utc():
    return datetime.datetime.now(datetime.timezone.utc)


def reserva_viva(reel):
    t = reel.get("reservado")
    if not t:
        return False
    try:
        edad = ahora_utc() - datetime.datetime.fromisoformat(t)
    except ValueError:
        return False
    return edad < datetime.timedelta(minutes=RESERVA_MIN)


def _norm(txt):
    return " ".join((txt or "").split())[:120].lower()


def ya_en_instagram(base, reel):
    """Busca en los últimos reels de la cuenta uno con el mismo pie. Devuelve el media o None."""
    try:
        r = llamar(base, "GET", f"{IG_USER_ID}/media",
                   {"fields": "id,caption,permalink,timestamp", "limit": "15"})
    except RuntimeError as e:
        raise SystemExit(f"ABORTADO: no pude comprobar los últimos reels de la cuenta ({e}); no publico a ciegas.")
    pie = _norm(reel.get("pie"))
    for m in r.get("data", []):
        if pie and _norm(m.get("caption")) == pie:
            return m
    return None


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
    raros = [a for a in sys.argv[1:] if a not in ("--comprobar", "--estadisticas")]
    if raros:
        raise SystemExit(f"Opción desconocida {raros}; no publico nada. Usa --comprobar, --estadisticas o nada.")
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

    # 1) Reservar el reel en main (bloqueo). Si otro llegó antes, el push falla y paramos.
    for intento in range(3):
        sincronizar_main()
        cola = json.load(open(COLA))
        pendientes = [e for e in cola if e.get("listo") and not e.get("publicado")]
        if not pendientes:
            print("YA_PUBLICADO: otra ejecución acaba de publicar el reel pendiente; no subo nada.")
            return
        reel = pendientes[0]
        if reserva_viva(reel):
            print(f"RESERVADO: {reel['id']} lo está publicando otra ejecución "
                  f"(desde {reel['reservado']}); no subo nada.")
            return
        reel["reservado"] = ahora_utc().isoformat(timespec="seconds")
        reel["reservado_por"] = socket.gethostname()
        json.dump(cola, open(COLA, "w"), ensure_ascii=False, indent=1)
        if empujar(f"Reservado {reel['id']}"):
            break
        print("Otra ejecución cambió la cola a la vez; vuelvo a mirar…")
    else:
        raise SystemExit("ABORTADO: no pude reservar el reel en main tras 3 intentos; no publico.")

    # 2) Comprobar en la propia cuenta que no esté ya subido (p. ej. a mano).
    previo = ya_en_instagram(base, reel)
    if previo:
        reel["publicado"] = previo.get("timestamp") or ahora_utc().isoformat(timespec="seconds")
        reel["media_id"] = previo["id"]
        reel["enlace"] = previo.get("permalink")
        reel.pop("reservado", None); reel.pop("reservado_por", None)
        json.dump(cola, open(COLA, "w"), ensure_ascii=False, indent=1)
        empujar(f"Ya estaba publicado {reel['id']}")
        print(f"YA_PUBLICADO: {reel['id']} ya estaba en la cuenta ({previo.get('permalink')}); no lo subo otra vez.")
        return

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
    reel.pop("reservado", None); reel.pop("reservado_por", None)
    json.dump(cola, open(COLA, "w"), ensure_ascii=False, indent=1)
    print(f"PUBLICADO {reel['id']} media_id={media_id} enlace={link}")
    actualizar_estadisticas(base, cola)
    json.dump(cola, open(COLA, "w"), ensure_ascii=False, indent=1)
    if empujar(f"Publicado {reel['id']}"):
        print("cola.json subido a main.")
    else:
        print("AVISO: no pude subir cola.json a main; haz commit y push a mano.")


if __name__ == "__main__":
    main()
