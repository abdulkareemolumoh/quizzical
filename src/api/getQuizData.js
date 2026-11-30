export async function getQuizData(category, difficulty) {
  const params = new URLSearchParams({
    amount: "5",
    category: String(category),
    difficulty,
  });
  const url = `https://opentdb.com/api.php?${params.toString()}`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Quiz request failed with status ${res.status}`);
  }

  const data = await res.json();
  if (data.response_code !== 0) {
    throw new Error(`Quiz API returned response code ${data.response_code}`);
  }
  if (!Array.isArray(data.results)) {
    throw new Error("Quiz API returned an invalid question list");
  }

  function getRandomizedAnswers(items) {
    const answers = [...items.incorrect_answers, items.correct_answer];
    for (let index = answers.length - 1; index > 0; index -= 1) {
      const randomIndex = Math.floor(Math.random() * (index + 1));
      [answers[index], answers[randomIndex]] = [
        answers[randomIndex],
        answers[index],
      ];
    }
    return answers;
  }

  return data.results.map((question) => ({
    ...question,
    answers: getRandomizedAnswers(question),
  }));
}
