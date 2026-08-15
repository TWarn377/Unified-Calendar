import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { Component } from '@angular/core';
import { CalendarEvent, CalendarEventCategory, CalendarEventObjective } from '../models/calendar-event.model';
import { CalendarEventCategoryService } from '../services/calendar-event-category-service/calendar-event-category-service';
import { CalendarEventObjectiveService } from '../services/calendar-event-objective-service/calendar-event-objective-service';
import ServiceDataSource from '../enums/DataSource';


@Component({
  selector: 'app-add-event',
  templateUrl: './add-event.html',
  styleUrl: './add-event.less',
  standalone: false
})
export class AddEvent {
  newEvent: CalendarEvent = {
    id: -1,
    title: '',
    categoryId: -1,
    isImportant: false,
    location: undefined,
    url: undefined,
    details: '',
    startDate: new Date(),
    endDate: new Date(),
  };

  eventForm: FormGroup | undefined = undefined; 
  objectives: Array<CalendarEventObjective> = [];
  categories: Array<CalendarEventCategory> = [];

  constructor(private fb: FormBuilder,
    private calendarEventObjectiveService: CalendarEventObjectiveService,
    private calendarEventCategoryService: CalendarEventCategoryService
  ) {
    this.eventForm = this.fb.group({
      title: ['', Validators.required],
      objective: ['', Validators.required],
      category: ['',  Validators.required],
      isImportant: ['', Validators.required],
      location: [''],
      url: [''],
      details: ['', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
    });
  } 
  
  ngOnInit() {
    this.calendarEventObjectiveService.selectedObjective.subscribe((objective) => {
      objective ? this.calendarEventCategoryService.getCategoriesByObjectiveId(objective.id, ServiceDataSource.Server).subscribe(
        (categories: Array<CalendarEventCategory> | null) => { this.categories = categories || []; })
      : this.calendarEventCategoryService.getAllCategories(ServiceDataSource.Server).subscribe(
        (categories: Array<CalendarEventCategory> | null) => { this.categories = categories || []; });
    });
  }
}
