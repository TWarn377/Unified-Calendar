import { Injectable } from '@angular/core';
import { CalendarEventObjective } from '../../models/calendar-event.model';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs/internal/BehaviorSubject';
import { Observable } from 'rxjs/internal/Observable';
import ServiceDataSource from '../../enums/DataSource';
import { tap } from 'rxjs/internal/operators/tap';

@Injectable({
  providedIn: 'root'
})
export class CalendarEventObjectiveService {
  constructor(private http: HttpClient) {}

  /**
   * Cached CalendarEventObjective objects.
   * This is an Array since the number of objectives is expected to be < 10.
   */
  private objectives$: BehaviorSubject<Array<CalendarEventObjective>> = new BehaviorSubject<Array<CalendarEventObjective>>([]);

  /**
   * The currently selected Objective.
   * If null, then all Objectives are selected.
   */
  public selectedObjective: BehaviorSubject<CalendarEventObjective | null> = new BehaviorSubject<CalendarEventObjective | null>(null);

  // #region Get Methods
  
  /**
   * Get all the objectives.
   * @param isToFetchFromServer Override cache retrieval and update cache
   * @returns Returns an array of all accessible CalendarEventObjective objects
   */
  public getAllObjectives(source: ServiceDataSource = ServiceDataSource.Cache): Observable<Array<CalendarEventObjective>> {
    switch (source) {
      case ServiceDataSource.Server:
        return this.fetchAllObjectives();
      case ServiceDataSource.Cache:
      default:
        return new Observable<Array<CalendarEventObjective>>((subscriber) => {
          subscriber.next(this.objectives$.getValue());
          subscriber.complete();
        });
    }
  }

  /**
   * Gets an Objective by it's ID.
   * Utilizes the local cache first, unless isToFetchFromServer is true.
   * @param objectiveId The ID of the objective to retrieve
   * @param isToFetchFromServer Override cache retrieval and update cache
   * @returns The CalendarEventObjective object if accessible, otherwise null
   */
  public getObjectiveById(objectiveId: number, source: ServiceDataSource = ServiceDataSource.Cache): Observable<CalendarEventObjective | null> { 
    switch (source) {
      case ServiceDataSource.Server:
        return this.fetchObjectiveById(objectiveId);
      case ServiceDataSource.Cache:
      default:
        return new Observable<CalendarEventObjective | null>((subscriber) => {
          subscriber.next(this.objectives$.getValue().find(obj => obj.id === objectiveId) || null);
          subscriber.complete();
        });
    }
  }

  /**
   * Gets Objective by their IDs.
   * Utilizes the local cache first, unless isToFetchFromServer is true.
   * @param objectiveIds The IDs of the objectives to retrieve
   * @param isToFetchFromServer Override cache retrieval and update cache
   * @returns The CalendarEventObjective object if accessible, otherwise null
   */
  public getObjectivesById(objectiveIds: Array<number>, source: ServiceDataSource = ServiceDataSource.Cache): Observable<CalendarEventObjective[]> { 
    switch (source) {
      case ServiceDataSource.Server:
        return this.fetchObjectivesByIds(objectiveIds);
      case ServiceDataSource.Cache:
      default:
        return new Observable<CalendarEventObjective[]>((subscriber) => {
          subscriber.next(this.objectives$.getValue().filter(objective => objectiveIds.includes(objective.id)));
          subscriber.complete();
        });
    }
  }

  // @endregion Get Methods


  // #region Fetch Methods

  /**
   * Fetches the objective by ID from the server
   * @param objectiveId - The ID of the objective to fetch
   * @return The CalendarEventObjective object if found, otherwise null
   */
  private fetchObjectiveById(objectiveId:number): Observable<CalendarEventObjective | null> {
    return this.http.get<CalendarEventObjective>(`/api/objective/${objectiveId}`).pipe(
      tap((objective: CalendarEventObjective) => { this.updateLocalObjectives([objective]); })
    );
  }

  private fetchObjectivesByIds(objectiveIds: Array<number>): Observable<Array<CalendarEventObjective>> {
    return this.http.get<Array<CalendarEventObjective>>(`api/objective?ids=${objectiveIds.join(',')}`).pipe(
      tap((objectives: Array<CalendarEventObjective>) => { this.updateLocalObjectives(objectives) })
    );
  }

  /**
   * Fetches all objectives from the server
   * @returns An array of all accessible CalendarEventObjectives
   */
  private fetchAllObjectives(): Observable<Array<CalendarEventObjective>> {
    return this.http.get<Array<CalendarEventObjective>>(`/api/objective`).pipe(
      tap((data: Array<CalendarEventObjective>) => { this.updateLocalObjectives(data); })
    );
  }

  // #endregion Fetch Methods 

  // #region Update Methods

  /**
   * Updates a objective on the server and updates the local cache if successful.
   * @param objectiveToUpdate The Objective to update
   * @returns The updated objective if the update was successful, otherwise null
   */
  private updateObjective(objective: CalendarEventObjective): Observable<CalendarEventObjective | null> {
    return this.http.put<CalendarEventObjective>(`/api/objective/${objective.id}`, objective).pipe(
      tap((data: CalendarEventObjective) => { this.updateLocalObjectives([data]); })
    );
  }

  // #endregion Update Methods

  // #region Delete Methods

  /**
   * Deletes an objective from the server and updates the local cache if successful
   * @param objectiveId The ID of the objective to delete
   * @returns A boolean indicating whether the deletion was a success
   */
  private deleteObjective(objectiveId: number): Observable<boolean> {
    return this.http.delete(`/api/objective/${objectiveId}`).pipe(
      tap((data: any) => { this.updateLocalObjectives(undefined, [objectiveId]); })
    );
  }

  // #endregion Delete Methods

  // #region Helper Methods

  /**
   * Updates the local cache of objectives
   * @param objectivesToAdd The objectives to add to the local cache by ID
   * @param objectivesToRemove The objectives to remove from the local cache by ID
   */
  private updateLocalObjectives(objectivesToAdd?: Array<CalendarEventObjective>, objectivesToRemove?: Array<number>): void {
    const hasObjectivesToAdd: boolean = Boolean(objectivesToAdd && objectivesToAdd.length > 0);
    const hasObjectivesToRemove: boolean = Boolean(objectivesToRemove && objectivesToRemove.length > 0);

    // Base Case - if no local Objectives, we can only add
    if (hasObjectivesToAdd && !this.objectives$?.value) {
      this.objectives$.next([...(objectivesToAdd!)]);
      return;
    }

    if (hasObjectivesToAdd || hasObjectivesToRemove) {
      this.objectives$.next(this.objectives$.value.reduce((acc, curObjective) => {
        
        const removedObjectiveIndex: number = objectivesToRemove?.findIndex(objId => objId === curObjective.id) ?? -1;
        const updatedObjectiveIndex: number = objectivesToAdd?.findIndex(obj => obj.id === curObjective.id) ?? -1;
        
        if (hasObjectivesToRemove && 
            removedObjectiveIndex !== -1 &&
            updatedObjectiveIndex === -1) {
            return acc;
        }

        if (updatedObjectiveIndex !== -1) {
          acc.push(objectivesToAdd![updatedObjectiveIndex]);
          objectivesToAdd!.splice(updatedObjectiveIndex, 1);
        } else {
          acc.push(curObjective);
        }

        return acc;
      }, [] as Array<CalendarEventObjective>));
    }
  }

  // #endregion Helper Methods
}