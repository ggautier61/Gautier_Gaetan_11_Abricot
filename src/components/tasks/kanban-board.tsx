import { STATUS_CONFIG, STATUS_ORDER, type Task } from "@/lib/tasks";
import { StatusBadge, TaskMeta, TaskTitle, ViewTaskButton } from "./task-parts";

/** Vue « Kanban » : une colonne par statut. */
export default function KanbanBoard({ tasks }: { tasks: Task[] }) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {STATUS_ORDER.map((status) => {
        const columnTasks = tasks.filter((task) => task.status === status);
        return (
          <section
            key={status}
            className="rounded-[10px] border border-grey-200 bg-white px-6 py-10"
          >
            <h2 className="mb-6 flex items-center gap-2 text-lg">
              {STATUS_CONFIG[status].columnTitle}
              <span className="inline-flex h-[25px] min-w-[38px] items-center justify-center rounded-full bg-grey-200 px-3 text-xs text-grey-600">
                {columnTasks.length}
              </span>
            </h2>

            <ul className="flex flex-col gap-4">
              {columnTasks.map((task) => (
                <li
                  key={task.id}
                  className="rounded-[10px] border border-grey-200 px-4 py-6 md:px-10"
                >
                  <div className="mb-2 flex items-start justify-between gap-3">
                    <TaskTitle>{task.title}</TaskTitle>
                    <StatusBadge status={task.status} />
                  </div>
                  <p className="mb-6 text-xs text-grey-600">{task.description}</p>
                  <div className="mb-6">
                    <TaskMeta task={task} />
                  </div>
                  <ViewTaskButton task={task} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
