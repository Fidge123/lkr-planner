import {
  type CreateAssignmentInput,
  commands,
  type CalendarCellEvent as GeneratedCalendarCellEvent,
  type EmployeeWeekEvents as GeneratedEmployeeWeekEvents,
  type ResolvedProject as GeneratedResolvedProject,
  type MoveAssignmentInput,
  type MoveAssignmentResult,
  type ReorderAssignmentInput,
  type UpdateAssignmentInput,
  type WeekLoadPurpose,
} from "../generated/tauri";
import { callCommand } from "./command-result";

const saveFailedMessage = "Die Änderung konnte nicht gespeichert werden.";
const moveFailedMessage = "Der Einsatz konnte nicht verschoben werden.";

export type CalendarCellEvent = Required<GeneratedCalendarCellEvent>;

export interface EmployeeWeekEvents {
  employeeReference: string;
  events: CalendarCellEvent[];
  error: string | null;
}

/** Without employee references, every employee with a calendar is loaded. */
export async function loadWeekEvents(
  weekStart: string,
  employeeReferences: string[] | null,
  purpose: WeekLoadPurpose,
): Promise<EmployeeWeekEvents[]> {
  const rows = await callCommand(
    commands.loadWeekEvents(weekStart, employeeReferences, purpose),
    "Die Einsätze konnten nicht geladen werden.",
  );
  return rows.map(toEmployeeWeekEvents);
}

function toEmployeeWeekEvents({
  employeeReference,
  events,
  error,
}: GeneratedEmployeeWeekEvents): EmployeeWeekEvents {
  return {
    employeeReference,
    events: events.map(toCalendarCellEvent),
    error: error ?? null,
  };
}

function toCalendarCellEvent(
  event: GeneratedCalendarCellEvent,
): CalendarCellEvent {
  return {
    ...event,
    projectStatus: event.projectStatus ?? null,
    projectCategory: event.projectCategory ?? null,
    startTime: event.startTime ?? null,
    endTime: event.endTime ?? null,
    href: event.href ?? null,
    projectRef: event.projectRef ?? null,
    orderIndex: event.orderIndex ?? null,
  };
}

export type ResolvedProject = Required<GeneratedResolvedProject>;

/** A reference that neither Daylite nor the cache could resolve maps to null. */
export async function resolveWeekProjects(
  projectRefs: string[],
  forceRefresh: boolean,
): Promise<Partial<Record<string, ResolvedProject | null>>> {
  const projects = await callCommand(
    commands.resolveWeekProjects(projectRefs, forceRefresh),
    "Die Projekte konnten nicht geladen werden.",
  );
  return Object.fromEntries(
    Object.entries(projects).map(([ref, project]) => [
      ref,
      project ? { ...project, category: project.category ?? null } : null,
    ]),
  );
}

export function createAssignment(
  input: CreateAssignmentInput,
): Promise<string> {
  return callCommand(commands.createAssignment(input), saveFailedMessage);
}

export function updateAssignment(input: UpdateAssignmentInput): Promise<null> {
  return callCommand(commands.updateAssignment(input), saveFailedMessage);
}

export function moveAssignment(
  input: MoveAssignmentInput,
): Promise<MoveAssignmentResult> {
  return callCommand(commands.moveAssignment(input), moveFailedMessage);
}

export function reorderAssignment(
  input: ReorderAssignmentInput,
): Promise<null> {
  return callCommand(commands.reorderAssignment(input), moveFailedMessage);
}

export function deleteAssignment(
  href: string,
  overrideProtection: boolean,
): Promise<null> {
  return callCommand(
    commands.deleteAssignment(href, overrideProtection),
    "Der Einsatz konnte nicht gelöscht werden.",
  );
}

/** Resolves with nothing; the failures event reports the worker days still failing. */
export function retryAppointmentSync(): Promise<void> {
  return commands.retryDayliteAppointmentSync();
}
