import type { Dict } from './en.ts';

export const fr: Dict = {
  tab_list: 'Ma liste', tab_money: 'Argent', tab_settings: 'Réglages',

  head_empty: 'De quoi devez-vous vous souvenir ?', head_both: '{n} aujourd’hui, {m} en retard',
  head_late_1: '1 élément en retard', head_late_n: '{n} éléments en retard',
  head_now_1: '1 chose à faire aujourd’hui', head_now_n: '{n} choses à faire aujourd’hui',
  clear_tomorrow: 'Rien avant demain', clear_until: 'Rien avant {day}', clear_week: 'Rien de la semaine',
  intro: 'Écrivez tout ce qui a une date : aliments, factures, essais gratuits, documents, tâches. Un seul rappel par jour, et seulement si quelque chose vous attend.',
  try_one: 'Touchez un exemple',
  ex_food: 'Lait 5 jours', ex_sub: 'Netflix {a} par mois le 12', ex_doc: 'Passeport 14 mars 2031', ex_bill: 'Loyer {b} par mois le 1', ex_money: 'Spotify {a} par mois le 8',
  rem_off: 'Les rappels sont désactivés. Activez-les pour recevoir un message par jour, seulement si quelque chose arrive à échéance.',
  rem_blocked: 'Les rappels de Before sont bloqués. Autorisez les notifications dans les réglages du téléphone.',
  rem_on: 'Activer les rappels', rem_allow: 'Autoriser dans les réglages', rem_fail: 'Impossible d’activer les rappels. Réessayez.',
  g_late: 'En retard', g_7: '7 prochains jours', g_30: '30 prochains jours', g_later: 'Plus tard', none_day: 'Rien ce jour-là.', show_all: 'Voir toute la liste',

  today: 'aujourd’hui', tomorrow: 'demain', yesterday: 'hier', span_d: '{n} jours', span_m: '{n} mois', span_y: '{n} ans', in: 'dans {span}', ago: 'il y a {span}',
  c_today: 'Aujourd’hui', c_tomorrow: 'Demain', c_week: 'Dans une semaine', c_month: 'Dans un mois', c_year: 'Dans un an', c_pick: 'Choisir une date',

  use_now: 'à consommer {when}', use_in: 'à consommer sous {span}', use_late: 'date limite dépassée : {ago}',
  pay_now: 'à payer {when}', pay_in: 'à payer sous {span}', pay_late: 'échéance passée : {ago}',
  renew_now: 'se renouvelle {when}', renew_in: 'se renouvelle dans {span}', renew_late: 'renouvelé {ago}',
  cancel_now: 'à résilier {when}', cancel_in: 'à résilier sous {span}', cancel_late: 'à résilier avant : {ago}',
  expire_now: 'expire {when}', expire_in: 'expire dans {span}', expire_late: 'expiré {ago}',
  end_now: 'se termine {when}', end_in: 'se termine dans {span}', end_late: 'terminé {ago}',
  do_now: 'à faire {when}', do_in: 'à faire sous {span}', do_late: 'à faire depuis : {ago}',
  due_now: 'prévu {when}', due_in: 'prévu dans {span}', due_late: 'date passée : {ago}',

  k_food: 'Aliment', k_bill: 'Facture', k_subscription: 'Abonnement', k_trial: 'Essai gratuit', k_document: 'Document', k_medicine: 'Médicament', k_warranty: 'Garantie', k_home: 'Tâche ménagère', k_other: 'Autre',
  a_used: 'Terminé, consommé', a_wasted: 'Jeté', a_paid: 'Marquer comme payé', a_cancelled: 'J’ai résilié', a_keep: 'Garder cette fois', a_subscribe: 'Garder et payer',
  a_renewed: 'Renouvelé, nouvelle date', a_remove: 'Plus nécessaire', a_ended: 'Vérifié, laisser finir', a_done: 'Marquer comme fait',
  o_used: 'Consommé : {name}', o_wasted: 'Jeté : {name}', o_paid: 'Payé : {name}', o_charged: 'Gardé : {name}', o_cancelled: 'Résilié : {name}', o_done: 'Fait : {name}',

  r_none: 'Ne se répète pas', r_day: 'Chaque jour', r_week: 'Chaque semaine', r_month: 'Chaque mois', r_year: 'Chaque année',
  r_day_n: 'Tous les {n} jours', r_week_n: 'Toutes les {n} semaines', r_month_n: 'Tous les {n} mois', r_year_n: 'Tous les {n} ans',

  add: 'Ajouter', add_hint: 'Ex. : lait 5 jours', add_label: 'Ajoutez quelque chose avec une date', no_name: 'Donnez un nom', when_due: 'c’est pour quand ?', guess: 'estimation', check_pack: 'Estimation, vérifiez l’emballage',
  change: 'Modifier les détails', edit: 'Modifier', undo: 'Annuler', dismiss: 'Fermer le message',
  n_due: '{n} à échéance', n_none: 'rien de prévu', h_day: 'Affiche seulement ce jour', h_all: 'Affiche à nouveau toute la liste', h_open: 'Affiche ce que vous pouvez faire', h_close: 'Masque les choix',
  added: 'Ajouté : {name}, {date}', saved: 'Enregistré : {name}, {date}', renewed: 'Renouvelé : {name}, {date}', deleted: 'Supprimé : {name}', restored: 'Liste restaurée',

  f_new: 'Nouvel élément', f_edit: 'Modifier', f_renew: 'Nouvelle date', f_name: 'Nom', f_name_eg: 'Assurance auto', f_when: 'Quand ?', f_kind: 'De quoi s’agit-il ?',
  f_amount: 'Montant en {c} (facultatif)', f_repeat: 'Répétition', f_remind: 'Me rappeler', f_plus: 'Choisissez vos jours avec Plus',
  f_no_lead: 'Aucun rappel avant la date. Vous serez quand même prévenu en cas de retard.', f_delete: 'Supprimer', f_save: 'Enregistrer', f_save_new: 'Enregistrer la nouvelle date',
  lead_0: 'Le jour même', lead_1: '1 jour avant', lead_n: '{n} jours avant',
  e_name: 'Donnez un nom.', e_date: 'Choisissez une date.', e_new: 'Choisissez la nouvelle date.', e_amount: 'Saisissez le montant en chiffres, par exemple 649.',
  gone: 'Cet élément n’est plus dans votre liste.', back: 'Retour à la liste', prev_y: 'Année précédente', prev_m: 'Mois précédent', next_m: 'Mois suivant', next_y: 'Année suivante',

  m_out: 'À payer dans les 30 jours', m_out_n: 'Factures, abonnements et essais de votre liste',
  m_saved: 'Économisé en résiliant', m_saved_n: 'Ce que ces offres auraient coûté sur un an',
  m_waste: 'Aliments jetés', m_waste_n: 'Vous avez consommé {n} aliments sur {m} cette année', m_waste_0: 'Se remplit quand vous marquez un aliment consommé ou jeté',
  m_subs: 'Abonnements', m_subs_y: 'Vos abonnements coûtent {x} par an', m_subs_0: 'Ajoutez-en un depuis Ma liste, comme « {e} », pour voir son coût sur un an.',
  m_no_price: 'Ajoutez le prix pour voir le coût annuel', m_year: '{x} par an', m_done: 'Fait récemment', m_done_0: 'Ce que vous terminez apparaît ici.',

  s_daily: 'Rappel quotidien', s_daily_n: 'Un message à cette heure, seulement les jours où quelque chose vous attend. Le téléphone peut l’afficher avec quelques minutes de retard.',
  s_test: 'Envoyer un rappel de test', s_test_t: 'Les rappels fonctionnent', s_test_b: 'Voici comment Before vous préviendra.', s_test_f: 'Le rappel de test n’a pas pu être envoyé. Réessayez.',
  s_lang: 'Langue', s_lang_phone: 'Comme le téléphone', s_currency: 'Devise', s_plus_on: 'Activé. Sans limite.', s_plus_free: 'Offre gratuite : {n} éléments sur {m}.', s_plus_view: 'Voir Plus', s_plus_see: 'Découvrir Plus',
  s_share: 'Partage et sauvegarde', s_share_b: 'Partager ma liste', s_share_t: 'À venir', s_share_f: 'Le partage ne s’est pas ouvert. Réessayez.',
  s_copy: 'Copier une sauvegarde', s_copied: 'Sauvegarde copiée. Collez-la en lieu sûr.', s_copy_f: 'La sauvegarde n’a pas pu être copiée. Réessayez.',
  s_restore: 'Restaurer une sauvegarde copiée', s_restore_n: 'La restauration remplace la liste de ce téléphone. Vous pouvez l’annuler juste après.', s_restore_f: 'Le texte copié n’est pas une sauvegarde Before complète, rien n’a donc changé. Copiez toute la sauvegarde et réessayez.',
  s_privacy: 'Confidentialité', s_privacy_n: 'Votre liste reste sur ce téléphone. Aucun compte, aucune publicité, aucun suivi. Si vous supprimez l’app ou perdez le téléphone, la liste peut être perdue sans sauvegarde.',

  p_thanks: 'Plus est activé. Merci.', p_full: 'Votre liste gratuite est pleine : {n} éléments', p_title: 'Gardez un œil sur tout',
  p_1: 'Autant d’éléments que vous voulez', p_2: 'Choisissez les jours de rappel, pour chaque élément',
  p_room: 'Vous pouvez aussi terminer ou supprimer un élément pour faire de la place. Rien n’est bloqué.', p_once: 'Acheter une fois pour {x}', p_yearly: 'S’abonner pour {x} par an',
  p_renews: 'L’offre annuelle se renouvelle jusqu’à sa résiliation dans votre compte de la boutique.', p_na: 'Plus ne peut pas être acheté pour l’instant, car la boutique n’est pas disponible sur ce téléphone. Vérifiez la connexion puis rouvrez cette page.',
  p_restore: 'Restaurer l’achat', p_pending: 'Votre paiement est en attente. Plus s’activera une fois validé.', p_failed: 'L’achat n’a pas abouti. Vous n’avez pas été débité. Réessayez.',
  p_noopen: 'La boutique ne s’est pas ouverte. Vérifiez la connexion et réessayez.', p_found: 'Plus est activé.', p_none: 'Aucun achat de Plus trouvé sur ce compte.',

  d_title: '{n} choses à gérer', d_more: 'et {n} de plus', x_save: 'Enregistrement impossible. Libérez de l’espace sur ce téléphone.',
  x_open: 'Votre liste n’a pas pu être ouverte. Fermez l’app et rouvrez-la. Les changements faits maintenant ne seront pas enregistrés.', x_damaged: 'Votre liste n’a pas pu être lue. Une copie a été gardée sur ce téléphone.',
};
