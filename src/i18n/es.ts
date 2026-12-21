import type { Dict } from './en.ts';

export const es: Dict = {
  tab_list: 'Mi lista', tab_money: 'Dinero', tab_settings: 'Ajustes',

  head_empty: '¿Qué necesitas recordar?', head_both: '{n} para hoy, {m} con retraso',
  head_late_1: '1 cosa con retraso', head_late_n: '{n} cosas con retraso',
  head_now_1: '1 cosa para hoy', head_now_n: '{n} cosas para hoy',
  clear_tomorrow: 'Nada hasta mañana', clear_until: 'Nada hasta el {day}', clear_week: 'Nada en toda la semana',
  intro: 'Escribe cualquier cosa con fecha: comida, facturas, pruebas gratis, documentos, tareas. Recibes un aviso al día, y solo cuando algo te necesita.',
  try_one: 'Toca uno para probar',
  ex_food: 'Leche 5 días', ex_sub: 'Netflix {a} cada mes el 12', ex_doc: 'Pasaporte 14 marzo 2031', ex_bill: 'Alquiler {b} cada mes el 1', ex_money: 'Spotify {a} cada mes el 8',
  rem_off: 'Los avisos están desactivados. Actívalos para recibir un mensaje al día, solo cuando algo vence.',
  rem_blocked: 'Los avisos de Before están bloqueados. Permite las notificaciones en los ajustes del teléfono.',
  rem_on: 'Activar avisos', rem_allow: 'Permitir en los ajustes del teléfono', rem_fail: 'No se pudieron activar los avisos. Inténtalo de nuevo.',
  g_late: 'Con retraso', g_7: 'Próximos 7 días', g_30: 'Próximos 30 días', g_later: 'Más adelante', none_day: 'Nada vence este día.', show_all: 'Ver toda la lista',

  today: 'hoy', tomorrow: 'mañana', yesterday: 'ayer', span_d: '{n} días', span_m: '{n} meses', span_y: '{n} años', in: 'en {span}', ago: 'hace {span}',
  c_today: 'Hoy', c_tomorrow: 'Mañana', c_week: 'En una semana', c_month: 'En un mes', c_year: 'En un año', c_pick: 'Elegir fecha',

  use_now: 'consumir {when}', use_in: 'consumir antes de {span}', use_late: 'debía consumirse {ago}',
  pay_now: 'pagar {when}', pay_in: 'pagar antes de {span}', pay_late: 'venció {ago}',
  renew_now: 'se renueva {when}', renew_in: 'se renueva en {span}', renew_late: 'se renovó {ago}',
  cancel_now: 'cancelar {when}', cancel_in: 'cancelar antes de {span}', cancel_late: 'debía cancelarse {ago}',
  expire_now: 'caduca {when}', expire_in: 'caduca en {span}', expire_late: 'caducó {ago}',
  end_now: 'termina {when}', end_in: 'termina en {span}', end_late: 'terminó {ago}',
  do_now: 'hacer {when}', do_in: 'hacer antes de {span}', do_late: 'debía hacerse {ago}',
  due_now: 'vence {when}', due_in: 'vence en {span}', due_late: 'venció {ago}',

  k_food: 'Comida', k_bill: 'Factura', k_subscription: 'Suscripción', k_trial: 'Prueba gratis', k_document: 'Documento', k_medicine: 'Medicina', k_warranty: 'Garantía', k_home: 'Tarea del hogar', k_other: 'Otro',
  a_used: 'Ya lo usé', a_wasted: 'Lo tiré', a_paid: 'Marcar como pagado', a_cancelled: 'Lo cancelé', a_keep: 'Mantener esta vez', a_subscribe: 'Quedármelo y pagar',
  a_renewed: 'Renovado, poner nueva fecha', a_remove: 'Ya no lo necesito', a_ended: 'Revisado, dejar que termine', a_done: 'Marcar como hecho',
  o_used: 'Usado: {name}', o_wasted: 'Tirado: {name}', o_paid: 'Pagado: {name}', o_charged: 'Mantenido: {name}', o_cancelled: 'Cancelado: {name}', o_done: 'Hecho: {name}',

  r_none: 'No se repite', r_day: 'Cada día', r_week: 'Cada semana', r_month: 'Cada mes', r_year: 'Cada año',
  r_day_n: 'Cada {n} días', r_week_n: 'Cada {n} semanas', r_month_n: 'Cada {n} meses', r_year_n: 'Cada {n} años',

  add: 'Añadir', add_hint: 'Añade: leche 5 días', add_label: 'Añade algo con fecha', no_name: 'Añade un nombre', when_due: '¿cuándo vence?', guess: 'estimado', check_pack: 'Es una estimación, mira el envase',
  change: 'Cambiar detalles', edit: 'Editar', undo: 'Deshacer', dismiss: 'Cerrar mensaje',
  n_due: '{n} pendientes', n_none: 'nada pendiente', h_day: 'Muestra solo este día', h_all: 'Muestra otra vez toda la lista', h_open: 'Muestra lo que puedes hacer', h_close: 'Oculta las opciones',
  added: 'Añadido: {name}, {date}', saved: 'Guardado: {name}, {date}', renewed: 'Renovado: {name}, {date}', deleted: 'Eliminado: {name}', restored: 'Lista restaurada',

  f_new: 'Nuevo', f_edit: 'Editar', f_renew: 'Pon la nueva fecha', f_name: 'Nombre', f_name_eg: 'Seguro del coche', f_when: '¿Cuándo?', f_kind: '¿Qué tipo de cosa es?',
  f_amount: 'Importe en {c} (opcional)', f_repeat: 'Se repite', f_remind: 'Avisarme', f_plus: 'Elige tus propios días con Plus',
  f_no_lead: 'Sin aviso antes de la fecha. Aun así te avisaremos si se retrasa.', f_delete: 'Eliminar', f_save: 'Guardar', f_save_new: 'Guardar nueva fecha',
  lead_0: 'El mismo día', lead_1: '1 día antes', lead_n: '{n} días antes',
  e_name: 'Añade un nombre.', e_date: 'Elige una fecha.', e_new: 'Elige la nueva fecha.', e_amount: 'Escribe el importe como número, por ejemplo 649.',
  gone: 'Esto ya no está en tu lista.', back: 'Volver a la lista', prev_y: 'Año anterior', prev_m: 'Mes anterior', next_m: 'Mes siguiente', next_y: 'Año siguiente',

  m_out: 'Saldrá en los próximos 30 días', m_out_n: 'Facturas, suscripciones y pruebas de tu lista',
  m_saved: 'Ahorrado al cancelar', m_saved_n: 'Lo que habrían costado esos planes en un año',
  m_waste: 'Comida tirada', m_waste_n: 'Usaste {n} de {m} alimentos en el último año', m_waste_0: 'Se completa al marcar comida como usada o tirada',
  m_subs: 'Suscripciones', m_subs_y: 'Las suscripciones cuestan {x} al año', m_subs_0: 'Añade una desde Mi lista, como «{e}», para ver cuánto cuesta al año.',
  m_no_price: 'Añade el precio para ver el coste anual', m_year: '{x} al año', m_done: 'Hecho hace poco', m_done_0: 'Aquí aparece lo que vas terminando.',

  s_daily: 'Aviso diario', s_daily_n: 'Un mensaje a esta hora, solo los días en que algo te necesita. El teléfono puede entregarlo unos minutos tarde.',
  s_test: 'Enviar un aviso de prueba', s_test_t: 'Los avisos funcionan', s_test_b: 'Así te dirá Before que algo vence.', s_test_f: 'No se pudo enviar el aviso de prueba. Inténtalo de nuevo.',
  s_lang: 'Idioma', s_lang_phone: 'Igual que el teléfono', s_currency: 'Moneda', s_plus_on: 'Activado. Sin límite.', s_plus_free: 'Plan gratis: {n} de {m} usados.', s_plus_view: 'Ver Plus', s_plus_see: 'Ver qué añade Plus',
  s_share: 'Compartir y copia de seguridad', s_share_b: 'Compartir mi lista', s_share_t: 'Próximamente', s_share_f: 'No se pudo abrir para compartir. Inténtalo de nuevo.',
  s_copy: 'Copiar una copia de seguridad', s_copied: 'Copia lista. Pégala en un lugar seguro.', s_copy_f: 'No se pudo copiar. Inténtalo de nuevo.',
  s_restore: 'Restaurar una copia', s_restore_n: 'Restaurar reemplaza la lista de este teléfono. Puedes deshacerlo justo después.', s_restore_f: 'El texto copiado no es una copia completa de Before, así que no se cambió nada. Copia todo el texto e inténtalo de nuevo.',
  s_privacy: 'Privacidad', s_privacy_n: 'Tu lista se queda en este teléfono. Sin cuenta, sin anuncios y sin seguimiento. Si borras la app o pierdes el teléfono, puedes perder la lista si no guardaste una copia.',

  p_thanks: 'Plus está activado. Gracias.', p_full: 'Tu lista gratis está llena: {n} cosas', p_title: 'Lleva el control de todo',
  p_1: 'Todas las cosas que quieras', p_2: 'Elige qué días te avisamos, para cada cosa',
  p_room: 'También puedes terminar o eliminar algo para hacer sitio. Nada de tu lista está bloqueado.', p_once: 'Comprar una vez por {x}', p_yearly: 'Suscribirse por {x} al año',
  p_renews: 'El plan anual se renueva solo hasta que lo canceles en tu cuenta de la tienda.', p_na: 'Ahora no se puede comprar Plus porque la tienda no está disponible en este teléfono. Revisa la conexión y vuelve a abrir esta página.',
  p_restore: 'Restaurar compra', p_pending: 'Tu pago sigue pendiente. Plus se activa cuando se complete.', p_failed: 'La compra no se completó. No se te cobró. Inténtalo de nuevo.',
  p_noopen: 'La tienda no se abrió. Revisa la conexión e inténtalo de nuevo.', p_found: 'Plus está activado.', p_none: 'No se encontró ninguna compra de Plus en esta cuenta.',

  d_title: '{n} cosas pendientes', d_more: 'y {n} más', x_save: 'No se pudo guardar. Libera espacio en el teléfono.',
  x_open: 'No se pudo abrir tu lista. Cierra la app y ábrela de nuevo. Los cambios de ahora no se guardarán.', x_damaged: 'No se pudo leer tu lista guardada. Se conservó una copia en este teléfono.',
};
