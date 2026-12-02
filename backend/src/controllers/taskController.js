import Task from '../models/Task.js';

/**
 * Builds a MongoDB sort option object from the query parameter.
 */
const buildSortOption = (sortParam) => {
  switch (sortParam) {
    case 'oldest':
      return { createdAt: 1 };
    case 'dueDate':
      return { dueDate: 1, createdAt: -1 };
    case 'newest':
    default:
      return { createdAt: -1 };
  }
};

/**
 * Verifies that a task exists and belongs to the authenticated user.
 */
const findOwnedTask = async (taskId, userId, res) => {
  const task = await Task.findById(taskId);

  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  if (task.user.toString() !== userId.toString()) {
    res.status(403);
    throw new Error('You do not have permission to access this task');
  }

  return task;
};

/**
 * @desc    Get all tasks for the logged-in user with filters and stats
 * @route   GET /api/tasks
 * @access  Private
 */
export const getTasks = async (req, res, next) => {
  try {
    const { status, priority, search, sort } = req.query;
    const filter = { user: req.user._id };

    if (status && ['pending', 'completed'].includes(status)) {
      filter.status = status;
    }

    if (priority && ['low', 'medium', 'high'].includes(priority)) {
      filter.priority = priority;
    }

    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ title: regex }, { description: regex }];
    }

    const now = new Date();
    const todayDateString = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    const [tasks, allUserTasks] = await Promise.all([
      Task.find(filter).sort(buildSortOption(sort)),
      Task.find({ user: req.user._id }).select('status dueDate'),
    ]);

    const stats = allUserTasks.reduce(
      (acc, item) => {
        acc.total += 1;
        if (item.status === 'completed') {
          acc.completed += 1;
        } else {
          acc.pending += 1;
          if (item.dueDate) {
            const dueDateString = new Date(item.dueDate).toISOString().slice(0, 10);
            if (dueDateString < todayDateString) {
              acc.overdue += 1;
            }
          }
        }
        return acc;
      },
      { total: 0, completed: 0, pending: 0, overdue: 0 }
    );

    res.status(200).json({
      success: true,
      count: tasks.length,
      stats,
      tasks,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single task by ID
 * @route   GET /api/tasks/:id
 * @access  Private
 */
export const getTaskById = async (req, res, next) => {
  try {
    const task = await findOwnedTask(req.params.id, req.user._id, res);
    res.status(200).json({ success: true, task });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new task
 * @route   POST /api/tasks
 * @access  Private
 */
export const createTask = async (req, res, next) => {
  try {
    const { title, description, dueDate, status, priority } = req.body;

    const task = await Task.create({
      user: req.user._id,
      title: title.trim(),
      description: description ? description.trim() : '',
      dueDate: dueDate || null,
      status: status || 'pending',
      priority: priority || 'medium',
    });

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing task
 * @route   PUT /api/tasks/:id
 * @access  Private
 */
export const updateTask = async (req, res, next) => {
  try {
    const task = await findOwnedTask(req.params.id, req.user._id, res);
    const { title, description, dueDate, status, priority } = req.body;

    if (title !== undefined) task.title = title.trim();
    if (description !== undefined) task.description = description.trim();
    if (dueDate !== undefined) task.dueDate = dueDate || null;
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;

    const updatedTask = await task.save();

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      task: updatedTask,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle a task's status between pending and completed
 * @route   PATCH /api/tasks/:id/toggle
 * @access  Private
 */
export const toggleTaskStatus = async (req, res, next) => {
  try {
    const task = await findOwnedTask(req.params.id, req.user._id, res);
    task.status = task.status === 'completed' ? 'pending' : 'completed';

    const updatedTask = await task.save();

    res.status(200).json({
      success: true,
      message: `Task marked as ${updatedTask.status}`,
      task: updatedTask,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a task
 * @route   DELETE /api/tasks/:id
 * @access  Private
 */
export const deleteTask = async (req, res, next) => {
  try {
    const task = await findOwnedTask(req.params.id, req.user._id, res);
    await task.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      id: req.params.id,
    });
  } catch (error) {
    next(error);
  }
};
