import EventBooking from "./EventBooking";
import "./App.css";
import { Toaster } from "sonner";

function App() {
  return (
    <>
      <Toaster position="top-right" richColors />
      <EventBooking />
    </>
  );
}

export default App;
