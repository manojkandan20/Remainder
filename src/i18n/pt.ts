import type { Dict } from './en.ts';

export const pt: Dict = {
  tab_list: 'Minha lista', tab_money: 'Dinheiro', tab_settings: 'Ajustes',

  head_empty: 'Do que você precisa lembrar?', head_both: '{n} para hoje, {m} em atraso',
  head_late_1: '1 item em atraso', head_late_n: '{n} itens em atraso',
  head_now_1: '1 item para hoje', head_now_n: '{n} itens para hoje',
  clear_tomorrow: 'Nada até amanhã', clear_until: 'Nada até {day}', clear_week: 'Nada a semana toda',
  intro: 'Digite qualquer coisa com data: comida, contas, testes grátis, documentos, tarefas. Você recebe um lembrete por dia, e só quando algo precisa de você.',
  try_one: 'Toque em um para testar',
  ex_food: 'Leite 5 dias', ex_sub: 'Netflix {a} todo mês dia 12', ex_doc: 'Passaporte 14 março 2031', ex_bill: 'Aluguel {b} todo mês dia 1', ex_money: 'Spotify {a} todo mês dia 8',
  rem_off: 'Os lembretes estão desligados. Ligue para receber uma mensagem por dia, só quando algo vence.',
  rem_blocked: 'Os lembretes do Before estão bloqueados. Permita as notificações nos ajustes do celular.',
  rem_on: 'Ligar lembretes', rem_allow: 'Permitir nos ajustes do celular', rem_fail: 'Não foi possível ligar os lembretes. Tente de novo.',
  g_late: 'Em atraso', g_7: 'Próximos 7 dias', g_30: 'Próximos 30 dias', g_later: 'Mais tarde', none_day: 'Nada vence neste dia.', show_all: 'Ver a lista toda',

  today: 'hoje', tomorrow: 'amanhã', yesterday: 'ontem', span_d: '{n} dias', span_m: '{n} meses', span_y: '{n} anos', in: 'em {span}', ago: 'há {span}',
  c_today: 'Hoje', c_tomorrow: 'Amanhã', c_week: 'Em uma semana', c_month: 'Em um mês', c_year: 'Em um ano', c_pick: 'Escolher data',

  use_now: 'consumir {when}', use_in: 'consumir em até {span}', use_late: 'devia ser consumido {ago}',
  pay_now: 'pagar {when}', pay_in: 'pagar em até {span}', pay_late: 'venceu {ago}',
  renew_now: 'renova {when}', renew_in: 'renova em {span}', renew_late: 'renovou {ago}',
  cancel_now: 'cancelar {when}', cancel_in: 'cancelar em até {span}', cancel_late: 'devia ser cancelado {ago}',
  expire_now: 'vence {when}', expire_in: 'vence em {span}', expire_late: 'venceu {ago}',
  end_now: 'termina {when}', end_in: 'termina em {span}', end_late: 'terminou {ago}',
  do_now: 'fazer {when}', do_in: 'fazer em até {span}', do_late: 'devia ser feito {ago}',
  due_now: 'vence {when}', due_in: 'vence em {span}', due_late: 'venceu {ago}',

  k_food: 'Comida', k_bill: 'Conta', k_subscription: 'Assinatura', k_trial: 'Teste grátis', k_document: 'Documento', k_medicine: 'Remédio', k_warranty: 'Garantia', k_home: 'Tarefa de casa', k_other: 'Outro',
  a_used: 'Já usei', a_wasted: 'Joguei fora', a_paid: 'Marcar como pago', a_cancelled: 'Cancelei', a_keep: 'Manter desta vez', a_subscribe: 'Ficar e pagar',
  a_renewed: 'Renovado, pôr nova data', a_remove: 'Não preciso mais', a_ended: 'Verificado, deixar acabar', a_done: 'Marcar como feito',
  o_used: 'Usado: {name}', o_wasted: 'Jogado fora: {name}', o_paid: 'Pago: {name}', o_charged: 'Mantido: {name}', o_cancelled: 'Cancelado: {name}', o_done: 'Feito: {name}',

  r_none: 'Não se repete', r_day: 'Todo dia', r_week: 'Toda semana', r_month: 'Todo mês', r_year: 'Todo ano',
  r_day_n: 'A cada {n} dias', r_week_n: 'A cada {n} semanas', r_month_n: 'A cada {n} meses', r_year_n: 'A cada {n} anos',

  add: 'Adicionar', add_hint: 'Digite: leite 5 dias', add_label: 'Adicione algo com data', no_name: 'Dê um nome', when_due: 'quando vence?', guess: 'estimativa', check_pack: 'É uma estimativa, veja a embalagem',
  change: 'Mudar detalhes', edit: 'Editar', undo: 'Desfazer', dismiss: 'Fechar mensagem',
  n_due: '{n} pendentes', n_none: 'nada pendente', h_day: 'Mostra só este dia', h_all: 'Mostra a lista toda de novo', h_open: 'Mostra o que você pode fazer', h_close: 'Esconde as opções',
  added: 'Adicionado: {name}, {date}', saved: 'Salvo: {name}, {date}', renewed: 'Renovado: {name}, {date}', deleted: 'Excluído: {name}', restored: 'Lista restaurada',

  f_new: 'Novo item', f_edit: 'Editar item', f_renew: 'Defina a nova data', f_name: 'Nome', f_name_eg: 'Seguro do carro', f_when: 'Quando?', f_kind: 'Que tipo de coisa é?',
  f_amount: 'Valor em {c} (opcional)', f_repeat: 'Repetição', f_remind: 'Lembrar', f_plus: 'Escolha seus próprios dias com o Plus',
  f_no_lead: 'Sem lembrete antes da data. Ainda assim avisamos se atrasar.', f_delete: 'Excluir', f_save: 'Salvar', f_save_new: 'Salvar nova data',
  lead_0: 'No dia', lead_1: '1 dia antes', lead_n: '{n} dias antes',
  e_name: 'Dê um nome.', e_date: 'Escolha uma data.', e_new: 'Escolha a nova data.', e_amount: 'Digite o valor como número, por exemplo 649.',
  gone: 'Este item não está mais na sua lista.', back: 'Voltar à lista', prev_y: 'Ano anterior', prev_m: 'Mês anterior', next_m: 'Próximo mês', next_y: 'Próximo ano',

  m_out: 'Vai sair nos próximos 30 dias', m_out_n: 'Contas, assinaturas e testes da sua lista',
  m_saved: 'Economia por cancelar', m_saved_n: 'O que esses planos teriam custado em um ano',
  m_waste: 'Comida jogada fora', m_waste_n: 'Você usou {n} de {m} alimentos no último ano', m_waste_0: 'Aparece quando você marca comida como usada ou jogada fora',
  m_subs: 'Assinaturas', m_subs_y: 'As assinaturas custam {x} por ano', m_subs_0: 'Adicione uma em Minha lista, como “{e}”, para ver quanto custa por ano.',
  m_no_price: 'Adicione o preço para ver o custo anual', m_year: '{x} por ano', m_done: 'Feito há pouco', m_done_0: 'O que você concluir aparece aqui.',

  s_daily: 'Lembrete diário', s_daily_n: 'Uma mensagem neste horário, só nos dias em que algo precisa de você. O celular pode entregar alguns minutos depois.',
  s_test: 'Enviar um lembrete de teste', s_test_t: 'Os lembretes funcionam', s_test_b: 'É assim que o Before avisa quando algo vence.', s_test_f: 'Não foi possível enviar o teste. Tente de novo.',
  s_lang: 'Idioma', s_lang_phone: 'Igual ao celular', s_currency: 'Moeda', s_plus_on: 'Ligado. Sem limite de itens.', s_plus_free: 'Plano grátis: {n} de {m} itens usados.', s_plus_view: 'Ver o Plus', s_plus_see: 'Ver o que o Plus oferece',
  s_share: 'Compartilhar e backup', s_share_b: 'Compartilhar minha lista', s_share_t: 'Em breve', s_share_f: 'Não foi possível compartilhar. Tente de novo.',
  s_copy: 'Copiar um backup', s_copied: 'Backup copiado. Cole em um lugar seguro.', s_copy_f: 'Não foi possível copiar o backup. Tente de novo.',
  s_restore: 'Restaurar um backup copiado', s_restore_n: 'Restaurar substitui a lista deste celular. Você pode desfazer logo depois.', s_restore_f: 'O texto copiado não é um backup completo do Before, então nada mudou. Copie o backup inteiro e tente de novo.',
  s_privacy: 'Privacidade', s_privacy_n: 'Sua lista fica neste celular. Sem conta, sem anúncios e sem rastreamento. Se apagar o app ou perder o celular, a lista pode se perder se você não salvou um backup.',

  p_thanks: 'O Plus está ligado. Obrigado.', p_full: 'Sua lista grátis está cheia: {n} itens', p_title: 'Controle tudo',
  p_1: 'Quantos itens você quiser', p_2: 'Escolha em que dias lembrar, para cada item',
  p_room: 'Você também pode concluir ou excluir algo para abrir espaço. Nada da sua lista fica bloqueado.', p_once: 'Comprar uma vez por {x}', p_yearly: 'Assinar por {x} por ano',
  p_renews: 'O plano anual renova sozinho até você cancelar na sua conta da loja.', p_na: 'Não dá para comprar o Plus agora porque a loja não está disponível neste celular. Verifique a conexão e abra esta página de novo.',
  p_restore: 'Restaurar compra', p_pending: 'Seu pagamento ainda está pendente. O Plus liga quando for aprovado.', p_failed: 'A compra não foi concluída. Você não foi cobrado. Tente de novo.',
  p_noopen: 'A loja não abriu. Verifique a conexão e tente de novo.', p_found: 'O Plus está ligado.', p_none: 'Nenhuma compra do Plus foi encontrada nesta conta.',

  d_title: '{n} itens pendentes', d_more: 'e mais {n}', x_save: 'Não foi possível salvar. Libere espaço no celular.',
  x_open: 'Não foi possível abrir sua lista. Feche o app e abra de novo. As mudanças de agora não serão salvas.', x_damaged: 'Não foi possível ler sua lista salva. Uma cópia ficou neste celular.',
};
