import type MutableModel from "./BaseModels/mutable-model.model.ts";
import type Objective from "./objective.model.ts";

export default interface Category extends MutableModel {
    description?: string;
    color: string;
    objectiveId: number;
    objective?: Objective;
}
