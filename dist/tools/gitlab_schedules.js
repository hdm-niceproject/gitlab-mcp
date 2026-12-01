import { getClient, formatError } from './shared.js';
const projectIdProp = { type: 'string', description: 'Project ID or full path' };
function ok(payload) {
    return { content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }] };
}
function view(s) {
    return {
        id: s.id,
        description: s.description,
        ref: s.ref,
        cron: s.cron,
        cronTimezone: s.cron_timezone,
        nextRunAt: s.next_run_at,
        active: s.active,
        owner: s.owner?.username,
        lastPipeline: s.last_pipeline ? { id: s.last_pipeline.id, status: s.last_pipeline.status } : null,
    };
}
const scheduleProps = {
    description: { type: 'string', description: 'Name of the schedule' },
    ref: { type: 'string', description: 'Branch or tag the scheduled pipeline runs on' },
    cron: { type: 'string', description: 'Cron expression, e.g. "20 5 * * 1-5" (minute hour day month weekday)' },
    cronTimezone: { type: 'string', description: 'Time zone name, e.g. "Europe/Berlin" (follows summer and winter time); default UTC' },
    active: { type: 'boolean', description: 'false pauses the schedule' },
};
export const gitlab_list_schedules = {
    name: 'gitlab_list_schedules',
    description: 'List the pipeline schedules of a project: id, description, branch, cron, time zone, next run, active, owner, last pipeline. ' +
        'Note: a pipeline started from outside through the API is not a schedule and is not listed.',
    inputSchema: { type: 'object', properties: { projectId: projectIdProp }, required: ['projectId'] },
    handler: async (args) => {
        try {
            const schedules = await getClient().listSchedules(args.projectId);
            return ok({ resultsFound: schedules.length, schedules: schedules.map(view) });
        }
        catch (error) {
            return formatError(error);
        }
    },
};
export const gitlab_create_schedule = {
    name: 'gitlab_create_schedule',
    description: 'Create a pipeline schedule (runs a pipeline on a branch at fixed times). Needs a token with the api scope and Maintainer role. ' +
        'A scheduled pipeline has source "schedule"; jobs with except: [schedules] do not run in it. ' +
        'On a shared test org check first that the time does not overlap another pipeline.',
    inputSchema: {
        type: 'object',
        properties: { projectId: projectIdProp, ...scheduleProps },
        required: ['projectId', 'description', 'ref', 'cron'],
    },
    handler: async (args) => {
        try {
            const created = await getClient().createSchedule(args.projectId, {
                description: args.description,
                ref: args.ref,
                cron: args.cron,
                cron_timezone: args.cronTimezone ?? 'UTC',
                active: args.active ?? true,
            });
            return ok(view(created));
        }
        catch (error) {
            return formatError(error);
        }
    },
};
export const gitlab_update_schedule = {
    name: 'gitlab_update_schedule',
    description: 'Change a pipeline schedule (any of description, branch, cron, time zone; active false pauses it). Needs a token with the api scope.',
    inputSchema: {
        type: 'object',
        properties: { projectId: projectIdProp, scheduleId: { type: 'number', description: 'Schedule ID' }, ...scheduleProps },
        required: ['projectId', 'scheduleId'],
    },
    handler: async (args) => {
        try {
            const body = {};
            if (args.description !== undefined)
                body.description = args.description;
            if (args.ref !== undefined)
                body.ref = args.ref;
            if (args.cron !== undefined)
                body.cron = args.cron;
            if (args.cronTimezone !== undefined)
                body.cron_timezone = args.cronTimezone;
            if (args.active !== undefined)
                body.active = args.active;
            const updated = await getClient().updateSchedule(args.projectId, args.scheduleId, body);
            return ok(view(updated));
        }
        catch (error) {
            return formatError(error);
        }
    },
};
export const gitlab_delete_schedule = {
    name: 'gitlab_delete_schedule',
    description: 'Delete a pipeline schedule. Needs a token with the api scope. Cannot be undone.',
    inputSchema: {
        type: 'object',
        properties: { projectId: projectIdProp, scheduleId: { type: 'number', description: 'Schedule ID' } },
        required: ['projectId', 'scheduleId'],
    },
    handler: async (args) => {
        try {
            await getClient().deleteSchedule(args.projectId, args.scheduleId);
            return ok({ deleted: args.scheduleId });
        }
        catch (error) {
            return formatError(error);
        }
    },
};
//# sourceMappingURL=gitlab_schedules.js.map