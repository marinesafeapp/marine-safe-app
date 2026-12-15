import { initializeApp } from "firebase-admin/app";
import { escalateOverdueTrips } from "./escalateOverdueTrips";

initializeApp();

export { escalateOverdueTrips };
