import type MutableModel from "./BaseModels/mutable-model.model.ts";
import type Category from "./category.model.ts";

export default interface Event extends MutableModel {
    title: string;
    categoryIds: number[];
    categories?: Category[];
    startDate: Date;
    endDate: Date;
    location?: string;
    description?: string;
    source: 'Internal';
}
