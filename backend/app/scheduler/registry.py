from typing import Callable, Any


class TaskRegistry:
    def __init__(self):
        self._tasks: dict[str, Callable[..., Any]] = {}

    def register(self, name: str):
        def decorator(func):
            if name in self._tasks:
                raise ValueError(
                    f"Task '{name}' is already registered"
                )

            self._tasks[name] = func
            return func

        return decorator

    def get(self, name: str):
        task = self._tasks.get(name)

        if task is None:
            raise ValueError(
                f"Task '{name}' is not registered"
            )

        return task

    def list_tasks(self):
        return list(self._tasks.keys())


task_registry = TaskRegistry()