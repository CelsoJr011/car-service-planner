// Texts for the three languages I speak: English, Portuguese and French.
// Keys are grouped by screen area so it's easy to find what to change.

export const LANGUAGES = {
  en: { label: 'EN', locale: 'en-CA', name: 'English' },
  pt: { label: 'PT', locale: 'pt-BR', name: 'Português' },
  fr: { label: 'FR', locale: 'fr-CA', name: 'Français' },
};

const STORAGE_KEY = 'car-service-planner:lang';

const messages = {
  en: {
    'page.title': 'Car service planner: what is due, by km or by time',
    'page.description': 'Maintenance planner for one car: each service is due by km or by time, whichever comes first.',
    'header.language': 'Language',
    'header.home': 'Car service planner, home',
    'header.wordmark': 'Service planner',

    'car.odometer': 'Odometer today (estimate)',
    'car.average': 'Average',
    'car.perDay': '{km} a day',
    'car.spent': 'Spent in the last 12 months',
    'car.forecast': 'Next 12 months (estimate)',
    'car.noAverage': 'Needs 2 readings, 14 days apart',
    'car.severe': 'Severe use',
    'car.severeHint': 'Short trips, heavy traffic or dirt roads. Uses the shorter intervals from the manual.',

    'ledger.title': 'Service ledger',
    'ledger.intro': 'Each service is due by km or by time, whichever comes first. The most urgent are on top.',
    'ledger.service': 'Service',
    'ledger.interval': 'Interval',
    'ledger.last': 'Last done',
    'ledger.next': 'Next due',
    'ledger.left': 'Left',
    'ledger.status': 'Status',
    'ledger.used': '{n}% of the interval used',
    'ledger.wearHint': 'The bar under each service shows how much of the interval is gone, by km or by time, whichever is further along.',
    'ledger.log': 'Log it',
    'ledger.logLabel': 'Log a service for {item}',
    'ledger.emptyTitle': 'No odometer readings yet',
    'ledger.emptyText': 'The ledger counts from the km on the dashboard. Log one reading to start.',
    'ledger.emptyAction': 'Log a reading',
    'ledger.counts': 'Overdue: {overdue}. Due soon: {soon}. No record: {unknown}.',

    'interval.both': '{km} or {months} months',
    'interval.km': 'every {km}',
    'interval.time': 'every {months} months',

    'last.none': 'No record',
    'last.at': 'at {km}',

    'next.unknown': 'Check it at the next workshop visit',
    'next.byKm': 'at {km}',

    'trigger.km': 'km comes first',
    'trigger.time': 'time comes first',
    'late.km': 'km limit passed',
    'late.time': 'time limit passed',

    'left.km': '{km} left',
    'left.kmOver': '{km} over',
    'left.days': 'in {n} days',
    'left.day': 'tomorrow',
    'left.today': 'today',
    'left.daysLate': '{n} days late',
    'left.dayLate': '1 day late',

    'status.overdue': 'Overdue',
    'status.soon': 'Due soon',
    'status.ok': 'OK',
    'status.unknown': 'No record',

    'forecast.title': 'Next 12 months',
    'forecast.intro': 'A rough budget: each service walked forward with the car’s own km a day.',
    'forecast.total': 'Estimated total',
    'forecast.chart': 'Estimated service cost per month for the next 12 months',
    'forecast.busiest': 'Busiest month: {month}, {cost}',
    'forecast.empty': 'The forecast needs odometer readings to know when each km limit will hit.',
    'forecast.skipped': 'Left out, no km a day yet: {items}',
    'forecast.monthItems': '{month}: {items}',

    'service.title': 'Log a service',
    'service.item': 'Service',
    'service.date': 'Date',
    'service.km': 'Odometer (km)',
    'service.cost': 'Cost (R$)',
    'service.submit': 'Save service',
    'service.saved': '{item} saved. The ledger counts from {km} now.',

    'reading.title': 'Log an odometer reading',
    'reading.hint': 'Once a week is plenty. The km a day average comes from these.',
    'reading.date': 'Date',
    'reading.km': 'Odometer (km)',
    'reading.submit': 'Save reading',
    'reading.saved': 'Reading saved: {km} on {date}.',

    'error.invalidDate': 'Pick a valid date.',
    'error.futureDate': 'That date is in the future.',
    'error.invalidKm': 'Type the km as a whole number, like 62400.',
    'error.invalidCost': 'Type the cost as a number, like 290.',
    'error.kmGoesBack': 'An odometer only goes forward: an earlier record has more km than this.',
    'error.sameDay': 'There is already a reading for that day.',
    'error.unknownItem': 'Pick a service from the list.',
    'error.storage': 'This browser is not letting the page save. Changes last until you close the tab.',

    'history.title': 'Service history',
    'history.date': 'Date',
    'history.service': 'Service',
    'history.km': 'Odometer',
    'history.cost': 'Cost',
    'history.empty': 'Nothing logged yet. Saved services show up here, newest first.',
    'history.total': 'All logged: {cost}',

    'footer.data': 'Fictional car and history. Intervals are typical examples, not a manual: check your own.',
    'footer.by': 'Built by',
    'footer.reset': 'Reset sample data',
    'footer.clear': 'Start empty',
    'footer.cleared': 'All data cleared.',
    'footer.undo': 'Undo',

    'item.oil': 'Engine oil and filter',
    'item.air-filter': 'Engine air filter',
    'item.cabin-filter': 'Cabin air filter',
    'item.fuel-filter': 'Fuel filter',
    'item.spark-plugs': 'Spark plugs',
    'item.brake-fluid': 'Brake fluid',
    'item.coolant': 'Coolant',
    'item.timing-belt': 'Timing belt',
    'item.tire-rotation': 'Tire rotation',
    'item.alignment': 'Alignment and balancing',
  },

  pt: {
    'page.title': 'Planejador de revisões: o que vence, por km ou por tempo',
    'page.description': 'Planejador de manutenção de um carro: cada item vence por km ou por tempo, o que chegar primeiro.',
    'header.language': 'Idioma',
    'header.home': 'Planejador de revisões, início',
    'header.wordmark': 'Plano de revisões',

    'car.odometer': 'Hodômetro hoje (estimativa)',
    'car.average': 'Média',
    'car.perDay': '{km} por dia',
    'car.spent': 'Gasto nos últimos 12 meses',
    'car.forecast': 'Próximos 12 meses (estimativa)',
    'car.noAverage': 'Precisa de 2 leituras com 14 dias de diferença',
    'car.severe': 'Uso severo',
    'car.severeHint': 'Trajetos curtos, trânsito pesado ou estrada de terra. Usa os intervalos menores do manual.',

    'ledger.title': 'Plano de manutenção',
    'ledger.intro': 'Cada item vence por km ou por tempo, o que chegar primeiro. Os mais urgentes ficam no topo.',
    'ledger.service': 'Item',
    'ledger.interval': 'Intervalo',
    'ledger.last': 'Última troca',
    'ledger.next': 'Próxima',
    'ledger.left': 'Falta',
    'ledger.status': 'Situação',
    'ledger.used': '{n}% do intervalo já usado',
    'ledger.wearHint': 'A barra embaixo de cada item mostra quanto do intervalo já foi usado, por km ou por tempo, o que estiver mais adiantado.',
    'ledger.log': 'Registrar',
    'ledger.logLabel': 'Registrar serviço de {item}',
    'ledger.emptyTitle': 'Nenhuma leitura do hodômetro ainda',
    'ledger.emptyText': 'O plano conta a partir do km do painel. Registre uma leitura para começar.',
    'ledger.emptyAction': 'Registrar leitura',
    'ledger.counts': 'Atrasados: {overdue}. Vencendo: {soon}. Sem registro: {unknown}.',

    'interval.both': '{km} ou {months} meses',
    'interval.km': 'a cada {km}',
    'interval.time': 'a cada {months} meses',

    'last.none': 'Sem registro',
    'last.at': 'com {km}',

    'next.unknown': 'Verificar na próxima ida à oficina',
    'next.byKm': 'com {km}',

    'trigger.km': 'o km chega antes',
    'trigger.time': 'o prazo chega antes',
    'late.km': 'passou do km',
    'late.time': 'passou do prazo',

    'left.km': 'faltam {km}',
    'left.kmOver': '{km} a mais',
    'left.days': 'em {n} dias',
    'left.day': 'amanhã',
    'left.today': 'hoje',
    'left.daysLate': '{n} dias de atraso',
    'left.dayLate': '1 dia de atraso',

    'status.overdue': 'Atrasado',
    'status.soon': 'Vencendo',
    'status.ok': 'Em dia',
    'status.unknown': 'Sem registro',

    'forecast.title': 'Próximos 12 meses',
    'forecast.intro': 'Um orçamento aproximado: cada item projetado com a média de km por dia do próprio carro.',
    'forecast.total': 'Total estimado',
    'forecast.chart': 'Custo estimado de manutenção por mês nos próximos 12 meses',
    'forecast.busiest': 'Mês mais pesado: {month}, {cost}',
    'forecast.empty': 'A previsão precisa de leituras do hodômetro para saber quando cada limite de km chega.',
    'forecast.skipped': 'Fora da conta, sem média de km ainda: {items}',
    'forecast.monthItems': '{month}: {items}',

    'service.title': 'Registrar um serviço',
    'service.item': 'Item',
    'service.date': 'Data',
    'service.km': 'Hodômetro (km)',
    'service.cost': 'Valor (R$)',
    'service.submit': 'Salvar serviço',
    'service.saved': '{item} salvo. O plano agora conta a partir de {km}.',

    'reading.title': 'Registrar leitura do hodômetro',
    'reading.hint': 'Uma vez por semana já basta. A média de km por dia sai daqui.',
    'reading.date': 'Data',
    'reading.km': 'Hodômetro (km)',
    'reading.submit': 'Salvar leitura',
    'reading.saved': 'Leitura salva: {km} em {date}.',

    'error.invalidDate': 'Escolha uma data válida.',
    'error.futureDate': 'Essa data ainda não chegou.',
    'error.invalidKm': 'Digite o km como número inteiro, por exemplo 62400.',
    'error.invalidCost': 'Digite o valor como número, por exemplo 290.',
    'error.kmGoesBack': 'Hodômetro só anda para frente: um registro anterior tem mais km que este.',
    'error.sameDay': 'Já existe uma leitura nesse dia.',
    'error.unknownItem': 'Escolha um item da lista.',
    'error.storage': 'Este navegador não deixa a página salvar. As mudanças duram até fechar a aba.',

    'history.title': 'Histórico de serviços',
    'history.date': 'Data',
    'history.service': 'Item',
    'history.km': 'Hodômetro',
    'history.cost': 'Valor',
    'history.empty': 'Nada registrado ainda. Os serviços salvos aparecem aqui, do mais novo ao mais antigo.',
    'history.total': 'Total registrado: {cost}',

    'footer.data': 'Carro e histórico fictícios. Os intervalos são exemplos comuns, não um manual: confira o do seu carro.',
    'footer.by': 'Feito por',
    'footer.reset': 'Restaurar dados de exemplo',
    'footer.clear': 'Começar do zero',
    'footer.cleared': 'Todos os dados foram apagados.',
    'footer.undo': 'Desfazer',

    'item.oil': 'Óleo do motor e filtro',
    'item.air-filter': 'Filtro de ar do motor',
    'item.cabin-filter': 'Filtro de cabine (ar-condicionado)',
    'item.fuel-filter': 'Filtro de combustível',
    'item.spark-plugs': 'Velas de ignição',
    'item.brake-fluid': 'Fluido de freio',
    'item.coolant': 'Líquido de arrefecimento',
    'item.timing-belt': 'Correia dentada',
    'item.tire-rotation': 'Rodízio dos pneus',
    'item.alignment': 'Alinhamento e balanceamento',
  },

  // French: a space before ":" and the other double punctuation marks, as in
  // French typography. A no-break space would be even better, but a normal one
  // reads fine on screen.
  fr: {
    'page.title': 'Planificateur d\'entretien : ce qui arrive à échéance, au km ou au temps',
    'page.description': 'Planificateur d\'entretien pour une voiture : chaque opération est due au km ou au temps, selon ce qui arrive en premier.',
    'header.language': 'Langue',
    'header.home': 'Planificateur d\'entretien, accueil',
    'header.wordmark': 'Carnet d\'entretien',

    'car.odometer': 'Compteur aujourd\'hui (estimation)',
    'car.average': 'Moyenne',
    'car.perDay': '{km} par jour',
    'car.spent': 'Dépensé sur les 12 derniers mois',
    'car.forecast': '12 prochains mois (estimation)',
    'car.noAverage': 'Il faut 2 relevés à 14 jours d\'écart',
    'car.severe': 'Usage sévère',
    'car.severeHint': 'Petits trajets, circulation dense ou routes en terre. Applique les intervalles courts du carnet d\'entretien.',

    'ledger.title': 'Plan d\'entretien',
    'ledger.intro': 'Chaque opération est due au km ou au temps, selon ce qui arrive en premier. Les plus urgentes sont en haut.',
    'ledger.service': 'Opération',
    'ledger.interval': 'Intervalle',
    'ledger.last': 'Dernière fois',
    'ledger.next': 'Prochaine',
    'ledger.left': 'Reste',
    'ledger.status': 'État',
    'ledger.used': '{n} % de l\'intervalle déjà utilisé',
    'ledger.wearHint': 'La barre sous chaque opération montre la part de l\'intervalle déjà consommée, au km ou au temps, selon ce qui est le plus avancé.',
    'ledger.log': 'Noter',
    'ledger.logLabel': 'Noter une opération : {item}',
    'ledger.emptyTitle': 'Aucun relevé de compteur pour l\'instant',
    'ledger.emptyText': 'Le plan compte à partir du kilométrage au tableau de bord. Notez un relevé pour commencer.',
    'ledger.emptyAction': 'Noter un relevé',
    'ledger.counts': 'En retard : {overdue}. Bientôt dues : {soon}. Sans historique : {unknown}.',

    'interval.both': '{km} ou {months} mois',
    'interval.km': 'tous les {km}',
    'interval.time': 'tous les {months} mois',

    'last.none': 'Aucun historique',
    'last.at': 'à {km}',

    'next.unknown': 'À vérifier au prochain passage au garage',
    'next.byKm': 'à {km}',

    'trigger.km': 'le km arrive en premier',
    'trigger.time': 'la date arrive en premier',
    'late.km': 'kilométrage dépassé',
    'late.time': 'délai dépassé',

    'left.km': 'encore {km}',
    'left.kmOver': '{km} de trop',
    'left.days': 'dans {n} jours',
    'left.day': 'demain',
    'left.today': 'aujourd\'hui',
    'left.daysLate': '{n} jours de retard',
    'left.dayLate': '1 jour de retard',

    'status.overdue': 'En retard',
    'status.soon': 'Bientôt due',
    'status.ok': 'À jour',
    'status.unknown': 'Sans historique',

    'forecast.title': '12 prochains mois',
    'forecast.intro': 'Un budget approximatif : chaque opération projetée avec les km par jour de la voiture.',
    'forecast.total': 'Total estimé',
    'forecast.chart': 'Coût d\'entretien estimé par mois sur les 12 prochains mois',
    'forecast.busiest': 'Mois le plus chargé : {month}, {cost}',
    'forecast.empty': 'La prévision a besoin de relevés de compteur pour savoir quand chaque limite de km sera atteinte.',
    'forecast.skipped': 'Pas compté, pas encore de moyenne de km : {items}',
    'forecast.monthItems': '{month} : {items}',

    'service.title': 'Noter une opération',
    'service.item': 'Opération',
    'service.date': 'Date',
    'service.km': 'Compteur (km)',
    'service.cost': 'Coût (R$)',
    'service.submit': 'Enregistrer l\'opération',
    'service.saved': '{item} enregistré. Le plan compte maintenant à partir de {km}.',

    'reading.title': 'Noter un relevé de compteur',
    'reading.hint': 'Une fois par semaine suffit. La moyenne de km par jour vient de là.',
    'reading.date': 'Date',
    'reading.km': 'Compteur (km)',
    'reading.submit': 'Enregistrer le relevé',
    'reading.saved': 'Relevé enregistré : {km} le {date}.',

    'error.invalidDate': 'Choisissez une date valide.',
    'error.futureDate': 'Cette date est dans le futur.',
    'error.invalidKm': 'Saisissez le kilométrage en nombre entier, par exemple 62400.',
    'error.invalidCost': 'Saisissez le coût en chiffres, par exemple 290.',
    'error.kmGoesBack': 'Un compteur ne recule pas : un relevé plus ancien affiche plus de km.',
    'error.sameDay': 'Il y a déjà un relevé ce jour-là.',
    'error.unknownItem': 'Choisissez une opération dans la liste.',
    'error.storage': 'Ce navigateur empêche la page d\'enregistrer. Les changements durent jusqu\'à la fermeture de l\'onglet.',

    'history.title': 'Historique d\'entretien',
    'history.date': 'Date',
    'history.service': 'Opération',
    'history.km': 'Compteur',
    'history.cost': 'Coût',
    'history.empty': 'Rien de noté pour l\'instant. Les opérations enregistrées apparaissent ici, de la plus récente à la plus ancienne.',
    'history.total': 'Total noté : {cost}',

    'footer.data': 'Voiture et historique fictifs. Les intervalles sont des exemples courants, pas un carnet d\'entretien : vérifiez le vôtre.',
    'footer.by': 'Réalisé par',
    'footer.reset': 'Remettre les données d\'exemple',
    'footer.clear': 'Repartir de zéro',
    'footer.cleared': 'Toutes les données ont été effacées.',
    'footer.undo': 'Annuler',

    'item.oil': 'Huile moteur et filtre',
    'item.air-filter': 'Filtre à air moteur',
    'item.cabin-filter': 'Filtre d\'habitacle',
    'item.fuel-filter': 'Filtre à carburant',
    'item.spark-plugs': 'Bougies d\'allumage',
    'item.brake-fluid': 'Liquide de frein',
    'item.coolant': 'Liquide de refroidissement',
    'item.timing-belt': 'Courroie de distribution',
    'item.tire-rotation': 'Permutation des pneus',
    'item.alignment': 'Parallélisme et équilibrage',
  },
};

export function detectLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && messages[saved]) return saved;
  } catch {
    // storage blocked: just fall through to the browser language
  }
  const browser = (globalThis.navigator?.language || 'en').slice(0, 2).toLowerCase();
  return messages[browser] ? browser : 'en';
}

export function saveLanguage(lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // not a big deal: the choice just won't be remembered next time
  }
}

// Looks up a key and fills {placeholders}. Falls back to English, then to the
// key itself, so a missing text shows up on screen instead of crashing.
export function translate(lang, key, params = {}) {
  const text = messages[lang]?.[key] ?? messages.en[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (_, name) => (name in params ? params[name] : `{${name}}`));
}

// Exported for the tests, to make sure no language is missing a key.
export function allKeys(lang) {
  return Object.keys(messages[lang] ?? {});
}
