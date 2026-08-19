import { Component, Input, OnChanges, signal, SimpleChanges } from '@angular/core';
import { CalendarDay } from '../../../models/calendar-day.model';
import { DateService } from '../../../services/date-service/date-service';
import { CalendarEventService } from '../../../services/calendar-event-service/calendar-event-service';
import { CalendarEventCategoryService } from '../../../services/calendar-event-category-service/calendar-event-category-service';
import { CalendarEventObjectiveService } from '../../../services/calendar-event-objective-service/calendar-event-objective-service';
import { firstValueFrom } from 'rxjs';
import { CalendarEvent, CalendarEventCategory, CalendarEventObjective } from '../../../models/calendar-event.model';
import DataSource from '../../../enums/DataSource';

@Component({
  standalone: false,
  selector: 'app-calendar-day-cell',
  templateUrl: './calendar-day-cell.html',
  styleUrl: './calendar-day-cell.less',
})
export class CalendarDayCell  implements OnChanges {
  @Input() dayData: CalendarDay | null = null;
  @Input() currentDate: Date | null = null;
  todaysEvents: CalendarEvent[] = [];


  public eventObjectiveDots = signal<Array<EventObjectiveDot>>([]);
  constructor (
    private dateService: DateService,
    private calendarEventService: CalendarEventService,
    private calendarEventCategoryService: CalendarEventCategoryService,
    private calendarEventObjectiveService: CalendarEventObjectiveService
  ) {
    this.calendarEventService.currentMonthEvents$.subscribe(async () => {
      this.todaysEvents = this.calendarEventService.getEventsForDay(this.dayData?.date || new Date());
      await this.setEventObjectiveDots();
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['dayData']) { this.setEventObjectiveDots(); }
  }

  public onClick(): void {
    if (this.dayData !== null) { this.dateService.setDate(this.dayData?.date); }
  }

  public isDayHighlighted(): boolean {
    return this.isCurrentDay();
  }

  private isCurrentDay = (() => 
    this.dayData?.date.getDate() === this.currentDate?.getDate()
    && this.dayData?.date.getMonth() === this.currentDate?.getMonth()
    && this.dayData?.date.getFullYear() === this.currentDate?.getFullYear());

  private async setEventObjectiveDots(): Promise<void> {
    const categoryIds: Array<number> = this.todaysEvents.map(event => event.categoryId);
    const categories: Array<CalendarEventCategory> = 
      await firstValueFrom(this.calendarEventCategoryService.getCategoriesByIds(categoryIds, DataSource.Cache));
  
    const objectiveIds: Array<number> = categories.map(category => category.objectiveId);
    const objectives: Array<CalendarEventObjective> = await firstValueFrom(this.calendarEventObjectiveService.getObjectivesById(objectiveIds))
    const newEventObjectiveDots: Array<EventObjectiveDot> = objectives
    .reduce<Array<EventObjectiveDot>>( (acc: Array<EventObjectiveDot>, objective) => {  
      const existingDot = acc.find(dot => dot.objectiveId === objective.id);
      existingDot?
        existingDot.eventCount++
        : acc.push({
          eventCount: 1,
          objectiveColor: objective ? objective.color : '#000000',
          objectiveName: objective ? objective.name : 'Unknown',
          objectiveId: objective ? objective.id : -1
        });
      

      return acc;
    }, []);
    console.log("Event Objective Dots", newEventObjectiveDots);
    this.eventObjectiveDots.set(newEventObjectiveDots);
  }
}

interface EventObjectiveDot {
  eventCount: number;
  objectiveColor: string;
  objectiveName: string;
  objectiveId: number;
}
