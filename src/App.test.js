import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import HomePage from "./pages/HomePage";

test("shows the quiz landing page and its primary action", () => {
  render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>
  );

  expect(
    screen.getByRole("heading", { name: /good questions\. great brain days\./i })
  ).toBeInTheDocument();
  expect(
    screen.getByRole("link", { name: /explore quizzes/i })
  ).toHaveAttribute("href", "/quiz");
  expect(
    screen.getByRole("link", { name: /general knowledge/i })
  ).toHaveAttribute("href", "/quiz?category=9");
});
