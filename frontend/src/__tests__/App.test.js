import React from "react";
import '@testing-library/jest-dom'; 
import { render, screen } from "@testing-library/react";
import App from "../App";

// Mock the page component
jest.mock("../pages/LoginPage", () => () => (
  <div>Login Page</div>
));

test("renders login page on root route", () => {
  render(<App />);

  expect(screen.getByText("Login Page")).toBeInTheDocument();
});