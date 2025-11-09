// This file is deprecated. Please use task.handler.ts and task.routes.ts instead.
// Re-exporting for backward compatibility
export { taskController } from "./task.routes";
export {
  createTaskHandler,
  getTaskByIdHandler,
  getTasksByUserIdHandler,
  updateTaskHandler,
  deleteTaskHandler,
} from "./task.handler";
