import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/home";
import Buses from "@/pages/buses";
import Hotels from "@/pages/hotels";
import BookBus from "@/pages/book-bus";
import BookHotel from "@/pages/book-hotel";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/buses" component={Buses} />
      <Route path="/hotels" component={Hotels} />
      <Route path="/book-bus/:id" component={BookBus} />
      <Route path="/book-hotel/:id" component={BookHotel} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
