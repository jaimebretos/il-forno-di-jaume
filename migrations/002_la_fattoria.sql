CREATE TABLE IF NOT EXISTS fattoria_farms (
  owner TEXT PRIMARY KEY,
  revision INTEGER NOT NULL,
  state TEXT NOT NULL,
  last_request TEXT,
  last_action TEXT
);
CREATE TABLE IF NOT EXISTS fattoria_actions (
  owner TEXT NOT NULL,
  request_id TEXT NOT NULL,
  action TEXT NOT NULL,
  PRIMARY KEY (owner, request_id)
);
CREATE TRIGGER IF NOT EXISTS fattoria_record_action AFTER UPDATE ON fattoria_farms
BEGIN
  INSERT INTO fattoria_actions(owner,request_id,action)
  VALUES(NEW.owner,NEW.last_request,NEW.last_action);
END;