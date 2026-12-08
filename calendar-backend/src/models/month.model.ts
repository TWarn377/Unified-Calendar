import type Week from "./week.model.ts";

export default interface Month {
    index: number;
    year: number;
    weeks: Week[];
}
