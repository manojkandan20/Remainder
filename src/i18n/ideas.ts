// Names of the ready-made reminders in lib/ideas.ts, in the order of ORDER below.
import type { Lang } from './index.ts';

const ORDER: Lang[] = ['en', 'es', 'pt', 'fr', 'de', 'hi', 'id'];
const NAMES = {
  water: ['Drink water', 'Beber agua', 'Beber água', 'Boire de l’eau', 'Wasser trinken', 'पानी पिएँ', 'Minum air'],
  pills: ['Take medicine', 'Tomar la medicina', 'Tomar remédio', 'Prendre mes médicaments', 'Medikamente nehmen', 'दवा लें', 'Minum obat'],
  exercise: ['Exercise', 'Hacer ejercicio', 'Fazer exercício', 'Faire du sport', 'Sport machen', 'कसरत करें', 'Olahraga'],
  stretch: ['Stand up and stretch', 'Levantarse y estirarse', 'Levantar e alongar', 'Se lever et s’étirer', 'Aufstehen und dehnen', 'उठकर थोड़ा चलें', 'Berdiri dan peregangan'],
  sleep: ['Go to bed', 'Irse a dormir', 'Ir dormir', 'Aller au lit', 'Schlafen gehen', 'सोने का समय', 'Waktu tidur'],
  doctor: ['Doctor appointment', 'Cita médica', 'Consulta médica', 'Rendez-vous médical', 'Arzttermin', 'डॉक्टर से मिलना', 'Janji dokter'],
  dental: ['Dental check-up', 'Revisión dental', 'Consulta no dentista', 'Contrôle dentaire', 'Zahnkontrolle', 'दाँतों की जाँच', 'Periksa gigi'],
  checkup: ['Health check-up', 'Chequeo médico', 'Check-up médico', 'Bilan de santé', 'Gesundheitscheck', 'स्वास्थ्य जाँच', 'Pemeriksaan kesehatan'],
  rent: ['Rent', 'Alquiler', 'Aluguel', 'Loyer', 'Miete', 'किराया', 'Sewa rumah'],
  electricity: ['Electricity bill', 'Factura de la luz', 'Conta de luz', 'Facture d’électricité', 'Stromrechnung', 'बिजली का बिल', 'Tagihan listrik'],
  card: ['Credit card bill', 'Tarjeta de crédito', 'Fatura do cartão', 'Carte de crédit', 'Kreditkartenrechnung', 'क्रेडिट कार्ड बिल', 'Tagihan kartu kredit'],
  loan: ['Loan payment', 'Cuota del préstamo', 'Parcela do empréstimo', 'Mensualité du prêt', 'Kreditrate', 'लोन की किस्त', 'Cicilan pinjaman'],
  recharge: ['Mobile recharge', 'Recarga del móvil', 'Recarga do celular', 'Recharge mobile', 'Handy aufladen', 'मोबाइल रिचार्ज', 'Isi pulsa'],
  internet: ['Internet bill', 'Factura de internet', 'Conta de internet', 'Facture internet', 'Internetrechnung', 'इंटरनेट बिल', 'Tagihan internet'],
  tax: ['Income tax return', 'Declaración de la renta', 'Imposto de renda', 'Déclaration de revenus', 'Steuererklärung', 'इनकम टैक्स रिटर्न', 'Lapor pajak'],
  gas: ['Book gas cylinder', 'Pedir bombona de gas', 'Pedir botijão de gás', 'Commander du gaz', 'Gasflasche bestellen', 'गैस सिलेंडर बुक करें', 'Pesan tabung gas'],
  bins: ['Take out the bins', 'Sacar la basura', 'Colocar o lixo para fora', 'Sortir les poubelles', 'Müll rausbringen', 'कूड़ा बाहर रखें', 'Buang sampah'],
  plants: ['Water the plants', 'Regar las plantas', 'Regar as plantas', 'Arroser les plantes', 'Pflanzen gießen', 'पौधों को पानी दें', 'Siram tanaman'],
  sheets: ['Change bed sheets', 'Cambiar las sábanas', 'Trocar os lençóis', 'Changer les draps', 'Bettwäsche wechseln', 'चादरें बदलें', 'Ganti seprai'],
  filter: ['Change water filter', 'Cambiar el filtro de agua', 'Trocar filtro de água', 'Changer le filtre à eau', 'Wasserfilter wechseln', 'वॉटर फ़िल्टर बदलें', 'Ganti filter air'],
  aircon: ['AC service', 'Revisión del aire acondicionado', 'Manutenção do ar-condicionado', 'Entretien de la clim', 'Klimaanlage warten', 'एसी की सर्विस', 'Servis AC'],
  groceries: ['Buy groceries', 'Hacer la compra', 'Fazer compras', 'Faire les courses', 'Einkaufen', 'राशन खरीदें', 'Belanja kebutuhan'],
  birthday: ['Birthday', 'Cumpleaños', 'Aniversário', 'Anniversaire', 'Geburtstag', 'जन्मदिन', 'Ulang tahun'],
  anniversary: ['Wedding anniversary', 'Aniversario de boda', 'Aniversário de casamento', 'Anniversaire de mariage', 'Hochzeitstag', 'शादी की सालगिरह', 'Hari jadi pernikahan'],
  parents: ['Call my parents', 'Llamar a mis padres', 'Ligar para meus pais', 'Appeler mes parents', 'Eltern anrufen', 'माता-पिता को फ़ोन करें', 'Telepon orang tua'],
  school: ['School fees', 'Cuota del colegio', 'Mensalidade escolar', 'Frais de scolarité', 'Schulgeld', 'स्कूल की फ़ीस', 'Uang sekolah'],
  vaccine: ['Child’s vaccine', 'Vacuna del niño', 'Vacina da criança', 'Vaccin de l’enfant', 'Impfung fürs Kind', 'बच्चे का टीका', 'Vaksin anak'],
  pet: ['Pet vaccine', 'Vacuna de la mascota', 'Vacina do pet', 'Vaccin de l’animal', 'Impfung fürs Haustier', 'पालतू जानवर का टीका', 'Vaksin hewan'],
  service: ['Vehicle service', 'Revisión del coche', 'Revisão do carro', 'Révision du véhicule', 'Fahrzeugwartung', 'गाड़ी की सर्विस', 'Servis kendaraan'],
  carinsurance: ['Vehicle insurance', 'Seguro del coche', 'Seguro do carro', 'Assurance auto', 'Kfz-Versicherung', 'गाड़ी का बीमा', 'Asuransi kendaraan'],
  pollution: ['Pollution or inspection certificate', 'Inspección técnica', 'Vistoria do veículo', 'Contrôle technique', 'Hauptuntersuchung', 'प्रदूषण प्रमाणपत्र (PUC)', 'Uji emisi'],
  tyres: ['Check tyre pressure', 'Revisar los neumáticos', 'Calibrar os pneus', 'Vérifier les pneus', 'Reifendruck prüfen', 'टायर की हवा जाँचें', 'Cek tekanan ban'],
  passport: ['Passport', 'Pasaporte', 'Passaporte', 'Passeport', 'Reisepass', 'पासपोर्ट', 'Paspor'],
  licence: ['Driving licence', 'Carné de conducir', 'Carteira de motorista', 'Permis de conduire', 'Führerschein', 'ड्राइविंग लाइसेंस', 'SIM'],
  health: ['Health insurance', 'Seguro médico', 'Plano de saúde', 'Assurance santé', 'Krankenversicherung', 'स्वास्थ्य बीमा', 'Asuransi kesehatan'],
  idcard: ['ID card', 'Documento de identidad', 'Carteira de identidade', 'Carte d’identité', 'Personalausweis', 'पहचान पत्र', 'Kartu identitas'],
};
export type IdeaId = keyof typeof NAMES;
export const ideaName = (id: IdeaId, lang: Lang): string => NAMES[id][ORDER.indexOf(lang)];
