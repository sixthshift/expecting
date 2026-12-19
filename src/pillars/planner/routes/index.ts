import { shopping } from "../features/lists/routes/shopping";
import { weeks } from "../features/weeks/routes/weeks";
import { appointments } from "./appointments";
import { planner } from "./planner";
import { plannerIndex } from "./plannerIndex";
import { questions } from "./questions";
import { todo } from "./todo";

/** The Planner's addresses: the overview, To do, the shopping, the appointments, the questions, and the chart across the weeks. */
export const plannerRoutes = planner.addChildren([plannerIndex, todo, shopping, appointments, questions, weeks]);
