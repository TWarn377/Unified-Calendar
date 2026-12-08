import type MutableModel from "./BaseModels/mutable-model.model.ts";

export default interface Objective extends MutableModel {
    description?: string;
    color: string;
}
