import type { Dict } from './en.ts';

export const de: Dict = {
  tab_list: 'Meine Liste', tab_money: 'Geld', tab_settings: 'Optionen',

  head_empty: 'Woran möchtest du denken?', head_both: '{n} heute, {m} überfällig',
  head_late_1: '1 Sache ist überfällig', head_late_n: '{n} Sachen sind überfällig',
  head_now_1: '1 Sache für heute', head_now_n: '{n} Sachen für heute',
  clear_tomorrow: 'Nichts bis morgen', clear_until: 'Nichts bis {day}', clear_week: 'Diese Woche ist frei',
  intro: 'Tippe alles mit Datum ein: Lebensmittel, Rechnungen, Probeabos, Dokumente, Hausarbeit. Du bekommst höchstens eine Erinnerung am Tag, nur wenn etwas ansteht.',
  try_one: 'Tippe eins an',
  ex_food: 'Milch 5 Tage', ex_sub: 'Netflix {a} monatlich am 12', ex_doc: 'Reisepass 14. März 2031', ex_bill: 'Miete {b} monatlich am 1', ex_money: 'Spotify {a} monatlich am 8',
  rem_off: 'Erinnerungen sind aus. Schalte sie ein und du bekommst eine Nachricht am Tag, nur wenn etwas fällig ist.',
  rem_blocked: 'Erinnerungen sind für Before gesperrt. Erlaube Mitteilungen in den Einstellungen deines Handys.',
  rem_on: 'Erinnerungen einschalten', rem_allow: 'In den Handy-Einstellungen erlauben', rem_fail: 'Erinnerungen ließen sich nicht einschalten. Versuch es noch einmal.',
  g_late: 'Überfällig', g_7: 'Nächste 7 Tage', g_30: 'Nächste 30 Tage', g_later: 'Später', none_day: 'An diesem Tag ist nichts fällig.', show_all: 'Ganze Liste zeigen',

  today: 'heute', tomorrow: 'morgen', yesterday: 'gestern', span_d: '{n} Tagen', span_m: '{n} Monaten', span_y: '{n} Jahren', in: 'in {span}', ago: 'vor {span}',
  c_today: 'Heute', c_tomorrow: 'Morgen', c_week: 'In einer Woche', c_month: 'In einem Monat', c_year: 'In einem Jahr', c_pick: 'Datum wählen',

  use_now: '{when} verbrauchen', use_in: 'innerhalb von {span} verbrauchen', use_late: 'haltbar bis {ago}',
  pay_now: '{when} bezahlen', pay_in: 'innerhalb von {span} bezahlen', pay_late: 'war {ago} fällig',
  renew_now: 'verlängert sich {when}', renew_in: 'verlängert sich in {span}', renew_late: '{ago} verlängert',
  cancel_now: '{when} kündigen', cancel_in: 'innerhalb von {span} kündigen', cancel_late: 'kündbar bis {ago}',
  expire_now: 'läuft {when} ab', expire_in: 'läuft in {span} ab', expire_late: '{ago} abgelaufen',
  end_now: 'endet {when}', end_in: 'endet in {span}', end_late: 'endete {ago}',
  do_now: '{when} erledigen', do_in: 'innerhalb von {span} erledigen', do_late: 'war {ago} fällig',
  due_now: '{when} fällig', due_in: 'in {span} fällig', due_late: 'war {ago} fällig',

  k_food: 'Lebensmittel', k_bill: 'Rechnung', k_subscription: 'Abo', k_trial: 'Probeabo', k_document: 'Dokument', k_medicine: 'Medikament', k_warranty: 'Garantie', k_home: 'Hausarbeit', k_other: 'Sonstiges',
  a_used: 'Aufgebraucht', a_wasted: 'Weggeworfen', a_paid: 'Als bezahlt markieren', a_cancelled: 'Ich habe gekündigt', a_keep: 'Diesmal behalten', a_subscribe: 'Behalten und bezahlen',
  a_renewed: 'Verlängert, neues Datum setzen', a_remove: 'Brauche ich nicht mehr', a_ended: 'Geprüft, auslaufen lassen', a_done: 'Als erledigt markieren',
  o_used: 'Aufgebraucht: {name}', o_wasted: 'Weggeworfen: {name}', o_paid: 'Bezahlt: {name}', o_charged: 'Behalten: {name}', o_cancelled: 'Gekündigt: {name}', o_done: 'Erledigt: {name}',

  r_none: 'Keine Wiederholung', r_day: 'Jeden Tag', r_week: 'Jede Woche', r_month: 'Jeden Monat', r_year: 'Jedes Jahr',
  r_day_n: 'Alle {n} Tage', r_week_n: 'Alle {n} Wochen', r_month_n: 'Alle {n} Monate', r_year_n: 'Alle {n} Jahre',

  add: 'Hinzufügen', add_hint: 'Z. B. Milch 5 Tage', add_label: 'Etwas mit Datum hinzufügen', no_name: 'Name fehlt', when_due: 'wann ist es fällig?', guess: 'geschätzt', check_pack: 'Geschätzt, schau auf die Packung',
  change: 'Details ändern', edit: 'Bearbeiten', undo: 'Rückgängig', dismiss: 'Meldung schließen',
  n_due: '{n} fällig', n_none: 'nichts fällig', h_day: 'Zeigt nur diesen Tag', h_all: 'Zeigt wieder die ganze Liste', h_open: 'Zeigt, was du tun kannst', h_close: 'Blendet die Auswahl aus',
  added: 'Hinzugefügt: {name}, {date}', saved: 'Gespeichert: {name}, {date}', renewed: 'Verlängert: {name}, {date}', deleted: 'Gelöscht: {name}', restored: 'Liste wiederhergestellt',

  f_new: 'Neuer Eintrag', f_edit: 'Eintrag bearbeiten', f_renew: 'Neues Datum setzen', f_name: 'Name', f_name_eg: 'Autoversicherung', f_when: 'Wann?', f_kind: 'Was ist es?',
  f_amount: 'Betrag in {c} (freiwillig)', f_repeat: 'Wiederholung', f_remind: 'Erinnern', f_plus: 'Eigene Tage wählen mit Plus',
  f_no_lead: 'Keine Erinnerung vor dem Datum. Wenn es überfällig ist, melden wir uns trotzdem.', f_delete: 'Löschen', f_save: 'Speichern', f_save_new: 'Neues Datum speichern',
  lead_0: 'Am selben Tag', lead_1: '1 Tag vorher', lead_n: '{n} Tage vorher',
  e_name: 'Gib einen Namen ein.', e_date: 'Wähle ein Datum.', e_new: 'Wähle das neue Datum.', e_amount: 'Gib den Betrag als Zahl ein, zum Beispiel 649.',
  gone: 'Dieser Eintrag ist nicht mehr auf deiner Liste.', back: 'Zurück zur Liste', prev_y: 'Voriges Jahr', prev_m: 'Voriger Monat', next_m: 'Nächster Monat', next_y: 'Nächstes Jahr',

  m_out: 'Ausgaben in den nächsten 30 Tagen', m_out_n: 'Rechnungen, Abos und Probeabos auf deiner Liste',
  m_saved: 'Durch Kündigen gespart', m_saved_n: 'Was diese Abos in einem Jahr gekostet hätten',
  m_waste: 'Weggeworfene Lebensmittel', m_waste_n: 'Du hast im letzten Jahr {n} von {m} Lebensmitteln verbraucht', m_waste_0: 'Füllt sich, wenn du Lebensmittel abhakst',
  m_subs: 'Abos', m_subs_y: 'Deine Abos kosten {x} im Jahr', m_subs_0: 'Füge in „Meine Liste“ eins hinzu, zum Beispiel „{e}“, und sieh die Kosten pro Jahr.',
  m_no_price: 'Preis ergänzen, um die Jahreskosten zu sehen', m_year: '{x} im Jahr', m_done: 'Zuletzt erledigt', m_done_0: 'Was du erledigst, erscheint hier.',

  s_daily: 'Tägliche Erinnerung', s_daily_n: 'Eine Nachricht um diese Zeit, nur an Tagen, an denen etwas ansteht. Dein Handy zeigt sie eventuell ein paar Minuten später.',
  s_test: 'Test-Erinnerung senden', s_test_t: 'Erinnerungen funktionieren', s_test_b: 'So meldet sich Before, wenn etwas fällig ist.', s_test_f: 'Die Test-Erinnerung konnte nicht gesendet werden. Versuch es noch einmal.',
  s_lang: 'Sprache', s_lang_phone: 'Wie das Handy', s_currency: 'Währung', s_plus_on: 'Aktiv. Keine Begrenzung.', s_plus_free: 'Kostenlos: {n} von {m} Einträgen genutzt.', s_plus_view: 'Plus ansehen', s_plus_see: 'Was Plus bietet',
  s_share: 'Teilen und sichern', s_share_b: 'Meine Liste teilen', s_share_t: 'Steht an', s_share_f: 'Teilen ließ sich nicht öffnen. Versuch es noch einmal.',
  s_copy: 'Sicherung kopieren', s_copied: 'Sicherung kopiert. Füge sie an einem sicheren Ort ein.', s_copy_f: 'Die Sicherung konnte nicht kopiert werden. Versuch es noch einmal.',
  s_restore: 'Kopierte Sicherung laden', s_restore_n: 'Das ersetzt die Liste auf diesem Handy. Du kannst es direkt danach rückgängig machen.', s_restore_f: 'Der kopierte Text ist keine vollständige Before-Sicherung, daher wurde nichts geändert. Kopiere die ganze Sicherung und versuch es noch einmal.',
  s_privacy: 'Datenschutz', s_privacy_n: 'Deine Liste bleibt auf diesem Handy. Kein Konto, keine Werbung, kein Tracking. Wenn du die App löschst oder das Handy verlierst, kann die Liste ohne Sicherung verloren gehen.',

  p_thanks: 'Plus ist aktiv. Danke.', p_full: 'Deine kostenlose Liste ist mit {n} Einträgen voll', p_title: 'Behalte alles im Blick',
  p_1: 'So viele Einträge, wie du willst', p_2: 'Erinnerungstage für jeden Eintrag selbst wählen',
  p_room: 'Du kannst auch etwas erledigen oder löschen, um Platz zu schaffen. Nichts auf deiner Liste ist gesperrt.', p_once: 'Einmal kaufen für {x}', p_yearly: 'Abonnieren für {x} im Jahr',
  p_renews: 'Das Jahresabo verlängert sich, bis du es in deinem Store-Konto kündigst.', p_na: 'Plus kann gerade nicht gekauft werden, weil der Store auf diesem Handy nicht verfügbar ist. Prüfe die Verbindung und öffne die Seite erneut.',
  p_restore: 'Kauf wiederherstellen', p_pending: 'Deine Zahlung ist noch offen. Plus wird aktiv, sobald sie eingeht.', p_failed: 'Der Kauf hat nicht geklappt. Dir wurde nichts berechnet. Versuch es noch einmal.',
  p_noopen: 'Der Store ließ sich nicht öffnen. Prüfe die Verbindung und versuch es noch einmal.', p_found: 'Plus ist aktiv.', p_none: 'In diesem Store-Konto wurde kein Kauf von Plus gefunden.',

  d_title: '{n} Sachen stehen an', d_more: 'und {n} weitere', x_save: 'Speichern nicht möglich. Mach auf dem Handy etwas Platz frei.',
  x_open: 'Deine Liste ließ sich nicht öffnen. Schließe die App und öffne sie erneut. Änderungen werden jetzt nicht gespeichert.', x_damaged: 'Deine gespeicherte Liste war nicht lesbar. Eine Kopie wurde auf diesem Handy behalten.',
};
