import { getQuizData } from "./getQuizData";

const question = {
  category: "General Knowledge",
  type: "multiple",
  difficulty: "easy",
  question: "What is 2 + 2?",
  correct_answer: "4",
  incorrect_answers: ["3", "5", "6"],
};

describe("getQuizData", () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it("returns questions with all answer options", async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ response_code: 0, results: [question] }),
    });

    const result = await getQuizData(9, "easy");

    expect(result).toHaveLength(1);
    expect(result[0].answers).toHaveLength(4);
    expect(result[0].answers).toEqual(
      expect.arrayContaining(["3", "4", "5", "6"])
    );
    expect(result[0].correct_answer).toBe("4");
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("category=9")
    );
  });

  it("reports unsuccessful HTTP responses", async () => {
    global.fetch.mockResolvedValue({ ok: false, status: 503 });

    await expect(getQuizData(9, "easy")).rejects.toThrow(
      "Quiz request failed with status 503"
    );
  });

  it("reports unavailable question sets", async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ response_code: 1, results: [] }),
    });

    await expect(getQuizData(9, "easy")).rejects.toThrow(
      "Quiz API returned response code 1"
    );
  });
});
