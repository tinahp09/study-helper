import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { HomePage } from "./components/HomePage";
import { ResultsPage } from "./components/ResultsPage";
import { HistoryPage } from "./components/HistoryPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: HomePage },
      { path: "results", Component: ResultsPage },
      { path: "history", Component: HistoryPage },
    ],
  },
]);
