// Keep ownership only for runtimes observed in focus. Never infer it from a session title.
export function school(host, controls, update, viewed) {
  const s = host.state,
    owners = controls.owners;
  const cache = (controls.rosters ??= new Map());
  let retry,
    failures = 0,
    status = "loading",
    request = 0,
    source,
    roster = [],
    last = "",
    gone = false,
    queued = false;
  function sync() {
    if (gone) return;
    const owner = s.focusedSessionOwner?.get(),
      current = owner?.connectionId ?? s.connectionId.get(),
      conn = viewed ?? current,
      name = owner?.profile ?? s.profile.get() ?? "default";
    if (source !== conn || !request) {
      if (source !== conn) failures = 0;
      clearTimeout(retry);
      source = conn;
      roster = cache.get(conn) || [];
      status = "loading";
      const seq = ++request;
      host.profiles
        .list(conn ? { connectionId: conn } : undefined)
        .then((data) => {
          if (seq !== request || gone) return;
          roster = data.profiles.map((p) => [
            p.name,
            p.display_name || p.bot_title || p.name,
          ]);
          cache.set(conn, roster);
          status = "ready";
          failures = 0;
          sync();
        })
        .catch(() => {
          if (seq !== request || gone) return;
          status = "offline";
          if (failures < 3)
            retry = setTimeout(
              () => {
                request = 0;
                sync();
              },
              2000 * 3 ** failures++,
            );
          sync();
        });
    }
    const runtime = s.focusedSessionId?.get(),
      busy = s.busyBySession?.get() ?? {};
    if (runtime && owner) owners.set(runtime, owner);
    const working = new Set(),
      remote = new Map();
    function mark(connection, profile) {
      if (connection === conn) working.add(profile);
      else {
        if (!remote.has(connection)) remote.set(connection, new Set());
        remote.get(connection).add(profile);
      }
    }
    for (const [key, value] of owners) {
      if (key !== runtime && !(key in busy)) owners.delete(key);
      if (key !== runtime && busy[key]) mark(value.connectionId, value.profile);
    }
    if (s.busy.get()) mark(current, name);
    const names = new Map(roster);
    if (conn === current && !names.has(name)) names.set(name, name);
    for (const key of working) if (!names.has(key)) names.set(key, key);
    const rows = [...names].map(([key, title]) => ({
      key,
      connection: conn,
      title,
      active: working.has(key),
      focus: conn === current && key === name,
    }));
    rows.sort(
      (a, b) =>
        Number(b.focus) - Number(a.focus) ||
        Number(b.active) - Number(a.active) ||
        a.key.localeCompare(b.key),
    );
    const info = {
      conn,
      status,
      other: [...remote].map(([id, set]) => [id, set.size]),
    };
    const stamp = JSON.stringify([info, rows]);
    if (stamp !== last) {
      last = stamp;
      update(rows, info);
    }
  }
  function schedule() {
    // A draft can gain its runtime ID and lose its owner hint within one
    // dispatch. Capture the observed pair before coalescing redraws.
    const runtime = s.focusedSessionId?.get(),
      owner = s.focusedSessionOwner?.get();
    if (runtime && owner && !owners.has(runtime)) owners.set(runtime, owner);

    if (!queued) {
      queued = true;
      queueMicrotask(() => {
        queued = false;
        sync();
      });
    }
  }
  const stops = [
    s.busy,
    s.busyBySession,
    s.profile,
    s.focusedSessionOwner,
    s.focusedSessionId,
    s.connectionId,
  ]
    .filter(Boolean)
    .map((a) => a.listen(schedule));
  sync();
  return () => {
    gone = true;
    clearTimeout(retry);
    for (const stop of stops) stop();
  };
}
