import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import Home from "@/pages/home";
import NotFound from "@/pages/not-found";
import ProjectBeyondGravity from "@/pages/project-beyond-gravity";
import BoardPage from "@/pages/board-page";
import Forms from "@/pages/forms";
import { JiraDataProvider } from "./contexts/jira-data";

function Router() {
  return (
    <Switch>
      <Route path="/">
        <Redirect to="/space/marketing" />
      </Route>
      <Route path="/space/:spaceId/board/:boardId">
        {(params) => <BoardPage />}
      </Route>
      <Route path="/space/:spaceId">
        {(params) => <ProjectBeyondGravity spaceId={params.spaceId} />}
      </Route>
      <Route path="/project/beyond-gravity">
        <Redirect to="/space/marketing" />
      </Route>
      <Route path="/forms" component={Forms} />
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <JiraDataProvider>
        <Router />
      </JiraDataProvider>
    </QueryClientProvider>
  );
}
