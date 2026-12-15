import { EmailMessage } from 'cloudflare:email';

export default {
  async scheduled(_, env) {
    const db = env.FARM;
    const now = Date.now();
    await db.prepare("DELETE FROM fattoria_audit_log WHERE event_type='reward_device' AND created_at<?").bind(now-30*86400000).run();
    const {results}=await db.prepare(`SELECT id,detail_json FROM fattoria_audit_log
      WHERE event_type='reward_mail' AND coalesce(json_extract(detail_json,'$.lease'),0)<? ORDER BY id LIMIT 20`).bind(now).all();
    for(const job of results){
      const lock=await db.prepare(`UPDATE fattoria_audit_log SET detail_json=json_set(detail_json,'$.lease',?)
        WHERE id=? AND event_type='reward_mail' AND coalesce(json_extract(detail_json,'$.lease'),0)<?`).bind(now+600000,job.id,now).run();
      if(!lock.meta.changes)continue;
      const event=JSON.parse(job.detail_json);
      const subject=event.gift?'Nuevo premio de La Fattoria':'10 nuevas invitaciones de La Fattoria';
      const text=(event.gift?event.gift+'\r\n':'')+(event.milestone?'Ya se han generado '+event.total+' invitaciones reales.\r\n':'')+
        'Consulta el registro y los canjes en https://fornodijaume.com/patata/';
      const msg=['From: Il Forno di Jaume <hola@fornodijaume.com>','To: '+env.TO,'Subject: '+subject,
        'Message-ID: <premio-'+job.id+'@fornodijaume.com>','MIME-Version: 1.0','Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: 8bit','',text].join('\r\n');
      await env.MAIL.send(new EmailMessage('hola@fornodijaume.com',env.TO,msg));
      await db.prepare("UPDATE fattoria_audit_log SET event_type='reward_sent' WHERE id=?").bind(job.id).run();
    }
  }
};
