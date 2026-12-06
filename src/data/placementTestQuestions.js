const questions = [
  // ===================== GRAMMAR =====================
  // A1
  {
    id: 'g-a1-1',
    category: 'grammar',
    level: 'A1',
    prompt: {
      uk: 'Заповніть пропуск: She ___ coffee every morning.',
      en: 'She ___ coffee every morning.'
    },
    options: ['drink', 'drinks', 'is drinks', 'drinking'],
    answer: 1
  },
  {
    id: 'g-a1-2',
    category: 'grammar',
    level: 'A1',
    prompt: {
      uk: 'Заповніть пропуск: They ___ students.',
      en: 'They ___ students.'
    },
    options: ['is', 'am', 'be', 'are'],
    answer: 3
  },
  {
    id: 'g-a1-3',
    category: 'grammar',
    level: 'A1',
    prompt: {
      uk: 'Заповніть пропуск: I ___ swim very well.',
      en: 'I ___ swim very well.'
    },
    options: ['can', 'cans', 'am can', 'can to'],
    answer: 0
  },
  {
    id: 'g-a1-4',
    category: 'grammar',
    level: 'A1',
    prompt: {
      uk: 'Заповніть пропуск: ___ you speak English?',
      en: '___ you speak English?'
    },
    options: ['Do', 'Does', 'Are', 'Is'],
    answer: 0
  },
  {
    id: 'g-a1-5',
    category: 'grammar',
    level: 'A1',
    prompt: {
      uk: 'Заповніть пропуск: My brother ___ two dogs.',
      en: 'My brother ___ two dogs.'
    },
    options: ['have', 'has', 'having', 'is have'],
    answer: 1
  },
  {
    id: 'g-a1-6',
    category: 'grammar',
    level: 'A1',
    prompt: {
      uk: 'Заповніть пропуск: There ___ a book on the desk.',
      en: 'There ___ a book on the desk.'
    },
    options: ['are', 'am', 'is', 'be'],
    answer: 2
  },
  // A2
  {
    id: 'g-a2-1',
    category: 'grammar',
    level: 'A2',
    prompt: {
      uk: 'Заповніть пропуск: Yesterday we ___ to the cinema.',
      en: 'Yesterday we ___ to the cinema.'
    },
    options: ['go', 'goes', 'went', 'gone'],
    answer: 2
  },
  {
    id: 'g-a2-2',
    category: 'grammar',
    level: 'A2',
    prompt: {
      uk: 'Заповніть пропуск: Look! The children ___ in the garden now.',
      en: 'Look! The children ___ in the garden now.'
    },
    options: ['are playing', 'play', 'played', 'plays'],
    answer: 0
  },
  {
    id: 'g-a2-3',
    category: 'grammar',
    level: 'A2',
    prompt: {
      uk: 'Заповніть пропуск: This bag is ___ than that one.',
      en: 'This bag is ___ than that one.'
    },
    options: ['cheap', 'more cheap', 'the cheapest', 'cheaper'],
    answer: 3
  },
  {
    id: 'g-a2-4',
    category: 'grammar',
    level: 'A2',
    prompt: {
      uk: 'Заповніть пропуск: We ___ our cousins tomorrow; the tickets are already booked.',
      en: 'We ___ our cousins tomorrow; the tickets are already booked.'
    },
    options: ['visit', 'visited', 'are visiting', 'have visited'],
    answer: 2
  },
  {
    id: 'g-a2-5',
    category: 'grammar',
    level: 'A2',
    prompt: {
      uk: 'Заповніть пропуск: There isn’t ___ sugar left.',
      en: 'There isn’t ___ sugar left.'
    },
    options: ['many', 'much', 'a few', 'several'],
    answer: 1
  },
  {
    id: 'g-a2-6',
    category: 'grammar',
    level: 'A2',
    prompt: {
      uk: 'Заповніть пропуск: You ___ wear a uniform here; it’s optional.',
      en: 'You ___ wear a uniform here; it’s optional.'
    },
    options: ['must', 'have to', 'don’t have to', 'should'],
    answer: 2
  },
  // B1
  {
    id: 'g-b1-1',
    category: 'grammar',
    level: 'B1',
    prompt: {
      uk: 'Заповніть пропуск: I ___ in London since 2019.',
      en: 'I ___ in London since 2019.'
    },
    options: ['lived', 'have lived', 'am living', 'live'],
    answer: 1
  },
  {
    id: 'g-b1-2',
    category: 'grammar',
    level: 'B1',
    prompt: {
      uk: 'Заповніть пропуск: If I ___ more money, I would buy a bigger flat.',
      en: 'If I ___ more money, I would buy a bigger flat.'
    },
    options: ['have', 'will have', 'had', 'would have'],
    answer: 2
  },
  {
    id: 'g-b1-3',
    category: 'grammar',
    level: 'B1',
    prompt: {
      uk: "Заповніть пропуск: You ___ wear a seatbelt in the car; it's the law.",
      en: "You ___ wear a seatbelt in the car; it's the law."
    },
    options: ['must', 'might', 'can', 'would'],
    answer: 0
  },
  {
    id: 'g-b1-4',
    category: 'grammar',
    level: 'B1',
    prompt: {
      uk: 'Заповніть пропуск: I didn’t recognise her because she ___ her hair.',
      en: 'I didn’t recognise her because she ___ her hair.'
    },
    options: ['changed', 'had changed', 'has changed', 'was changing'],
    answer: 1
  },
  {
    id: 'g-b1-5',
    category: 'grammar',
    level: 'B1',
    prompt: {
      uk: 'Заповніть пропуск: You should avoid ___ too much caffeine late at night.',
      en: 'You should avoid ___ too much caffeine late at night.'
    },
    options: ['to drink', 'drink', 'drinking', 'drank'],
    answer: 2
  },
  {
    id: 'g-b1-6',
    category: 'grammar',
    level: 'B1',
    prompt: {
      uk: 'Заповніть пропуск: The film was ___ than I expected.',
      en: 'The film was ___ than I expected.'
    },
    options: ['more enjoyable', 'enjoyabler', 'most enjoyable', 'enjoyable'],
    answer: 0
  },
  // B2
  {
    id: 'g-b2-1',
    category: 'grammar',
    level: 'B2',
    prompt: {
      uk: 'Заповніть пропуск: When we arrived at the station, the train ___ already left.',
      en: 'When we arrived at the station, the train ___ already left.'
    },
    options: ['has', 'was', 'is', 'had'],
    answer: 3
  },
  {
    id: 'g-b2-2',
    category: 'grammar',
    level: 'B2',
    prompt: {
      uk: 'Заповніть пропуск: The new bridge ___ next year.',
      en: 'The new bridge ___ next year.'
    },
    options: ['will build', 'will be built', 'is building', 'builds'],
    answer: 1
  },
  {
    id: 'g-b2-3',
    category: 'grammar',
    level: 'B2',
    prompt: {
      uk: 'Заповніть пропуск: The woman ___ lives next door is a surgeon.',
      en: 'The woman ___ lives next door is a surgeon.'
    },
    options: ['which', 'whose', 'who', 'whom'],
    answer: 2
  },
  {
    id: 'g-b2-4',
    category: 'grammar',
    level: 'B2',
    prompt: {
      uk: 'Заповніть пропуск: If she had left earlier, she ___ the train.',
      en: 'If she had left earlier, she ___ the train.'
    },
    options: ['would catch', 'would have caught', 'had caught', 'will have caught'],
    answer: 1
  },
  {
    id: 'g-b2-5',
    category: 'grammar',
    level: 'B2',
    prompt: {
      uk: 'Заповніть пропуск: The report needs ___ by noon.',
      en: 'The report needs ___ by noon.'
    },
    options: ['submit', 'to submit', 'to be submitted', 'be submitting'],
    answer: 2
  },
  {
    id: 'g-b2-6',
    category: 'grammar',
    level: 'B2',
    prompt: {
      uk: 'Заповніть пропуск: He denied ___ the confidential file.',
      en: 'He denied ___ the confidential file.'
    },
    options: ['having shared', 'to share', 'share', 'to have share'],
    answer: 0
  },
  // C1
  {
    id: 'g-c1-1',
    category: 'grammar',
    level: 'C1',
    prompt: {
      uk: 'Заповніть пропуск: Never ___ such a beautiful sunset.',
      en: 'Never ___ such a beautiful sunset.'
    },
    options: ['have I seen', 'I have seen', 'I seen', 'did I saw'],
    answer: 0
  },
  {
    id: 'g-c1-2',
    category: 'grammar',
    level: 'C1',
    prompt: {
      uk: 'Заповніть пропуск: If I had taken that job in 2015, I ___ in Berlin now.',
      en: 'If I had taken that job in 2015, I ___ in Berlin now.'
    },
    options: ['will live', 'had lived', 'would have lived', 'would live'],
    answer: 3
  },
  {
    id: 'g-c1-3',
    category: 'grammar',
    level: 'C1',
    prompt: {
      uk: 'Заповніть пропуск: Not only ___ late, but he also forgot the documents.',
      en: 'Not only ___ late, but he also forgot the documents.'
    },
    options: ['he arrived', 'did he arrive', 'arrived he', 'he did arrive'],
    answer: 1
  },
  // C1 — питання підвищеної складності
  {
    id: 'g-c1-4',
    category: 'grammar',
    level: 'C1',
    prompt: {
      uk: 'Заповніть пропуск: It is essential that every applicant ___ the form by Friday.',
      en: 'It is essential that every applicant ___ the form by Friday.'
    },
    options: ['submits', 'will submit', 'submit', 'is submitting'],
    answer: 2
  },
  {
    id: 'g-c1-5',
    category: 'grammar',
    level: 'C1',
    prompt: {
      uk: 'Заповніть пропуск: ___ was Maria that broke the vase, not Tom.',
      en: '___ was Maria that broke the vase, not Tom.'
    },
    options: ['It', 'That', 'There', 'What'],
    answer: 0
  },
  {
    id: 'g-c1-6',
    category: 'grammar',
    level: 'C1',
    prompt: {
      uk: 'Заповніть пропуск: Should you ___ any difficulty, please contact us.',
      en: 'Should you ___ any difficulty, please contact us.'
    },
    options: ['will have', 'are having', 'had', 'have'],
    answer: 3
  },

  // ===================== VOCABULARY =====================
  // A1
  {
    id: 'v-a1-1',
    category: 'vocabulary',
    level: 'A1',
    prompt: {
      uk: "Оберіть слово: A ___ is an animal that says 'meow'.",
      en: "A ___ is an animal that says 'meow'."
    },
    options: ['dog', 'bird', 'cat', 'fish'],
    answer: 2
  },
  {
    id: 'v-a1-2',
    category: 'vocabulary',
    level: 'A1',
    prompt: {
      uk: "Оберіть слово: My mother's sister is my ___.",
      en: "My mother's sister is my ___."
    },
    options: ['aunt', 'uncle', 'cousin', 'niece'],
    answer: 0
  },
  {
    id: 'v-a1-3',
    category: 'vocabulary',
    level: 'A1',
    prompt: {
      uk: 'Оберіть слово: Take an umbrella. It is ___ today.',
      en: 'Take an umbrella. It is ___ today.'
    },
    options: ['sunny', 'hot', 'cold', 'rainy'],
    answer: 3
  },
  {
    id: 'v-a1-4',
    category: 'vocabulary',
    level: 'A1',
    prompt: {
      uk: 'Оберіть слово: I brush my ___ before bed.',
      en: 'I brush my ___ before bed.'
    },
    options: ['teeth', 'hands', 'hair', 'ears'],
    answer: 0
  },
  {
    id: 'v-a1-5',
    category: 'vocabulary',
    level: 'A1',
    prompt: {
      uk: 'Оберіть протилежне за значенням слово до “early”.',
      en: 'Choose the opposite of “early”.'
    },
    options: ['quick', 'late', 'short', 'slow'],
    answer: 1
  },
  {
    id: 'v-a1-6',
    category: 'vocabulary',
    level: 'A1',
    prompt: {
      uk: 'Оберіть слово: A person who teaches students is a ___.',
      en: 'A person who teaches students is a ___.'
    },
    options: ['doctor', 'driver', 'teacher', 'farmer'],
    answer: 2
  },
  // A2
  {
    id: 'v-a2-1',
    category: 'vocabulary',
    level: 'A2',
    prompt: {
      uk: 'Оберіть слово: I would like a ___ of water, please.',
      en: 'I would like a ___ of water, please.'
    },
    options: ['piece', 'glass', 'pair', 'slice'],
    answer: 1
  },
  {
    id: 'v-a2-2',
    category: 'vocabulary',
    level: 'A2',
    prompt: {
      uk: 'Оберіть слово: We stayed at a nice ___ near the beach.',
      en: 'We stayed at a nice ___ near the beach.'
    },
    options: ['kitchen', 'market', 'station', 'hotel'],
    answer: 3
  },
  {
    id: 'v-a2-3',
    category: 'vocabulary',
    level: 'A2',
    prompt: {
      uk: 'Оберіть слово: I have a headache. I need to see a ___.',
      en: 'I have a headache. I need to see a ___.'
    },
    options: ['doctor', 'teacher', 'driver', 'waiter'],
    answer: 0
  },
  {
    id: 'v-a2-4',
    category: 'vocabulary',
    level: 'A2',
    prompt: {
      uk: 'Оберіть правильний варіант: Could you ___ me your pen for a moment?',
      en: 'Could you ___ me your pen for a moment?'
    },
    options: ['borrow', 'lend', 'owe', 'spend'],
    answer: 1
  },
  {
    id: 'v-a2-5',
    category: 'vocabulary',
    level: 'A2',
    prompt: {
      uk: 'Оберіть правильний варіант: She was ___ because she had lost her keys.',
      en: 'She was ___ because she had lost her keys.'
    },
    options: ['worried', 'amazed', 'polite', 'crowded'],
    answer: 0
  },
  {
    id: 'v-a2-6',
    category: 'vocabulary',
    level: 'A2',
    prompt: {
      uk: 'Оберіть правильний варіант: We need to ___ the bus at the next stop.',
      en: 'We need to ___ the bus at the next stop.'
    },
    options: ['get up', 'get over', 'get off', 'get on with'],
    answer: 2
  },
  // B1
  {
    id: 'v-b1-1',
    category: 'vocabulary',
    level: 'B1',
    prompt: {
      uk: 'Оберіть правильний варіант: Please ___ the lights when you leave the room.',
      en: 'Please ___ the lights when you leave the room.'
    },
    options: ['turn up', 'put on', 'turn off', 'take on'],
    answer: 2
  },
  {
    id: 'v-b1-2',
    category: 'vocabulary',
    level: 'B1',
    prompt: {
      uk: 'Оберіть правильний варіант: The company is going to ___ 50 new employees next month.',
      en: 'The company is going to ___ 50 new employees next month.'
    },
    options: ['dismiss', 'recruit', 'resign', 'retire'],
    answer: 1
  },
  {
    id: 'v-b1-3',
    category: 'vocabulary',
    level: 'B1',
    prompt: {
      uk: 'Оберіть правильний варіант: He was so ___ that he fell asleep during the film.',
      en: 'He was so ___ that he fell asleep during the film.'
    },
    options: ['delighted', 'curious', 'generous', 'exhausted'],
    answer: 3
  },
  {
    id: 'v-b1-4',
    category: 'vocabulary',
    level: 'B1',
    prompt: {
      uk: 'Оберіть правильний варіант: We need to ___ a decision by Friday.',
      en: 'We need to ___ a decision by Friday.'
    },
    options: ['make', 'do', 'take', 'put'],
    answer: 0
  },
  {
    id: 'v-b1-5',
    category: 'vocabulary',
    level: 'B1',
    prompt: {
      uk: 'Оберіть правильний варіант: The shop plans to ___ its opening hours during the summer.',
      en: 'The shop plans to ___ its opening hours during the summer.'
    },
    options: ['extend', 'attend', 'pretend', 'depend'],
    answer: 0
  },
  {
    id: 'v-b1-6',
    category: 'vocabulary',
    level: 'B1',
    prompt: {
      uk: 'Оберіть правильний варіант: I can’t ___ this noise any longer.',
      en: 'I can’t ___ this noise any longer.'
    },
    options: ['look forward to', 'put up with', 'run out of', 'get away with'],
    answer: 1
  },
  // B2
  {
    id: 'v-b2-1',
    category: 'vocabulary',
    level: 'B2',
    prompt: {
      uk: 'Оберіть правильний варіант: We need to ___ a profit this year.',
      en: 'We need to ___ a profit this year.'
    },
    options: ['make', 'do', 'take', 'give'],
    answer: 0
  },
  {
    id: 'v-b2-2',
    category: 'vocabulary',
    level: 'B2',
    prompt: {
      uk: 'Оберіть правильний варіант: The government plans to ___ new laws to reduce pollution.',
      en: 'The government plans to ___ new laws to reduce pollution.'
    },
    options: ['approach', 'assume', 'introduce', 'reserve'],
    answer: 2
  },
  {
    id: 'v-b2-3',
    category: 'vocabulary',
    level: 'B2',
    prompt: {
      uk: 'Оберіть правильний варіант: After hours of talks, the two sides finally ___ an agreement.',
      en: 'After hours of talks, the two sides finally ___ an agreement.'
    },
    options: ['took', 'reached', 'joined', 'kept'],
    answer: 1
  },
  {
    id: 'v-b2-4',
    category: 'vocabulary',
    level: 'B2',
    prompt: {
      uk: 'Оберіть правильний варіант: The project was rejected because it was not financially ___.',
      en: 'The project was rejected because it was not financially ___.'
    },
    options: ['viable', 'visible', 'variable', 'vocal'],
    answer: 0
  },
  {
    id: 'v-b2-5',
    category: 'vocabulary',
    level: 'B2',
    prompt: {
      uk: 'Оберіть правильний варіант: She made a ___ contribution to the discussion.',
      en: 'She made a ___ contribution to the discussion.'
    },
    options: ['substantial', 'subsequent', 'subjective', 'subtle'],
    answer: 0
  },
  {
    id: 'v-b2-6',
    category: 'vocabulary',
    level: 'B2',
    prompt: {
      uk: 'Оберіть правильний варіант: The two reports ___ in their conclusions.',
      en: 'The two reports ___ in their conclusions.'
    },
    options: ['differ', 'defer', 'infer', 'refer'],
    answer: 0
  },
  // C1
  {
    id: 'v-c1-1',
    category: 'vocabulary',
    level: 'C1',
    prompt: {
      uk: 'Оберіть правильний варіант: The CEO\'s decision had far-reaching ___ for the whole industry.',
      en: "The CEO's decision had far-reaching ___ for the whole industry."
    },
    options: ['ingredients', 'intentions', 'inclinations', 'implications'],
    answer: 3
  },
  {
    id: 'v-c1-2',
    category: 'vocabulary',
    level: 'C1',
    prompt: {
      uk: 'Оберіть правильний варіант: The report presents a ___ analysis of the economic crisis, leaving no detail unexamined.',
      en: 'The report presents a ___ analysis of the economic crisis, leaving no detail unexamined.'
    },
    options: ['comprehensive', 'compulsory', 'compatible', 'complacent'],
    answer: 0
  },
  {
    id: 'v-c1-3',
    category: 'vocabulary',
    level: 'C1',
    prompt: {
      uk: 'Оберіть правильний варіант: The new regulations are designed to ___ unfair business practices.',
      en: 'The new regulations are designed to ___ unfair business practices.'
    },
    options: ['evoke', 'elude', 'curb', 'fulfil'],
    answer: 2
  },
  // C1 — питання підвищеної складності
  {
    id: 'v-c1-4',
    category: 'vocabulary',
    level: 'C1',
    prompt: {
      uk: 'Оберіть правильний варіант: Let us not beat about the ___; tell me what you really think.',
      en: "Let's not beat about the ___; tell me what you really think."
    },
    options: ['street', 'bush', 'tree', 'corner'],
    answer: 1
  },
  {
    id: 'v-c1-5',
    category: 'vocabulary',
    level: 'C1',
    prompt: {
      uk: 'Оберіть правильний варіант: His ___ remarks about her work were clearly intended to hurt her feelings.',
      en: 'His ___ remarks about her work were clearly intended to hurt her feelings.'
    },
    options: ['lenient', 'candid', 'pensive', 'scathing'],
    answer: 3
  },
  {
    id: 'v-c1-6',
    category: 'vocabulary',
    level: 'C1',
    prompt: {
      uk: 'Оберіть правильний варіант: The politician\'s speech was full of ___, promising everything yet committing to nothing.',
      en: "The politician's speech was full of ___, promising everything yet committing to nothing."
    },
    options: ['equivocation', 'exaltation', 'exasperation', 'exoneration'],
    answer: 0
  },

  // ===================== READING =====================
  // A1
  {
    id: 'r-a1-1',
    category: 'reading',
    level: 'A1',
    passage: 'Hello! My name is Tom. I am 12 years old. I live in Kyiv with my mother, my father and my dog. I like football.',
    prompt: {
      uk: 'Хто живе разом із Томом?',
      en: 'Who does Tom live with?'
    },
    options: ['His friends', 'His sister and his cat', 'His grandmother', 'His parents and his dog'],
    answer: 3
  },
  {
    id: 'r-a1-2',
    category: 'reading',
    level: 'A1',
    passage: 'Sunny Bakery. Open: Monday to Saturday, 8 a.m. to 6 p.m. Closed on Sunday.',
    prompt: {
      uk: 'Коли пекарня зачинена?',
      en: 'When is the bakery closed?'
    },
    options: ['On Saturday', 'On Sunday', 'On Friday', 'On Monday morning'],
    answer: 1
  },
  {
    id: 'r-a1-3',
    category: 'reading',
    level: 'A1',
    passage: 'Hi Anna, I am at the park with Lisa. We are eating ice cream. Come and join us! See you soon, Kate.',
    prompt: {
      uk: 'Де зараз Кейт?',
      en: 'Where is Kate?'
    },
    options: ['In the park', 'At home', 'In a cafe', 'At school'],
    answer: 0
  },
  {
    id: 'r-a1-4',
    category: 'reading',
    level: 'A1',
    passage: 'Emma has a small cat called Milo. Milo likes sleeping on the sofa, but he plays in the garden every afternoon.',
    prompt: {
      uk: 'Де Міло спить?',
      en: 'Where does Milo sleep?'
    },
    options: ['On the sofa', 'In the garden', 'In the kitchen', 'Under the table'],
    answer: 0
  },
  {
    id: 'r-a1-5',
    category: 'reading',
    level: 'A1',
    passage: 'Leo goes to football practice on Tuesday and Thursday. His practice starts at five o’clock, so he leaves home at half past four.',
    prompt: {
      uk: 'О котрій Лео виходить з дому?',
      en: 'What time does Leo leave home?'
    },
    options: ['At four o’clock', 'At half past four', 'At five o’clock', 'At half past five'],
    answer: 1
  },
  {
    id: 'r-a1-6',
    category: 'reading',
    level: 'A1',
    passage: 'The Green Street shop sells fruit and bread. It opens at nine in the morning and closes at six in the evening.',
    prompt: {
      uk: 'Що продає магазин на Грін-стріт?',
      en: 'What does the Green Street shop sell?'
    },
    options: ['Books and toys', 'Fruit and bread', 'Clothes and shoes', 'Coffee and cakes'],
    answer: 1
  },
  // A2
  {
    id: 'r-a2-1',
    category: 'reading',
    level: 'A2',
    passage: 'Dear Ben, Last weekend we visited my grandparents in the countryside. The weather was great, so we had lunch in the garden. In the afternoon, my brother and I rode our bikes to a small lake. I hope you can come with us next time! Love, Sara',
    prompt: {
      uk: 'Що Сара робила вдень?',
      en: 'What did Sara do in the afternoon?'
    },
    options: ['She rode a bike to a lake', 'She had lunch in the garden', 'She stayed at home', 'She visited a museum'],
    answer: 0
  },
  {
    id: 'r-a2-2',
    category: 'reading',
    level: 'A2',
    passage: 'Notice: The school library will be closed on Friday because of repair work. Students can return their books on Monday. The library will open at 8:00 a.m. on Monday.',
    prompt: {
      uk: 'Чому бібліотека зачинена в п\'ятницю?',
      en: 'Why is the library closed on Friday?'
    },
    options: ['There is a holiday', 'The librarian is ill', 'It is being repaired', 'Students are taking a test'],
    answer: 2
  },
  {
    id: 'r-a2-3',
    category: 'reading',
    level: 'A2',
    passage: 'Cafe Luna is a small cafe near the central station. It sells fresh sandwiches and cakes. Prices are cheap, but it is often very busy at lunchtime, so you may need to wait for a table.',
    prompt: {
      uk: 'Яка проблема є в кафе Luna?',
      en: 'What is the problem with Cafe Luna?'
    },
    options: ['The food is expensive', 'It can be crowded at lunchtime', 'It is far from the station', 'It does not sell cakes'],
    answer: 1
  },
  {
    id: 'r-a2-4',
    category: 'reading',
    level: 'A2',
    passage: 'The number 8 bus leaves the station every thirty minutes. On Sundays, the first bus leaves at 9 a.m. and the last one leaves at 6 p.m.',
    prompt: {
      uk: 'Як часто автобус № 8 відправляється зі станції?',
      en: 'How often does the number 8 bus leave the station?'
    },
    options: ['Every fifteen minutes', 'Every thirty minutes', 'Every hour', 'Twice a day'],
    answer: 1
  },
  {
    id: 'r-a2-5',
    category: 'reading',
    level: 'A2',
    passage: 'Hi Ella, I can meet you after work on Wednesday, but I need to be home by seven. Let’s have an early dinner near the station. Sam',
    prompt: {
      uk: 'До котрої години Сем має бути вдома?',
      en: 'By what time does Sam need to be home?'
    },
    options: ['By six', 'By seven', 'By eight', 'By nine'],
    answer: 1
  },
  {
    id: 'r-a2-6',
    category: 'reading',
    level: 'A2',
    passage: 'The town museum is free for children under twelve. It is open from Tuesday to Sunday, but it closes early at three o’clock on Sundays.',
    prompt: {
      uk: 'Коли музей зачиняється раніше?',
      en: 'When does the museum close early?'
    },
    options: ['On Tuesday', 'On Friday', 'On Saturday', 'On Sunday'],
    answer: 3
  },
  // B1
  {
    id: 'r-b1-1',
    category: 'reading',
    level: 'B1',
    passage: 'More and more people in big cities are choosing to cycle to work. Cycling is cheaper than driving, and it keeps you fit. However, many cyclists say the roads are still dangerous because there are not enough bike lanes. City councils are being asked to build more of them.',
    prompt: {
      uk: 'Яка основна думка тексту?',
      en: 'What is the main idea of the text?'
    },
    options: [
      'Driving is better than cycling',
      'Cycling is too expensive',
      'All cities already have enough bike lanes',
      'Cycling to work is popular but needs better infrastructure'
    ],
    answer: 3
  },
  {
    id: 'r-b1-2',
    category: 'reading',
    level: 'B1',
    passage: "Hi Mark, I'm sorry, but I can't come to your birthday party on Saturday. I've got to work an extra shift because a colleague is ill. How about meeting for dinner next week instead? I'll treat you. Best, Paul",
    prompt: {
      uk: 'Чому Пол не може прийти на вечірку?',
      en: "Why can't Paul come to the party?"
    },
    options: ['He is ill', 'He is on holiday', 'He has to work', 'He has another party'],
    answer: 2
  },
  {
    id: 'r-b1-3',
    category: 'reading',
    level: 'B1',
    passage: 'We stayed in this hotel for three nights. The room was clean and the staff were very friendly, but the breakfast was disappointing and the walls were so thin that we could hear our neighbours all night. I would stay again only if the price were lower.',
    prompt: {
      uk: 'Що автор думає про готель?',
      en: 'What does the writer think about the hotel?'
    },
    options: [
      'It has good points but also some problems',
      'It was perfect in every way',
      'It was dirty and unfriendly',
      'It was too expensive and the staff were rude'
    ],
    answer: 0
  },
  {
    id: 'r-b1-4',
    category: 'reading',
    level: 'B1',
    passage: 'A local group has turned an empty piece of land into a community garden. Neighbours grow vegetables there and share the work. The organisers say the garden has also helped people who had never spoken before get to know one another.',
    prompt: {
      uk: 'Який додатковий результат мав громадський сад?',
      en: 'What additional result has the community garden had?'
    },
    options: [
      'It has brought neighbours together',
      'It has replaced the local market',
      'It has created a new car park',
      'It has reduced the price of vegetables in shops'
    ],
    answer: 0
  },
  {
    id: 'r-b1-5',
    category: 'reading',
    level: 'B1',
    passage: 'The language centre has added an evening class for people who work during the day. The course meets twice a week, and students can borrow a tablet if they need one for online exercises.',
    prompt: {
      uk: 'Для кого передусім створили вечірню групу?',
      en: 'Who is the evening class mainly intended for?'
    },
    options: [
      'People who cannot attend during the day',
      'Students who already own several tablets',
      'Teachers who want to work fewer hours',
      'Visitors staying in the city for a week'
    ],
    answer: 0
  },
  {
    id: 'r-b1-6',
    category: 'reading',
    level: 'B1',
    passage: 'The first community repair event attracted more people than expected. Volunteers fixed lamps, bicycles and small kitchen appliances, while visitors learned basic repair skills. The organisers plan to hold another event next month.',
    prompt: {
      uk: 'Що організатори планують зробити далі?',
      en: 'What do the organisers plan to do next?'
    },
    options: [
      'Open a shop selling new appliances',
      'Hold another repair event',
      'Stop accepting bicycles',
      'Charge visitors for every repair'
    ],
    answer: 1
  },
  // B2
  {
    id: 'r-b2-1',
    category: 'reading',
    level: 'B2',
    passage: "When Clara first opened her bakery, she worked eighteen hours a day, convinced that no one else could maintain her standards. By the second year, exhaustion had taken its toll, and she reluctantly hired two assistants. To her surprise, the quality of her bread actually improved, as she finally had time to experiment with new recipes.",
    prompt: {
      uk: 'Що текст говорить про рішення Клари найняти помічників?',
      en: "What does the passage suggest about Clara's decision to hire assistants?"
    },
    options: [
      'She should have opened a bigger bakery',
      'Sharing the work helped her improve her business',
      'It made her bread worse',
      'She enjoyed working eighteen hours a day'
    ],
    answer: 1
  },
  {
    id: 'r-b2-2',
    category: 'reading',
    level: 'B2',
    passage: "Are you tired of the same old gym routine? At FlexZone, our classes combine dance, strength and meditation to keep you motivated. Book a free trial session this month - you've nothing to lose, and a healthier you to gain!",
    prompt: {
      uk: 'Яка головна мета тексту?',
      en: 'What is the main purpose of the text?'
    },
    options: [
      'To explain how to meditate',
      'To warn people about unhealthy habits',
      'To report on a new law',
      'To persuade people to try a fitness centre'
    ],
    answer: 3
  },
  {
    id: 'r-b2-3',
    category: 'reading',
    level: 'B2',
    passage: 'Although electric cars are often described as environmentally friendly, critics point out that producing their batteries requires large amounts of energy and rare minerals. Supporters respond that, over a lifetime of use, electric vehicles still produce far fewer emissions than petrol cars.',
    prompt: {
      uk: 'Який аргумент наводять прихильники електромобілів?',
      en: 'What do supporters of electric cars argue?'
    },
    options: [
      'Batteries need no rare minerals',
      'Electric cars cost less than petrol cars to buy',
      'Over time they cause much less pollution than petrol cars',
      'Petrol cars are better for the environment'
    ],
    answer: 2
  },
  {
    id: 'r-b2-4',
    category: 'reading',
    level: 'B2',
    passage: 'After introducing flexible start times, the firm noticed that employees were arriving at different hours but still meeting their deadlines. A staff survey also reported lower stress levels. Managers are keeping the policy for another six months before deciding whether to make it permanent.',
    prompt: {
      uk: 'Чому керівники поки не зробили гнучкий графік постійним?',
      en: 'Why have managers not yet made flexible hours permanent?'
    },
    options: [
      'They want to evaluate the policy for longer',
      'Employees have missed too many deadlines',
      'The staff survey showed higher stress',
      'The firm plans to reduce its workforce'
    ],
    answer: 0
  },
  {
    id: 'r-b2-5',
    category: 'reading',
    level: 'B2',
    passage: 'The library extended its opening hours during exam season. Although visitor numbers rose, the busiest periods shifted later into the evening. Staff now recommend adding quiet study space rather than simply extending the hours further.',
    prompt: {
      uk: 'Що працівники бібліотеки рекомендують?',
      en: 'What do the library staff recommend?'
    },
    options: [
      'Closing earlier during exam season',
      'Providing more quiet study space',
      'Moving all exams to the library',
      'Reducing the number of evening visitors'
    ],
    answer: 1
  },
  {
    id: 'r-b2-6',
    category: 'reading',
    level: 'B2',
    passage: 'The city’s new bike-share scheme was slow to attract users at first. Once the council added stations near the university and railway terminal, weekly journeys more than doubled. Officials say the locations, rather than a lower price, made the scheme more useful.',
    prompt: {
      uk: 'Що найбільше допомогло збільшити кількість поїздок?',
      en: 'What contributed most to the increase in journeys?'
    },
    options: [
      'Lowering the membership price',
      'Adding stations in convenient locations',
      'Extending the railway line',
      'Offering free bicycles to students'
    ],
    answer: 1
  },
  // C1
  {
    id: 'r-c1-1',
    category: 'reading',
    level: 'C1',
    passage: "The memo, circulated at 5 p.m. on Friday, announced that 'a number of roles' would be 'realigned' following the merger. Nobody in the department was named, and a meeting was scheduled for 8 a.m. on Monday. By Saturday morning, several employees had already updated their CVs.",
    prompt: {
      uk: 'Який висновок можна зробити з тексту?',
      en: 'What can be inferred from the passage?'
    },
    options: [
      'Employees feared they might lose their jobs',
      'The merger had been cancelled',
      'Employees welcomed the changes',
      'The meeting was moved to Friday'
    ],
    answer: 0
  },
  {
    id: 'r-c1-2',
    category: 'reading',
    level: 'C1',
    passage: "Dr Hale's study, which tracked 2,000 participants over a decade, found that those who regularly read fiction scored higher on tests of empathy. Hale cautions, however, that the correlation may reflect the fact that empathetic people are simply more drawn to novels, rather than novels making people more empathetic.",
    prompt: {
      uk: 'Яке ставлення доктора Гейл до результатів дослідження?',
      en: "What is Dr Hale's attitude towards the findings?"
    },
    options: [
      'Confident that fiction causes empathy',
      'Careful about drawing conclusions about cause and effect',
      'Dismissive of the whole study',
      'Surprised by the results'
    ],
    answer: 1
  },
  {
    id: 'r-c1-3',
    category: 'reading',
    level: 'C1',
    passage: "The film's director has insisted that the ending is 'deliberately open', yet reviewers have almost unanimously interpreted it as bleak. Admittedly, the final shot - an empty chair in a darkened room - leaves little room for optimism.",
    prompt: {
      uk: 'Що автор натякає щодо слів режисера?',
      en: "What does the writer imply about the director's claim?"
    },
    options: [
      'It is supported by the final shot',
      'It has been universally praised',
      "It is irrelevant to the film's meaning",
      'It is not entirely convincing, given the final scene'
    ],
    answer: 3
  },
  // C1 — питання підвищеної складності
  {
    id: 'r-c1-4',
    category: 'reading',
    level: 'C1',
    passage: 'Our esteemed council, having spent eight months and a small fortune deliberating over the colour of the new bus shelters, has at last announced a decision: they will be grey. One can only marvel at such decisive leadership.',
    prompt: {
      uk: 'Який тон тексту?',
      en: 'What is the tone of the passage?'
    },
    options: ['Admiring', 'Neutral and informative', 'Ironic and critical', 'Nostalgic'],
    answer: 2
  },
  {
    id: 'r-c1-5',
    category: 'reading',
    level: 'C1',
    passage: "'I'm sure the report is fine,' said Helen, handing it back without opening it. 'You're always so thorough. I'm certain someone will read it carefully eventually.' She smiled and turned back to her screen.",
    prompt: {
      uk: 'Що можна сказати про поведінку Гелен?',
      en: "What does Helen's behaviour suggest?"
    },
    options: [
      'She has little interest in the report and is subtly dismissive',
      'She has carefully checked every page',
      'She is angry because the report contains errors',
      'She is eager to discuss the report'
    ],
    answer: 0
  },
  {
    id: 'r-c1-6',
    category: 'reading',
    level: 'C1',
    passage: 'Far from being the austere recluse of popular legend, the poet emerges from her letters as a woman of considerable wit, one who cultivated solitude not out of misanthropy but as a deliberate condition for her work.',
    prompt: {
      uk: 'Чому, за текстом, поетеса обрала самотність?',
      en: 'According to the passage, why did the poet choose solitude?'
    },
    options: [
      'She disliked other people',
      'To create favourable conditions for her writing',
      'Because of illness',
      'She was forced to by her family'
    ],
    answer: 1
  }
];

export default questions;
