// The rules of the পরীক্ষা: which questions are asked and how the paper is marked

const shuffle = (items, random) => {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
};

// `count` random questions, shared as evenly as possible between the chosen categories
export const pickQuestions = (pool, categories, count, random = Math.random) => {
  const stacks = categories
    .map((category) => shuffle(pool.filter((question) => question.category === category), random))
    .filter((stack) => stack.length > 0);
  const picked = [];
  while (picked.length < count && stacks.some((stack) => stack.length > 0)) {
    for (const stack of shuffle(stacks, random)) {
      if (picked.length < count && stack.length > 0) picked.push(stack.pop());
    }
  }
  return shuffle(picked, random);
};

// `chosen` holds the picked option of each question, by its place in the paper
export const markPaper = (questions, chosen) => {
  const answers = questions.map((question, i) => ({
    question: question.name,
    options: [question.option_a, question.option_b, question.option_c, question.option_d],
    selected: chosen[i] ?? null,
    correct: question.answer,
  }));
  const right = answers.filter((item) => item.selected === item.correct).length;
  const skipped = answers.filter((item) => item.selected === null).length;
  return { answers, total: questions.length, right, wrong: questions.length - right - skipped, skipped };
};
