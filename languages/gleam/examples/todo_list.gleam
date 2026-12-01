//// A small to-do list, to show off the grammar.

import gleam/dict.{type Dict}
import gleam/int
import gleam/io
import gleam/list
import gleam/option.{type Option, None, Some}
import gleam/string

/// A task and whether it is done.
pub type Task {
  Task(id: Int, title: String, done: Bool)
}

pub opaque type TodoList {
  TodoList(next_id: Int, tasks: Dict(Int, Task))
}

pub type Error {
  NotFound(id: Int)
  EmptyTitle
}

const greeting = "Things to do:"

pub fn new() -> TodoList {
  TodoList(next_id: 1, tasks: dict.new())
}

pub fn add(todos: TodoList, title: String) -> Result(TodoList, Error) {
  case string.trim(title) {
    "" -> Error(EmptyTitle)
    title -> {
      let task = Task(id: todos.next_id, title:, done: False)
      Ok(TodoList(
        next_id: todos.next_id + 1,
        tasks: dict.insert(todos.tasks, task.id, task),
      ))
    }
  }
}

pub fn complete(todos: TodoList, id: Int) -> Result(TodoList, Error) {
  use task <- try_get(todos, id)
  let tasks = dict.insert(todos.tasks, id, Task(..task, done: True))
  Ok(TodoList(..todos, tasks:))
}

fn try_get(
  todos: TodoList,
  id: Int,
  next: fn(Task) -> Result(a, Error),
) -> Result(a, Error) {
  case dict.get(todos.tasks, id) {
    Ok(task) -> next(task)
    Error(Nil) -> Error(NotFound(id))
  }
}

pub fn find(todos: TodoList, prefix: String) -> Option(Task) {
  todos.tasks
  |> dict.values
  |> list.find(fn(task) { string.starts_with(task.title, prefix) })
  |> option.from_result
}

fn render(task: Task) -> String {
  let mark = case task {
    Task(done: True, ..) -> "[x]"
    Task(done: False, ..) -> "[ ]"
  }
  mark <> " " <> int.to_string(task.id) <> ". " <> task.title
}

@external(erlang, "erlang", "system_time")
@external(javascript, "./ffi.mjs", "now")
fn now() -> Int

pub fn main() -> Nil {
  let assert Ok(todos) = new() |> add("Write a grammar")
  let assert Ok(todos) = add(todos, "Test it") as "titles are not empty"
  let assert Ok(todos) = complete(todos, 1)

  io.println(greeting)
  todos.tasks
  |> dict.values
  |> list.sort(fn(a, b) { int.compare(a.id, b.id) })
  |> list.each(fn(task) { io.println(render(task)) })

  case find(todos, "Test") {
    Some(task) -> echo task
    None -> panic as "lost a task"
  }

  let assert <<seconds:size(32)-unsigned, _rest:bits>> = <<now():64>>
  assert seconds >= 0
}
