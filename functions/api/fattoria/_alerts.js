function device(request) {
  const agent=request.headers.get('User-Agent')||'';
  const browser=/Edg/.test(agent)?'Edge':/OPR/.test(agent)?'Opera':/Firefox|FxiOS/.test(agent)?'Firefox':
    /Chrome|CriOS/.test(agent)?'Chrome':/Safari/.test(agent)?'Safari':'Otro';
  const kind=/iPad|Tablet|Android(?!.*Mobile)/i.test(agent)?'Tableta':/Mobile|iPhone/i.test(agent)?'Móvil':agent?'Ordenador':'Desconocido';
  return {browser,kind,ip:request.headers.get('CF-Connecting-IP')};
}

// Ejecutar en el mismo batch que la concesión, después de resolver el límite por tipo.
export function alerts(db,request,owner,operation,now,enabled) {
  const match=" FROM fattoria_farms WHERE owner=? AND json_extract(state,'$.operation')=?";
  const writes=[db.prepare(`INSERT INTO fattoria_audit_log(owner,event_type,detail_json,created_at)
    SELECT owner,'reward_device',json_set(?,'$.code',json_extract(state,'$.lastBox.code')),?`+match)
    .bind(JSON.stringify(device(request)),now,owner,operation)];
  if(enabled) writes.push(db.prepare(`INSERT INTO fattoria_audit_log(owner,event_type,detail_json,created_at)
    SELECT owner,'reward_mail',json_object('gift',gift,'milestone',total%10=0,'total',total),?
    FROM (SELECT owner,CASE WHEN json_extract(state,'$.lastBox.type')!='invite' THEN json_extract(state,'$.lastBox.label') END gift,
      (SELECT count(*) FROM fattoria_prizes WHERE demo=0 AND code GLOB 'FJ-*') total`+match+
      ') WHERE gift IS NOT NULL OR total%10=0').bind(now,owner,operation));
  return writes;
}
